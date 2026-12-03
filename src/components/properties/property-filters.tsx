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
  PRICE_STEPS,
  TYPE_OPTIONS,
  shortNaira,
} from '@/lib/property-options'

const ALL = 'all'
const FILTER_KEYS = ['listingType', 'lga', 'type', 'minPrice', 'maxPrice'] as const

const listingTabs = [{ value: ALL, label: 'All' }, ...LISTING_TYPE_OPTIONS]
const areaItems = [{ value: ALL, label: 'All areas' }, ...LGA_OPTIONS]
const typeItems = [{ value: ALL, label: 'All types' }, ...TYPE_OPTIONS]

const priceOptions = PRICE_STEPS.map((v) => ({ value: String(v), label: shortNaira(v) }))
const minPriceItems = [{ value: ALL, label: 'Any min' }, ...priceOptions]

export function PropertyFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const current = (key: string) => searchParams.get(key) ?? ALL
  const hasFilters = FILTER_KEYS.some((k) => searchParams.has(k))

  // Max options must be above the chosen min
  const minValue = Number(searchParams.get('minPrice'))
  const hasMin = PRICE_STEPS.includes(minValue)
  const maxPriceItems = [
    { value: ALL, label: 'Any max' },
    ...PRICE_STEPS.filter((v) => !hasMin || v > minValue).map((v) => ({
      value: String(v),
      label: shortNaira(v),
    })),
  ]

  function update(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString())
    for (const [key, value] of Object.entries(changes)) {
      if (!value || value === ALL) params.delete(key)
      else params.set(key, value)
    }
    const query = params.toString()
    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
    })
  }

  function onMinPriceChange(value: string | null) {
    const changes: Record<string, string | null> = { minPrice: value }
    // If the new min meets or passes the current max, clear the max
    const max = Number(searchParams.get('maxPrice'))
    if (value && value !== ALL && max && max <= Number(value)) {
      changes.maxPrice = null
    }
    update(changes)
  }

  function clearAll() {
    startTransition(() => router.push(pathname, { scroll: false }))
  }

  return (
    <div className="space-y-4 rounded-xl border bg-background p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={current('listingType')}
          onValueChange={(value) => update({ listingType: value })}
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
            <Button variant="ghost" size="sm" onClick={clearAll}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          items={areaItems}
          value={current('lga')}
          onValueChange={(value) => update({ lga: value })}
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
          onValueChange={(value) => update({ type: value })}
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

        <Select
          items={minPriceItems}
          value={current('minPrice')}
          onValueChange={onMinPriceChange}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Any min" />
          </SelectTrigger>
          <SelectContent>
            {minPriceItems.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={maxPriceItems}
          value={current('maxPrice')}
          onValueChange={(value) => update({ maxPrice: value })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Any max" />
          </SelectTrigger>
          <SelectContent>
            {maxPriceItems.map((o) => (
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
