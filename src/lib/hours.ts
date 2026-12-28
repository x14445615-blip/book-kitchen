/** Opening hours and time estimates, always in the restaurant's own time zone. */

const MINUTE = 60_000
const DAY = 24 * 60

export interface ServiceStatus {
  open: boolean
  /** 0 while open. */
  minutesUntilOpen: number
}

function toMinutes(clock: string): number {
  const [hours = 0, minutes = 0] = clock.split(':').map(Number)
  return hours * 60 + minutes
}

export function formatTime(timestamp: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(timestamp)
}

export function formatRange(range: { from: number; to: number }, timeZone: string): string {
  return `${formatTime(range.from, timeZone)}\u2013${formatTime(range.to, timeZone)}`
}

export function serviceStatus(
  now: number,
  hours: { open: string; close: string },
  timeZone: string,
): ServiceStatus {
  const current = toMinutes(formatTime(now, timeZone))
  const open = toMinutes(hours.open)
  const close = toMinutes(hours.close)
  // Equal times mean open around the clock.
  const isOpen =
    open === close ||
    (open < close ? current >= open && current < close : current >= open || current < close)
  return { open: isOpen, minutesUntilOpen: isOpen ? 0 : (open - current + DAY) % DAY }
}

/** When an order placed now should arrive. Orders placed while closed start at opening time. */
export function estimateWindow(
  now: number,
  status: ServiceStatus,
  eta: { etaMin: number; etaMax: number },
): { from: number; to: number } {
  const step = 5 * MINUTE
  const start = now + status.minutesUntilOpen * MINUTE
  const round = (time: number) => Math.ceil(time / step) * step
  return { from: round(start + eta.etaMin * MINUTE), to: round(start + eta.etaMax * MINUTE) }
}

const MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
]

/** "28-dekabr" */
export function formatDay(timestamp: number, timeZone: string): string {
  const [day, month] = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: 'numeric',
    month: 'numeric',
  })
    .format(timestamp)
    .split('/')
    .map(Number)
  return `${day}-${MONTHS[(month ?? 1) - 1]}`
}

/** Arrival window with the date in front when it is not today: "29-dekabr, 10:30–10:40". */
export function formatArrival(
  eta: { from: number; to: number },
  now: number,
  timeZone: string,
): string {
  const day = formatDay(eta.from, timeZone)
  const range = formatRange(eta, timeZone)
  return day === formatDay(now, timeZone) ? range : `${day}, ${range}`
}
