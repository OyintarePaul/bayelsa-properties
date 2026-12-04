import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import { CalendarCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SLOT_TIMES } from '@/lib/booking-config'
import { formatNaira } from '@/lib/property-options'
import type { Booking, Property } from '@/payload-types'

const STATUS: Record<string, { label: string; className: string }> = {
  pending_payment: {
    label: 'Awaiting payment',
    className: 'border-amber-300 bg-amber-50 text-amber-800',
  },
  confirmed: {
    label: 'Confirmed',
    className: 'border-green-300 bg-green-50 text-green-800',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'border-red-300 bg-red-50 text-red-800',
  },
}

const dateFormat = new Intl.DateTimeFormat('en-NG', {
  timeZone: 'Africa/Lagos',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const timeLabel = Object.fromEntries(SLOT_TIMES.map((s) => [s.value, s.label]))

export async function MyInspections({
  user,
  mode,
}: {
  user: { id: number | string; name: string }
  mode: 'booked' | 'received'
}) {
  const isReceived = mode === 'received'
  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'bookings',
    where: isReceived
      ? { owner: { equals: user.id } }
      : { user: { equals: user.id } },
    sort: '-createdAt',
    depth: 1,
    limit: 20,
    user,
    overrideAccess: false,
  })

  const bookings = docs as Booking[]

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <CalendarCheck className="size-5" />
          </span>
          <div>
            <CardTitle className="text-base">
              {isReceived ? 'Visits to my listings' : 'Inspections I booked'}
            </CardTitle>
            <CardDescription>
              {isReceived
                ? 'Visitors who booked an inspection on your properties.'
                : 'Visits you have booked on listings.'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {bookings.length === 0 ? (
          isReceived ? (
            <p className="text-sm text-muted-foreground">
              No visits booked on your listings yet.
            </p>
          ) : (
            <div className="flex flex-col items-start gap-3 py-2">
              <p className="text-sm text-muted-foreground">
                You have not booked any inspections yet.
              </p>
              <Button variant="outline" size="sm" render={<Link href="/properties" />}>
                Browse listings
              </Button>
            </div>
          )
        ) : (
          bookings.map((b) => {
            const property =
              typeof b.property === 'object' && b.property ? (b.property as Property) : null
            const status = STATUS[b.status] ?? STATUS.pending_payment

            return (
              <div key={b.id} className="rounded-xl bg-muted/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{property?.title ?? 'Listing'}</p>
                  <Badge variant="outline" className={status.className}>
                    {status.label}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {dateFormat.format(new Date(b.slotDate))} at {timeLabel[b.slotTime] ?? b.slotTime}
                  {' · '}
                  {formatNaira(b.fee)}
                </p>
                {isReceived && (
                  <p className="mt-2 text-sm">
                    Visitor: {b.visitorName}
                    {b.visitorPhone ? ` · ${b.visitorPhone}` : ''}
                  </p>
                )}
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
