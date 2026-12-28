import { describe, expect, it } from 'vitest'
import type { Dish, PromoCode, Zone } from '../types'
import {
  addLine,
  checkPromo,
  computeTotals,
  defaultSelections,
  makeLine,
  MAX_QTY,
  optionNames,
  replaceLine,
  sanitizeSelections,
  setQty,
  unitPrice,
} from './cart'

const dish: Dish = {
  id: 'burger',
  category: 'burgers',
  name: 'Burger',
  description: '',
  ingredients: [],
  price: 40_000,
  weight: '300 g',
  prepMinutes: 10,
  image: { src: '' },
  optionGroups: [
    {
      id: 'size',
      name: 'Size',
      type: 'single',
      defaultId: 'm',
      options: [
        { id: 's', name: 'Small', price: -5_000 },
        { id: 'm', name: 'Medium' },
      ],
    },
    {
      id: 'extras',
      name: 'Extras',
      type: 'multi',
      max: 2,
      options: [
        { id: 'cheese', name: 'Cheese', price: 6_000 },
        { id: 'bacon', name: 'Bacon', price: 9_000 },
        { id: 'egg', name: 'Egg', price: 4_000 },
      ],
    },
  ],
}

const zone: Zone = { id: 'z', name: 'Z', etaMin: 20, etaMax: 30, fee: 12_000, freeFrom: 100_000 }

const percent: PromoCode = {
  code: 'TEN',
  description: '',
  reward: { type: 'percent', value: 10, maxDiscount: 15_000 },
}
const freeDelivery: PromoCode = {
  code: 'FREE',
  description: '',
  reward: { type: 'free-delivery' },
  minSubtotal: 50_000,
  mode: 'delivery',
}

describe('selections and prices', () => {
  it('preselects the default of single groups and nothing in multi groups', () => {
    expect(defaultSelections(dish)).toEqual({ size: ['m'], extras: [] })
  })

  it('drops unknown options, extra choices and options beyond the maximum', () => {
    const raw = { size: ['gone', 's', 'm'], extras: ['egg', 'cheese', 'bacon'], old: ['x'] }
    expect(sanitizeSelections(dish, raw)).toEqual({ size: ['s'], extras: ['cheese', 'bacon'] })
  })

  it('adds positive and negative option prices', () => {
    const selections = { size: ['s'], extras: ['cheese', 'bacon'] }
    expect(unitPrice(dish, selections)).toBe(50_000)
    expect(optionNames(dish, selections)).toEqual(['Small', 'Cheese', 'Bacon'])
  })
})

describe('cart lines', () => {
  const plain = makeLine(dish, {}, '', 1)
  const cheesy = makeLine(dish, { extras: ['cheese'] }, '', 1)

  it('merges the same configuration regardless of the order options were picked in', () => {
    const a = makeLine(dish, { extras: ['cheese', 'egg'] }, ' no onion ', 1)
    const b = makeLine(dish, { extras: ['egg', 'cheese'] }, 'no onion', 2)
    expect(addLine([a], b)).toEqual([{ ...a, qty: 3 }])
  })

  it('keeps different configurations and notes apart', () => {
    const noted = makeLine(dish, {}, 'no onion', 1)
    expect([cheesy, noted].reduce(addLine, [plain])).toHaveLength(3)
  })

  it('removes a line at zero and caps the quantity', () => {
    expect(setQty([plain], plain.id, 0)).toEqual([])
    expect(setQty([plain], plain.id, 999)[0]?.qty).toBe(MAX_QTY)
  })

  it('edits a line in place', () => {
    const next = makeLine(dish, { extras: ['egg'] }, '', 2)
    expect(replaceLine([plain, cheesy], plain.id, next)).toEqual([next, cheesy])
  })

  it('merges an edited line into an identical one', () => {
    const result = replaceLine([plain, cheesy], plain.id, { ...cheesy, qty: 2 })
    expect(result).toEqual([{ ...cheesy, qty: 3 }])
  })
})

describe('promo codes', () => {
  const promos = [percent, freeDelivery]
  const context = { subtotal: 60_000, mode: 'delivery' as const }

  it('ignores case and spaces', () => {
    expect(checkPromo('  ten ', promos, context)).toEqual({ ok: true, promo: percent })
  })

  it('explains unknown codes, wrong modes and small orders', () => {
    expect(checkPromo('nope', promos, context)).toMatchObject({ ok: false })
    expect(checkPromo('FREE', promos, { ...context, mode: 'pickup' })).toMatchObject({ ok: false })
    expect(checkPromo('FREE', promos, { ...context, subtotal: 49_999 })).toMatchObject({
      ok: false,
    })
    expect(checkPromo('FREE', promos, { ...context, subtotal: 50_000 })).toMatchObject({ ok: true })
  })
})

const totals = (total: number, rest: Partial<Parameters<typeof computeTotals>[0]> = {}) =>
  computeTotals({
    lines: [{ unitPrice: total, qty: 1 }],
    mode: 'delivery',
    zone,
    promo: null,
    ...rest,
  })

describe('totals', () => {
  it('charges delivery below the threshold and nothing from it', () => {
    expect(totals(99_000)).toMatchObject({
      deliveryFee: 12_000,
      untilFreeDelivery: 1_000,
      total: 111_000,
    })
    expect(totals(100_000)).toMatchObject({ deliveryFee: 0, untilFreeDelivery: 0, total: 100_000 })
  })

  it('never charges delivery for pickup', () => {
    expect(totals(10_000, { mode: 'pickup' })).toMatchObject({ deliveryFee: 0, total: 10_000 })
  })

  it('leaves the fee unknown until a district is chosen', () => {
    expect(totals(10_000, { zone: null })).toMatchObject({ deliveryFee: null, total: 10_000 })
  })

  it('rounds and caps percentage discounts', () => {
    expect(totals(42_300, { promo: percent }).discount).toBe(4_200)
    expect(totals(900_000, { promo: percent }).discount).toBe(15_000)
  })

  it('does not take free delivery away because of a discount', () => {
    expect(totals(100_000, { promo: percent })).toMatchObject({ deliveryFee: 0, total: 90_000 })
  })

  it('applies free delivery and never goes below zero', () => {
    expect(totals(60_000, { promo: freeDelivery })).toMatchObject({ deliveryFee: 0, total: 60_000 })
    const fixed: PromoCode = {
      code: 'F',
      description: '',
      reward: { type: 'fixed', value: 50_000 },
    }
    expect(totals(20_000, { promo: fixed, mode: 'pickup' }).total).toBe(0)
  })
})
