import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PropertyGallery } from '@/components/properties/property-gallery'
import { phoneHref, whatsappHref } from '@/lib/contact'
import { getVisibleProperty } from '@/lib/property-detail'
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
  if (!result) return { title: 'Listing not found | Bayelsa Properties' }

  const { property } = result
  return {
    title: `${property.title} | Bayelsa Properties`,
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

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <Link
          href="/properties"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to listings
        </Link>

        {canManage && !isApproved && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            {property.status === 'pending' && (
              <p className="font-medium">Awaiting admin approval</p>
            )}
            {property.status === 'rejected' && (
              <>
                <p className="font-medium">This listing was not approved</p>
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

        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <PropertyGallery images={images} title={property.title} />

            <Card>
              <CardContent className="space-y-4 p-6">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    {labelFor(LISTING_TYPE_OPTIONS, property.listingType)}
                  </Badge>
                  <Badge variant="outline">
                    {labelFor(TYPE_OPTIONS, property.type)}
                  </Badge>
                </div>

                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  {property.title}
                </h1>

                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="size-4 shrink-0" />
                  {property.address}, {labelFor(LGA_OPTIONS, property.lga)}
                </p>

                {property.landmark && (
                  <p className="text-sm text-muted-foreground">
                    Landmark: {property.landmark}
                  </p>
                )}

                <p className="whitespace-pre-line leading-relaxed">
                  {property.description}
                </p>
              </CardContent>
            </Card>
          </div>

          <aside className="lg:sticky lg:top-6 lg:self-start">
            <Card>
              <CardContent className="space-y-5 p-6">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {labelFor(LISTING_TYPE_OPTIONS, property.listingType)}
                  </p>
                  <p className="mt-1 text-3xl font-semibold tracking-tight">
                    {formatNaira(property.price)}
                  </p>
                </div>

                <div className="grid gap-3">
                  <Button
                    size="lg"
                    render={
                      <a
                        href={whatsappHref(property.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <MessageCircle className="size-4" />
                    Chat on WhatsApp
                  </Button>

                  {property.phone && (
                    <Button
                      size="lg"
                      variant="outline"
                      render={<a href={phoneHref(property.phone)} />}
                    >
                      <Phone className="size-4" />
                      Call owner
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  )
}
