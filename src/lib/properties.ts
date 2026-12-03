import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import type { Property } from '@/payload-types'
import {
  LGA_OPTIONS,
  LISTING_TYPE_OPTIONS,
  PRICE_STEPS,
  TYPE_OPTIONS,
} from './property-options'

export type PropertyFilters = {
  lga?: string
  type?: string
  listingType?: string
  minPrice?: number
  maxPrice?: number
}

type RawParams = Record<string, string | string[] | undefined>

function pick(
  value: string | string[] | undefined,
  allowed: readonly { value: string }[],
): string | undefined {
  if (typeof value !== 'string') return undefined
  return allowed.some((o) => o.value === value) ? value : undefined
}

// Only accepts preset prices, so URLs can't inject arbitrary numbers
function pickPrice(value: string | string[] | undefined): number | undefined {
  if (typeof value !== 'string') return undefined
  const n = Number(value)
  return PRICE_STEPS.includes(n) ? n : undefined
}

// Only accepts values from our known option lists, so URLs can't inject anything
export function parseFilters(params: RawParams): PropertyFilters {
  return {
    lga: pick(params.lga, LGA_OPTIONS),
    type: pick(params.type, TYPE_OPTIONS),
    listingType: pick(params.listingType, LISTING_TYPE_OPTIONS),
    minPrice: pickPrice(params.minPrice),
    maxPrice: pickPrice(params.maxPrice),
  }
}

// Public listings: approved only, always
export async function getApprovedProperties(filters: PropertyFilters) {
  const conditions: Where[] = [{ status: { equals: 'approved' } }]
  if (filters.lga) conditions.push({ lga: { equals: filters.lga } })
  if (filters.type) conditions.push({ type: { equals: filters.type } })
  if (filters.listingType) conditions.push({ listingType: { equals: filters.listingType } })
  if (filters.minPrice !== undefined) {
    conditions.push({ price: { greater_than_equal: filters.minPrice } })
  }
  if (filters.maxPrice !== undefined) {
    conditions.push({ price: { less_than_equal: filters.maxPrice } })
  }

  const payload = await getPayload({ config })
  const { docs, totalDocs } = await payload.find({
    collection: 'properties',
    where: { and: conditions },
    sort: '-createdAt',
    depth: 1,
    limit: 24,
    overrideAccess: false,
  })

  return { properties: docs as Property[], total: totalDocs }
}
