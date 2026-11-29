'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  LGA_OPTIONS,
  LISTING_TYPE_OPTIONS,
  TYPE_OPTIONS,
} from '@/lib/property-options'

const ALL = 'all'

const listingTabs = [{ value: ALL, label: 'All' }, ...LISTING_TYPE_OPTIONS]

const areaItems = [{ value: ALL, label: 'All areas' }, ...LGA_OPTIONS]
const typeItems = [{ value: ALL, label: 'All types' }, ...TYPE_OPTIONS]

export function PropertyFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const current = (key: string) => searchParams.get(key) ?? ALL
  const hasFilters = ['listingType', 'lga', 'type'].some((k) => searchParams.has(k))

  function setFilter(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (!value || value === ALL) params.delete(key)
    else params.set(key, value)

    const query = params.toString()
    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
    })
  }

  return (
    <div className="space-y-4 rounded-xl border bg-background p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={current('listingType')}
          onValueChange={(value) => setFilter('listingType', value)}
        >
          <TabsList>
            {listingTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          {isPending && <Badge variant="secondary">Updating…</Badge>}
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={() => startTransition(() => router.push(pathname, { scroll: false }))}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          items={areaItems}
          value={current('lga')}
          onValueChange={(value) => setFilter('lga', value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All areas" />
          </SelectTrigger>
          <SelectContent>
            {areaItems.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={typeItems}
          value={current('type')}
          onValueChange={(value) => setFilter('type', value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            {typeItems.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
