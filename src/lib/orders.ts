/** Order lifecycle: statuses, ids and snapshots. */
import { branches, dishes, restaurant, zones } from '../data/restaurant'
import type { Address, Order, OrderItem, OrderMode, OrderStatus } from '../types'
import { computeTotals, defaultSelections, optionNames, unitPrice } from './cart'
import { estimateWindow, serviceStatus } from './hours'

export const STATUS_FLOW: OrderStatus[] = ['new', 'preparing', 'on-the-way', 'delivered']

const STATUS_LABELS: Record<OrderMode, Record<OrderStatus, string>> = {
  delivery: {
    new: 'Qabul qilindi',
    preparing: 'Tayyorlanmoqda',
    'on-the-way': 'Yoʻlda',
    delivered: 'Yetkazildi',
  },
  pickup: {
    new: 'Qabul qilindi',
    preparing: 'Tayyorlanmoqda',
    'on-the-way': 'Olib ketishga tayyor',
    delivered: 'Topshirildi',
  },
}

export function statusLabel(mode: OrderMode, status: OrderStatus): string {
  return STATUS_LABELS[mode][status]
}

/** The neighbouring status, or null at either end of the flow. */
export function stepStatus(status: OrderStatus, step: 1 | -1): OrderStatus | null {
  return STATUS_FLOW[STATUS_FLOW.indexOf(status) + step] ?? null
}

/** Moves an order and keeps the history consistent when staff step back. */
export function withStatus(order: Order, status: OrderStatus, now: number): Order {
  const reached = STATUS_FLOW.indexOf(status)
  const history: Order['history'] = {}
  STATUS_FLOW.forEach((step, index) => {
    if (index <= reached) history[step] = order.history[step] ?? now
  })
  return { ...order, status, history }
}

export function newOrderId(taken: Iterable<string>, random: () => number = Math.random): string {
  const used = new Set(taken)
  let id: string
  do {
    id = `${restaurant.orderPrefix}-${Math.floor(10_000 + random() * 90_000)}`
  } while (used.has(id))
  return id
}

export function formatAddress(address: Address): string {
  const zone = zones.find((candidate) => candidate.id === address.zoneId)
  return [
    zone?.name,
    address.street.trim(),
    address.apartment.trim() && `${address.apartment.trim()}-xonadon`,
    address.entrance.trim() && `${address.entrance.trim()}-podyezd`,
    address.floor.trim() && `${address.floor.trim()}-qavat`,
  ]
    .filter(Boolean)
    .join(', ')
}

const SAMPLE_CUSTOMERS = ['Dilnoza', 'Sardor', 'Malika', 'Jasur', 'Nigora', 'Bekzod']
const SAMPLE_STREETS = [
  'Bogʻishamol koʻchasi, 12',
  'Navoiy koʻchasi, 30',
  'Yangi hayot koʻchasi, 5',
]

/** A plausible incoming order, so staff can try the board without placing one themselves. */
export function sampleOrder(taken: string[], now: number, random = Math.random): Order {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)]!
  const mode: OrderMode = random() < 0.7 ? 'delivery' : 'pickup'
  const zone = pick(zones)
  const branch = pick(branches)
  const chosen = new Set([pick(dishes), pick(dishes), pick(dishes)])
  const items: OrderItem[] = [...chosen].map((dish) => {
    const selections = defaultSelections(dish)
    return {
      dishId: dish.id,
      name: dish.name,
      options: optionNames(dish, selections),
      selections,
      note: '',
      unitPrice: unitPrice(dish, selections),
      qty: random() < 0.7 ? 1 : 2,
    }
  })
  const totals = computeTotals({ lines: items, mode, zone, promo: null })
  const status = serviceStatus(now, restaurant.hours, restaurant.timeZone)
  return {
    id: newOrderId(taken, random),
    createdAt: now,
    source: 'sample',
    mode,
    destination:
      mode === 'delivery' ? `${zone.name}, ${pick(SAMPLE_STREETS)}` : `${branch.name} filiali`,
    comment: mode === 'delivery' && random() < 0.5 ? 'Eshik oldida qoʻngʻiroq qiling' : '',
    customer: { name: pick(SAMPLE_CUSTOMERS), phone: '000000000' },
    items,
    subtotal: totals.subtotal,
    discount: 0,
    promoCode: null,
    deliveryFee: totals.deliveryFee ?? 0,
    total: totals.total,
    payment: random() < 0.5 ? 'cash' : 'card-on-delivery',
    wallet: null,
    paid: false,
    status: 'new',
    history: { new: now },
    eta: estimateWindow(now, status, mode === 'delivery' ? zone : branch),
  }
}
