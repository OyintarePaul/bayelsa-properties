import { Suspense } from 'react'
import { PropertyFilters } from '@/components/properties/property-filters'
import { PropertyGrid } from '@/components/properties/property-grid'
import { Skeleton } from '@/components/ui/skeleton'
import { getApprovedProperties, parseFilters } from '@/lib/properties'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const filters = parseFilters(await searchParams)
  const { properties, total } = await getApprovedProperties(filters)

  return (
    <main className="min-h-screen bg-muted/40">
      <section className="border-b bg-accent/40">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <p className="text-sm font-semibold text-primary">Bayelsa State</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Find your next property
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Browse reviewed listings for sale and rent across Bayelsa.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:py-10">
        <Suspense fallback={<Skeleton className="h-48 w-full rounded-2xl" />}>
          <PropertyFilters />
        </Suspense>
        <PropertyGrid properties={properties} total={total} />
      </div>
    </main>
  )
}
