// Inspection fee in Naira. Change it here only.
export const INSPECTION_FEE_NAIRA = 5000

// Fixed visit times offered to visitors
export const SLOT_TIMES = [
  { value: '10:00', label: '10:00 AM' },
  { value: '12:00', label: '12:00 PM' },
  { value: '14:00', label: '2:00 PM' },
] as const

// 0 = Sunday ... 6 = Saturday. Inspections run Monday to Saturday.
export const OPEN_WEEKDAYS = [1, 2, 3, 4, 5, 6] as const

// How many days ahead a visitor can book
export const BOOKING_WINDOW_DAYS = 14

// Paystack takes amounts in kobo (1 naira = 100 kobo)
export function nairaToKobo(naira: number): number {
  return Math.round(naira * 100)
}
