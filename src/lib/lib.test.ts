import { describe, expect, it } from 'vitest'
import { dishById, dishes } from '../data/restaurant'
import type { Order } from '../types'
import { estimateWindow, formatArrival, serviceStatus } from './hours'
import { formatDelta, formatMoney } from './money'
import { newOrderId, sampleOrder, stepStatus, withStatus } from './orders'
import { formatPhone, phoneDigits } from './phone'
import { searchDishes } from './search'
import { themeColors } from './theme'
import { suggestDishes } from './upsell'

const TZ = 'Asia/Tashkent' // UTC+5, no daylight saving
const at = (utc: string) => Date.parse(`2026-12-28T${utc}:00Z`)

const find = (query: string) => searchDishes(dishes, query).map((dish) => dish.id)

describe('search', () => {
  it('finds a dish however its name is typed', () => {
    for (const query of ['lagʻmon', "lag'mon", 'lag‘mon', 'LAGMON', 'лағмон', 'лагман']) {
      expect(find(query), query).toContain('lagmon')
    }
  })

  it('puts name matches before ingredient matches', () => {
    expect(find('limon')[0]).toBe('limonad')
    expect(find('limon')).toContain('bahor-salati')
  })

  it('does not find every meat dish for "osh"', () => {
    expect(find('osh')).toEqual(['toy-oshi'])
  })

  it('needs every word to match', () => {
    expect(find('tovuq lavash')).toContain('tovuqli-lavash')
    expect(find('tovuq lavash')).not.toContain('baraka-burger')
  })

  it('returns nothing for symbols and everything for blanks', () => {
    expect(find('???')).toEqual([])
    expect(find('  ')).toHaveLength(dishes.length)
  })
})

describe('opening hours', () => {
  const day = { open: '10:00', close: '23:00' }

  it('uses the restaurant clock, not the device clock', () => {
    expect(serviceStatus(at('05:00'), day, TZ)).toEqual({ open: true, minutesUntilOpen: 0 })
    expect(serviceStatus(at('04:59'), day, TZ)).toEqual({ open: false, minutesUntilOpen: 1 })
    expect(serviceStatus(at('18:00'), day, TZ)).toEqual({ open: false, minutesUntilOpen: 660 })
  })

  it('supports closing after midnight and never closing', () => {
    const late = { open: '18:00', close: '02:00' }
    expect(serviceStatus(at('20:30'), late, TZ).open).toBe(true) // 01:30
    expect(serviceStatus(at('21:00'), late, TZ).open).toBe(false) // 02:00
    expect(serviceStatus(at('21:00'), { open: '00:00', close: '00:00' }, TZ).open).toBe(true)
  })

  it('promises tomorrow when ordering after closing', () => {
    const now = at('18:00')
    const eta = estimateWindow(now, serviceStatus(now, day, TZ), { etaMin: 25, etaMax: 35 })
    expect(formatArrival(eta, now, TZ)).toBe('29-dekabr, 10:25\u201310:35')
  })
})

describe('phone', () => {
  it('accepts typed and pasted numbers', () => {
    for (const raw of ['901234567', '+998 90 123-45-67', '998901234567', '90 123 45 67 89']) {
      expect(phoneDigits(raw), raw).toBe('901234567')
    }
  })

  it('formats partial input', () => {
    expect(formatPhone('9012')).toBe('90 12')
    expect(formatPhone('901234567')).toBe('90 123 45 67')
  })
})

describe('orders', () => {
  const order = sampleOrder([], 1_000) satisfies Order

  it('walks the status flow and stops at both ends', () => {
    expect(stepStatus('new', -1)).toBeNull()
    expect(stepStatus('new', 1)).toBe('preparing')
    expect(stepStatus('delivered', 1)).toBeNull()
  })

  it('records times going forward and clears them going back', () => {
    const cooking = withStatus(order, 'preparing', 2_000)
    expect(cooking.history).toEqual({ new: 1_000, preparing: 2_000 })
    expect(withStatus(cooking, 'new', 3_000).history).toEqual({ new: 1_000 })
  })

  it('avoids ids that are already used', () => {
    const rolls = [0, 0, 0.5]
    expect(newOrderId(['BK-10000'], () => rolls.shift()!)).toBe('BK-55000')
  })
})

describe('suggestions', () => {
  it('starts with pairings and skips what is in the cart or sold out', () => {
    const burger = dishById.get('baraka-burger')!
    const cola = dishById.get('coca-cola')!
    const list = suggestDishes([burger, cola], dishes, (dish) => dish.id !== 'fri')
    expect(list[0]?.id).toBe('limonad')
    expect(list).toHaveLength(6)
    expect(list.map((dish) => dish.id)).not.toContain('fri')
    expect(list).not.toContain(cola)
  })
})

describe('formatting and theme', () => {
  it('groups thousands and marks differences', () => {
    expect(formatMoney(1_250_000)).toBe('1\u00a0250\u00a0000\u00a0soʻm')
    expect([formatDelta(4_000), formatDelta(-6_000), formatDelta()]).toEqual([
      '+4\u00a0000',
      '\u22126\u00a0000',
      '',
    ])
  })

  it('keeps text readable on light accents', () => {
    expect(themeColors('#1f3fd6')).toMatchObject({ onBrand: '#ffffff', brandText: '#1f3fd6' })
    expect(themeColors('#fce000')).toMatchObject({ onBrand: '#11152b', brandText: '#11152b' })
  })
})
