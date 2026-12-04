import Image from 'next/image'
import Link from 'next/link'
import { ImageOff, MapPin } from 'lucide-react'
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
      className="block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <Card className="group h-full p-0 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative aspect-[4/3] bg-muted">
          {image?.url ? (
            <Image
              src={image.url}
              alt={image.alt ?? property.title}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              <ImageOff className="size-6" />
              No photo
            </div>
          )}
          <Badge
            variant="default"
            className="absolute top-3 left-3 shadow-sm ring-2 ring-white"
          >
            {labelFor(LISTING_TYPE_OPTIONS, property.listingType)}
          </Badge>
        </div>

        <CardContent className="space-y-2 p-4 sm:p-5">
          <p className="text-xl font-extrabold tracking-tight text-primary">
            {formatNaira(property.price)}
          </p>
          <h3 className="line-clamp-1 font-bold">{property.title}</h3>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0" />
            <span className="line-clamp-1">
              {property.address}, {labelFor(LGA_OPTIONS, property.lga)}
            </span>
          </p>
          <Badge variant="outline" className="mt-1">
            {labelFor(TYPE_OPTIONS, property.type)}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  )
}
