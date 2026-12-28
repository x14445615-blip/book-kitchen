import { useEffect, useState } from 'react'
import { restaurant } from '../data/restaurant'
import { serviceStatus, type ServiceStatus } from './hours'

/** Current time, refreshed often enough for clocks that show minutes. */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export function useServiceStatus(): ServiceStatus {
  return serviceStatus(useNow(), restaurant.hours, restaurant.timeZone)
}

/** Remembers the last non-null value, so a dialog keeps its content while it animates out. */
export function useRetained<T>(value: T | null): T | null {
  const [kept, setKept] = useState(value)
  if (value !== null && value !== kept) setKept(value)
  return value ?? kept
}
