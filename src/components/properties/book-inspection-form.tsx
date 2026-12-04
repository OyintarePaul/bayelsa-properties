'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { CalendarCheck } from 'lucide-react'
import { startInspectionBooking } from '@/app/(frontend)/bookings/actions'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SLOT_TIMES } from '@/lib/booking-config'
import { formatNaira } from '@/lib/property-options'

const selectClass =
  'h-11 w-full appearance-none rounded-xl border border-input bg-card px-3.5 text-sm shadow-xs outline-none transition-colors focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30'

type Props = {
  propertyId: number
  fee: number
  min: string
  max: string
  state: 'guest' | 'owner' | 'visitor'
}

export function BookInspectionForm({ propertyId, fee, min, max, state }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setBusy(true)

    const fd = new FormData(e.currentTarget)
    const res = await startInspectionBooking(
      propertyId,
      String(fd.get('date')),
      String(fd.get('time')),
    )

    if (!res.ok) {
      setError(res.error)
      setBusy(false)
      return
    }

    window.location.href = res.url
  }

  const header = (
    <div className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
        <CalendarCheck className="size-5" />
      </span>
      <div>
        <p className="font-bold">Book an inspection</p>
        <p className="text-sm text-muted-foreground">
          Inspection fee: {formatNaira(fee)}. Visits run Monday to Saturday.
        </p>
      </div>
    </div>
  )

  if (state === 'owner') {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          This is your listing, so visitors can book it, not you.
        </CardContent>
      </Card>
    )
  }

  if (state === 'guest') {
    return (
      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <CalendarCheck className="size-5" />
            </span>
            <div>
              <p className="font-bold">Book an inspection</p>
              <p className="text-sm text-muted-foreground">
                Log in to choose a visit time. The inspection fee is {formatNaira(fee)}.
              </p>
            </div>
          </div>
          <Button variant="outline" className="w-full" render={<Link href="/login" />}>
            Log in to book
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="space-y-5 p-6">
        {header}

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="inspection-date">Date</Label>
            <Input id="inspection-date" name="date" type="date" min={min} max={max} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="inspection-time">Time</Label>
            <select
              id="inspection-time"
              name="time"
              className={selectClass}
              required
              defaultValue=""
            >
              <option value="" disabled>
                Choose a time
              </option>
              {SLOT_TIMES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? 'Taking you to payment...' : `Pay ${formatNaira(fee)} and book`}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
