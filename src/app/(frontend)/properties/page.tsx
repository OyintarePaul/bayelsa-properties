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
    <main className="min-h-screen bg-muted/30">
      <section className="border-b bg-background">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <p className="text-sm font-medium text-primary">Bayelsa State</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Find your next property
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Browse reviewed listings for sale and rent across Bayelsa.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <Suspense fallback={<Skeleton className="h-44 w-full rounded-xl" />}>
          <PropertyFilters />
        </Suspense>

        <PropertyGrid properties={properties} total={total} />
      </div>
    </main>
  )
}
