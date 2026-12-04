import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Landmark, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PropertyGallery } from '@/components/properties/property-gallery'
import { BookInspectionForm } from '@/components/properties/book-inspection-form'
import { phoneHref, whatsappHref } from '@/lib/contact'
import { getVisibleProperty } from '@/lib/property-detail'
import { INSPECTION_FEE_NAIRA } from '@/lib/booking-config'
import { bookingRange } from '@/lib/booking-dates'
import { getCurrentUser } from '@/lib/session'
import {
  LGA_OPTIONS,
  LISTING_TYPE_OPTIONS,
  TYPE_OPTIONS,
  formatNaira,
  labelFor,
} from '@/lib/property-options'
import type { Media } from '@/payload-types'

type Params = Promise<{ id: string }>

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  const { id } = await params
  const result = await getVisibleProperty(id)

  if (!result) return { title: 'Listing not found' }

  const { property } = result
  return {
    title: property.title,
    description: property.description.slice(0, 155),
  }
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Params
}) {
  const { id } = await params
  const result = await getVisibleProperty(id)
  if (!result) notFound()

  const { property, canManage } = result
  const images = (property.images ?? []).filter(
    (i): i is Media => typeof i === 'object' && i !== null,
  )
  const isApproved = property.status === 'approved'
  const user = await getCurrentUser()
  const range = bookingRange()
  const ownerId =
    typeof property.owner === 'object' && property.owner ? property.owner.id : property.owner
  const bookingState: 'guest' | 'owner' | 'visitor' = !user
    ? 'guest'
    : String(ownerId) === String(user.id)
      ? 'owner'
      : 'visitor'

  return (
    <main className="min-h-screen bg-muted/40">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-8">
        <Link
          href="/properties"
          className="inline-flex w-fit items-center gap-1.5 rounded-lg text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to listings
        </Link>

        {canManage && !isApproved && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            {property.status === 'pending' && (
              <p className="font-semibold">Awaiting admin approval</p>
            )}
            {property.status === 'rejected' && (
              <>
                <p className="font-semibold">This listing was not approved</p>
                {property.rejectionReason && (
                  <p className="mt-1">Reason: {property.rejectionReason}</p>
                )}
              </>
            )}
            <p className="mt-1 text-amber-800/80">
              Only you and admins can see this listing until it is approved.
            </p>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
          <div className="space-y-6">
            <PropertyGallery images={images} title={property.title} />

            <Card>
              <CardContent className="space-y-5 p-6 sm:p-8">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="default">
                    {labelFor(LISTING_TYPE_OPTIONS, property.listingType)}
                  </Badge>
                  <Badge variant="outline">
                    {labelFor(TYPE_OPTIONS, property.type)}
                  </Badge>
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {property.title}
                </h1>

                <div className="flex flex-col gap-2 text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-6">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="size-4 shrink-0" />
                    {property.address}, {labelFor(LGA_OPTIONS, property.lga)}
                  </p>
                  {property.landmark && (
                    <p className="flex items-center gap-1.5">
                      <Landmark className="size-4 shrink-0" />
                      Landmark: {property.landmark}
                    </p>
                  )}
                </div>

                <div className="border-t pt-6">
                  <h2 className="mb-3 text-lg font-bold">About this property</h2>
                  <p className="leading-relaxed whitespace-pre-line text-muted-foreground">
                    {property.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24">
            <Card>
              <CardContent className="space-y-6 p-6">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    {labelFor(LISTING_TYPE_OPTIONS, property.listingType)}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight text-primary">
                    {formatNaira(property.price)}
                  </p>
                </div>

                <div className="grid gap-3">
                  <Button
                    size="lg"
                    className="w-full"
                    render={
                      <a
                        href={whatsappHref(property.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <MessageCircle />
                    Chat on WhatsApp
                  </Button>
                  {property.phone && (
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full"
                      render={<a href={phoneHref(property.phone)} />}
                    >
                      <Phone />
                      Call owner
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {isApproved && (
              <BookInspectionForm
                propertyId={property.id}
                fee={INSPECTION_FEE_NAIRA}
                min={range.min}
                max={range.max}
                state={bookingState}
              />
            )}
          </aside>
        </div>
      </div>
    </main>
  )
}
