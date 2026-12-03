import { getPayload } from 'payload'
import config from '@payload-config'
import { nairaToKobo } from '@/lib/booking-config'
import { isValidWebhookSignature } from '@/lib/paystack'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  // Use the raw body. Parsing JSON first would change the bytes the signature covers.
  const raw = await req.text()

  if (!isValidWebhookSignature(raw, req.headers.get('x-paystack-signature'))) {
    return new Response('Invalid signature', { status: 401 })
  }

  let event
  try {
    event = JSON.parse(raw)
  } catch {
    return new Response('Bad JSON', { status: 400 })
  }

  if (event.event !== 'charge.success') {
    return new Response('Ignored', { status: 200 })
  }

  const data = event.data ?? {}
  const reference = String(data.reference ?? '')
  if (!reference) return new Response('No reference', { status: 200 })

  const payload = await getPayload({ config })
  const found = await payload.find({
    collection: 'bookings',
    where: { paymentReference: { equals: reference } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const booking = found.docs[0]
  // Return 200 so Paystack doesn't keep retrying an event we can't use
  if (!booking) return new Response('Unknown reference', { status: 200 })
  if (booking.status === 'confirmed') return new Response('Already confirmed', { status: 200 })

  // Check the amount against our own fee, not the amount Paystack reports as expected
  const expectedKobo = nairaToKobo(booking.fee)
  if (data.status !== 'success' || Number(data.amount) !== expectedKobo) {
    console.error('Paystack payment mismatch for', reference, data.status, data.amount)
    return new Response('Mismatch logged', { status: 200 })
  }

  await payload.update({
    collection: 'bookings',
    id: booking.id,
    data: { status: 'confirmed', paidAt: new Date().toISOString() },
    overrideAccess: true,
  })

  return new Response('OK', { status: 200 })
}
