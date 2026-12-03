import Image from 'next/image'
import Link from 'next/link'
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
      <CardContent className="flex gap-4 p-4">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-28">
          {image?.url ? (
            <Image
              src={image.url}
              alt={image.alt ?? property.title}
              fill
              sizes="112px"
              className="object-cover"
            />
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
          </div>
          <h3 className="truncate font-medium">{property.title}</h3>
          <p className="text-sm font-semibold">{formatNaira(property.price)}</p>

          {status === 'rejected' && property.rejectionReason && (
            <p className="text-sm text-red-700">Reason: {property.rejectionReason}</p>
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
