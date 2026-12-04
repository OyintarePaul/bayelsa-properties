import Image from 'next/image'
import Link from 'next/link'
import { ImageOff } from 'lucide-react'
import type { Media, Property } from '@/payload-types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from './status-badge'
import { DeleteListingButton } from './delete-listing-button'
import { formatNaira } from '@/lib/property-options'

export function ListingRow({ property }: { property: Property }) {
  const first = property.images?.[0]
  const image = first && typeof first === 'object' ? (first as Media) : null
  const status = (property.status ?? 'pending') as 'pending' | 'approved' | 'rejected'

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:aspect-square sm:w-36">
          {image?.url ? (
            <Image
              src={image.url}
              alt={image.alt ?? property.title}
              fill
              sizes="(min-width: 640px) 144px, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <ImageOff className="size-6" />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div>
            <StatusBadge status={status} />
          </div>
          <h3 className="truncate font-bold">{property.title}</h3>
          <p className="text-base font-extrabold text-primary">{formatNaira(property.price)}</p>

          {status === 'rejected' && property.rejectionReason && (
            <p className="text-sm text-destructive">Reason: {property.rejectionReason}</p>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
            <Button size="sm" variant="outline" render={<Link href={`/properties/${property.id}`} />}>
              View
            </Button>
            <Button size="sm" render={<Link href={`/dashboard/${property.id}/edit`} />}>
              Edit
            </Button>
            <DeleteListingButton id={property.id} title={property.title} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
