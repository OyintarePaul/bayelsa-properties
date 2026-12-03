import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Property } from '@/payload-types'

// Returns the listing if the current visitor is allowed to see it, else null.
// Access rules come from the Properties collection (overrideAccess: false).
export async function getVisibleProperty(rawId: string) {
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) return null

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })

  let property: Property | null = null
  try {
    property = await payload.findByID({
      collection: 'properties',
      id,
      depth: 1,
      overrideAccess: false,
      user: user ?? undefined,
    })
  } catch {
    return null
  }
  if (!property) return null

  const ownerId =
    typeof property.owner === 'object' && property.owner
      ? property.owner.id
      : property.owner

  const canManage =
    !!user && (user.role === 'admin' || String(ownerId) === String(user.id))

  return { property, canManage }
}
