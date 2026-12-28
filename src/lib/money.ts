import { restaurant } from '../data/restaurant'

const NBSP = '\u00a0'

/** 45000 -> "45 000". Non-breaking spaces keep a price on one line. */
export function formatNumber(value: number): string {
  const digits = Math.abs(Math.round(value))
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, NBSP)
  return value < 0 ? `\u2212${digits}` : digits
}

export function formatMoney(value: number): string {
  return `${formatNumber(value)}${NBSP}${restaurant.currency}`
}

/** Price difference of an option: "+4 000", "−6 000", or "" when free. */
export function formatDelta(value = 0): string {
  if (value === 0) return ''
  return value > 0 ? `+${formatNumber(value)}` : formatNumber(value)
}
