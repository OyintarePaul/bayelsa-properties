import type { Property } from '@/payload-types'
import { PropertyCard } from './property-card'

export function PropertyGrid({
  properties,
  total,
}: {
  properties: Property[]
  total: number
}) {
  return (
    <section aria-label="Listings" className="space-y-5">
      <p className="text-sm text-muted-foreground">
        {total} {total === 1 ? 'listing' : 'listings'}
      </p>

      {properties.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-background px-6 py-16 text-center">
          <p className="font-medium">No listings match these filters</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different area or property type.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </section>
  )
}
