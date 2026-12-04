import SearchX from 'lucide-react/dist/esm/icons/search-x'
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
    <section aria-label="Listings" className="space-y-6">
      <p className="text-sm font-semibold text-muted-foreground">
        {total} {total === 1 ? 'listing' : 'listings'}
      </p>

      {properties.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-6 py-20 text-center">
          <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-accent text-primary">
            <SearchX className="size-6" />
          </span>
          <p className="font-bold">No listings match these filters</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different area or property type.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </section>
  )
}
