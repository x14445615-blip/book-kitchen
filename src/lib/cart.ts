/** Cart and pricing rules. Pure functions, so the same code can run on a server later. */
import type {
  CartLine,
  Dish,
  OptionGroup,
  OrderMode,
  PromoCode,
  Selections,
  Totals,
  Zone,
} from '../types'
import { formatMoney } from './money'

export const MAX_QTY = 50

export function defaultSelections(dish: Dish): Selections {
  return sanitizeSelections(dish, {})
}

function defaultOption(group: Extract<OptionGroup, { type: 'single' }>): string[] {
  const id = group.defaultId ?? group.options[0]?.id
  return id ? [id] : []
}

/**
 * Forces selections to match the current menu: unknown groups and options are dropped,
 * single groups always end up with one option, multi groups respect `max`.
 */
export function sanitizeSelections(dish: Dish, raw: Selections): Selections {
  const result: Selections = {}
  for (const group of dish.optionGroups ?? []) {
    const wanted = Array.isArray(raw[group.id]) ? raw[group.id]! : []
    // Menu order, so the same choices always produce the same line id.
    const valid = group.options.filter((option) => wanted.includes(option.id)).map((o) => o.id)
    result[group.id] =
      group.type === 'single'
        ? valid.length > 0
          ? valid.slice(0, 1)
          : defaultOption(group)
        : valid.slice(0, group.max)
  }
  return result
}

export function lineId(dishId: string, selections: Selections, note: string): string {
  const options = Object.entries(selections)
    .filter(([, ids]) => ids.length > 0)
    .map(([group, ids]) => `${group}:${ids.join('+')}`)
    .toSorted()
  return [dishId, ...options, note.trim()].join('|')
}

export function makeLine(dish: Dish, selections: Selections, note: string, qty: number): CartLine {
  const clean = sanitizeSelections(dish, selections)
  const trimmed = note.trim()
  return {
    id: lineId(dish.id, clean, trimmed),
    dishId: dish.id,
    selections: clean,
    note: trimmed,
    qty: clampQty(qty),
  }
}

function clampQty(qty: number): number {
  return Math.min(MAX_QTY, Math.max(1, Math.round(qty)))
}

function selectedOptions(dish: Dish, selections: Selections) {
  return (dish.optionGroups ?? []).flatMap((group) =>
    group.options.filter((option) => selections[group.id]?.includes(option.id)),
  )
}

export function unitPrice(dish: Dish, selections: Selections): number {
  return selectedOptions(dish, selections).reduce((sum, o) => sum + (o.price ?? 0), dish.price)
}

export function optionNames(dish: Dish, selections: Selections): string[] {
  return selectedOptions(dish, selections).map((option) => option.name)
}

/** Adds a line, merging it into an existing one with the same configuration. */
export function addLine(cart: CartLine[], line: CartLine): CartLine[] {
  if (!cart.some((existing) => existing.id === line.id)) return [...cart, line]
  return cart.map((existing) =>
    existing.id === line.id ? { ...existing, qty: clampQty(existing.qty + line.qty) } : existing,
  )
}

/** Sets a line's quantity; zero or less removes it. */
export function setQty(cart: CartLine[], id: string, qty: number): CartLine[] {
  if (qty <= 0) return cart.filter((line) => line.id !== id)
  return cart.map((line) => (line.id === id ? { ...line, qty: clampQty(qty) } : line))
}

/** Swaps an edited line in place, or merges it when that configuration is already in the cart. */
export function replaceLine(cart: CartLine[], oldId: string, next: CartLine): CartLine[] {
  if (oldId !== next.id && cart.some((line) => line.id === next.id)) {
    return addLine(
      cart.filter((line) => line.id !== oldId),
      next,
    )
  }
  return cart.map((line) => (line.id === oldId ? next : line))
}

export type PromoResult = { ok: true; promo: PromoCode } | { ok: false; reason: string }

export function checkPromo(
  input: string,
  promos: PromoCode[],
  context: { subtotal: number; mode: OrderMode },
): PromoResult {
  const code = input.trim().toUpperCase()
  const promo = promos.find((candidate) => candidate.code === code)
  if (!promo) return { ok: false, reason: 'Bunday promokod topilmadi. Yozilishini tekshiring.' }
  if (promo.mode && promo.mode !== context.mode) {
    return {
      ok: false,
      reason:
        promo.mode === 'pickup'
          ? 'Bu kod faqat olib ketishda ishlaydi.'
          : 'Bu kod faqat dastavkada ishlaydi.',
    }
  }
  if (promo.minSubtotal && context.subtotal < promo.minSubtotal) {
    return {
      ok: false,
      reason: `Bu kod ${formatMoney(promo.minSubtotal)}lik buyurtmadan boshlab ishlaydi.`,
    }
  }
  return { ok: true, promo }
}

function discountFor(promo: PromoCode | null, subtotal: number): number {
  if (!promo) return 0
  const { reward } = promo
  if (reward.type === 'fixed') return Math.min(reward.value, subtotal)
  if (reward.type === 'percent') {
    // Rounded to 100 soʻm, the smallest amount customers actually pay with.
    const amount = Math.round((subtotal * reward.value) / 100 / 100) * 100
    return Math.min(amount, reward.maxDiscount ?? Infinity, subtotal)
  }
  return 0
}

export function computeTotals(input: {
  lines: { unitPrice: number; qty: number }[]
  mode: OrderMode
  zone: Zone | null
  promo: PromoCode | null
}): Totals {
  const { lines, mode, zone, promo } = input
  const itemCount = lines.reduce((sum, line) => sum + line.qty, 0)
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0)
  const discount = discountFor(promo, subtotal)

  let deliveryFee: number | null = 0
  let untilFreeDelivery = 0
  if (mode === 'delivery' && promo?.reward.type !== 'free-delivery') {
    if (!zone) {
      deliveryFee = null
    } else if (subtotal < zone.freeFrom) {
      // The threshold uses the price before discounts, so a promo code never costs free delivery.
      deliveryFee = zone.fee
      untilFreeDelivery = zone.freeFrom - subtotal
    }
  }

  return {
    itemCount,
    subtotal,
    discount,
    deliveryFee,
    total: subtotal - discount + (deliveryFee ?? 0),
    untilFreeDelivery,
  }
}
