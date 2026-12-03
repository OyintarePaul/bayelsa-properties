import { BOOKING_WINDOW_DAYS, OPEN_WEEKDAYS } from './booking-config'

const LAGOS = 'Africa/Lagos'
const DAY_MS = 86_400_000
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// Lagos has no daylight saving, so adding 24 hours always moves to the next day.
export function lagosDate(ms: number): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: LAGOS,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(ms))
}

// Earliest booking is tomorrow. Latest is BOOKING_WINDOW_DAYS ahead.
export function bookingRange(now: number = Date.now()): { min: string; max: string } {
  return {
    min: lagosDate(now + DAY_MS),
    max: lagosDate(now + BOOKING_WINDOW_DAYS * DAY_MS),
  }
}

export function isValidBookingDate(date: string, now: number = Date.now()): boolean {
  if (!DATE_RE.test(date)) return false
  const { min, max } = bookingRange(now)
  if (date < min || date > max) return false
  // Noon in Lagos is 11:00 UTC, so the UTC weekday matches the Lagos weekday
  const weekday = new Date(`${date}T12:00:00+01:00`).getUTCDay()
  return (OPEN_WEEKDAYS as readonly number[]).includes(weekday)
}

// The stored slot date is midnight in Lagos, as an ISO string
export function slotIsoFor(date: string): string {
  return new Date(`${date}T00:00:00+01:00`).toISOString()
}
