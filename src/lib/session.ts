import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

// Returns the logged-in user, or null. Used by pages and server actions.
export async function getCurrentUser() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  return user ?? null
}
