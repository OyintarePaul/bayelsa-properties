'use server'

import { headers } from 'next/headers'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import { INSPECTION_FEE_NAIRA, SLOT_TIMES, nairaToKobo } from '@/lib/booking-config'
import { isValidBookingDate, slotIsoFor } from '@/lib/booking-dates'
import { initializeTransaction } from '@/lib/paystack'

export type BookingStart = { ok: true; url: string } | { ok: false; error: string }

// An unpaid booking holds its slot for this long, then the slot is free again
const HOLD_MINUTES = 30

function relId(value: unknown): string {
  if (value && typeof value === 'object' && 'id' in value) {
    return String((value as { id: unknown }).id)
  }
  return String(value)
}

export async function startInspectionBooking(
  propertyId: number,
  date: string,
  slotTime: string,
): Promise<BookingStart> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return { ok: false, error: 'Please log in to book an inspection.' }

  if (!isValidBookingDate(date)) {
    return { ok: false, error: 'Choose a day from tomorrow within the booking window, Monday to Saturday.' }
  }
  const slot = SLOT_TIMES.find((s) => s.value === slotTime)
  if (!slot) {
    return { ok: false, error: 'Choose a visit time.' }
  }
  const slotValue = slot.value

  // Reading with the user's access means only approved listings can be found
  let property
  try {
    property = await payload.findByID({
      collection: 'properties',
      id: propertyId,
      depth: 0,
      overrideAccess: false,
      user,
    })
  } catch {
    return { ok: false, error: 'This listing could not be found.' }
  }

  if (property.status !== 'approved') {
    return { ok: false, error: 'This listing is not available for inspection.' }
  }
  if (relId(property.owner) === String(user.id)) {
    return { ok: false, error: "You can't book an inspection on your own listing." }
  }

  const slotIso = slotIsoFor(date)
  const cutoff = new Date(Date.now() - HOLD_MINUTES * 60_000).toISOString()

  const conflict: Where = {
    and: [
      { property: { equals: propertyId } },
      { slotDate: { equals: slotIso } },
      { slotTime: { equals: slotValue } },
      {
        or: [
          { status: { equals: 'confirmed' } },
          {
            and: [
              { status: { equals: 'pending_payment' } },
              { createdAt: { greater_than: cutoff } },
            ],
          },
        ],
      },
    ],
  }
  const taken = await payload.find({
    collection: 'bookings',
    where: conflict,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (taken.totalDocs > 0) {
    return { ok: false, error: 'That time is already taken. Please choose another.' }
  }

  const booking = await payload.create({
    collection: 'bookings',
    data: {
      property: propertyId,
      user: user.id,
      owner: Number(relId(property.owner)),
      visitorName: user.name,
      visitorPhone: user.phone ?? '',
      slotDate: slotIso,
      slotTime: slotValue,
      fee: INSPECTION_FEE_NAIRA,
      status: 'pending_payment',
    },
    overrideAccess: true,
  })

  const reference = `insp-${booking.id}-${crypto.randomUUID().slice(0, 8)}`

  try {
    const init = await initializeTransaction({
      email: user.email,
      amountKobo: nairaToKobo(INSPECTION_FEE_NAIRA),
      reference,
      callbackUrl: `${process.env.NEXT_PUBLIC_SERVER_URL}/dashboard`,
      metadata: { bookingId: booking.id },
    })

    await payload.update({
      collection: 'bookings',
      id: booking.id,
      data: { paymentReference: reference },
      overrideAccess: true,
    })

    return { ok: true, url: init.authorization_url }
  } catch (err) {
    console.error('Paystack initialize failed:', err)
    // Free the slot, since the visitor never reached payment
    await payload.delete({ collection: 'bookings', id: booking.id, overrideAccess: true })
    return { ok: false, error: 'Could not start payment. Please try again.' }
  }
}
