import Image from 'next/image'
import Link from 'next/link'
import type { Media, Property } from '@/payload-types'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  LGA_OPTIONS,
  LISTING_TYPE_OPTIONS,
  TYPE_OPTIONS,
  formatNaira,
  labelFor,
} from '@/lib/property-options'

export function PropertyCard({ property }: { property: Property }) {
  const first = property.images?.[0]
  const image = first && typeof first === 'object' ? (first as Media) : null

  return (
    <Link
      href={`/properties/${property.id}`}
      className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="group h-full overflow-hidden p-0 transition hover:-translate-y-0.5 hover:shadow-lg">
        <div className="relative aspect-[4/3] bg-muted">
          {image?.url ? (
            <Image
              src={image.url}
              alt={image.alt ?? property.title}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No photo
            </div>
          )}

          <Badge className="absolute left-3 top-3 shadow-sm" variant="secondary">
            {labelFor(LISTING_TYPE_OPTIONS, property.listingType)}
          </Badge>
        </div>

        <CardContent className="space-y-1.5 p-4">
          <p className="text-xl font-semibold tracking-tight">
            {formatNaira(property.price)}
          </p>
          <h3 className="line-clamp-1 font-medium">{property.title}</h3>
          <p className="line-clamp-1 text-sm text-muted-foreground">
            {property.address}, {labelFor(LGA_OPTIONS, property.lga)}
          </p>
          <Badge variant="outline" className="mt-2">
            {labelFor(TYPE_OPTIONS, property.type)}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  )
}
