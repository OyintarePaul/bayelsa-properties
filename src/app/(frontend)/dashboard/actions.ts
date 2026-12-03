'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { safeFilename } from '@/lib/filenames'
import { validateListing } from '@/lib/listing-validation'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

export type ActionResult = { ok: true; id: number } | { ok: false; error: string }

// Returns the user only if they are an owner or admin. Otherwise user is null.
async function currentOwner() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  const allowed = !!user && (user.role === 'owner' || user.role === 'admin')
  return { payload, user: allowed ? user : null }
}

export async function uploadPhoto(formData: FormData): Promise<ActionResult> {
  const { payload, user } = await currentOwner()
  if (!user) return { ok: false, error: 'Only owners can add photos. Please log in.' }

  const file = formData.get('file')
  if (!(file instanceof File)) return { ok: false, error: 'No file received.' }
  if (!ALLOWED_TYPES.includes(file.type)) return { ok: false, error: 'Photos must be JPG, PNG or WebP.' }
  if (file.size > MAX_BYTES) return { ok: false, error: 'Photo is larger than 5 MB.' }

  try {
    const doc = await payload.create({
      collection: 'media',
      data: { alt: file.name },
      file: {
        data: Buffer.from(await file.arrayBuffer()),
        mimetype: file.type,
        name: safeFilename(file.name),
        size: file.size,
      },
      user,
      overrideAccess: false,
    })
    return { ok: true, id: Number(doc.id) }
  } catch (err) {
    console.error('uploadPhoto failed:', err)
    return { ok: false, error: 'Photo upload failed. Please try again.' }
  }
}

export async function createListing(
  raw: Record<string, string>,
  imageIds: number[],
): Promise<ActionResult> {
  const { payload, user } = await currentOwner()
  if (!user) return { ok: false, error: 'Only owners can list properties. Please log in.' }

  const checked = validateListing(raw, imageIds.length)
  if (!checked.ok) return { ok: false, error: checked.error }

  try {
    // The Properties hook sets owner = user and status = pending for non-admins
    const doc = await payload.create({
      collection: 'properties',
      data: { ...checked.value, images: imageIds },
      user,
      overrideAccess: false,
    })
    revalidatePath('/dashboard')
    revalidatePath('/properties')
    return { ok: true, id: Number(doc.id) }
  } catch (err) {
    console.error('createListing failed:', err)
    return { ok: false, error: 'Could not save the listing. Please try again.' }
  }
}

export async function updateListing(
  id: number,
  raw: Record<string, string>,
  imageIds: number[],
): Promise<ActionResult> {
  const { payload, user } = await currentOwner()
  if (!user) return { ok: false, error: 'Only owners can edit listings. Please log in.' }

  const checked = validateListing(raw, imageIds.length)
  if (!checked.ok) return { ok: false, error: checked.error }

  // Make sure the listing exists and belongs to this user (admins can edit any)
  let existing
  try {
    existing = await payload.findByID({
      collection: 'properties',
      id,
      depth: 0,
      overrideAccess: false,
      user,
    })
  } catch {
    return { ok: false, error: 'This listing could not be found.' }
  }

  const ownerId =
    typeof existing.owner === 'object' && existing.owner !== null
      ? existing.owner.id
      : existing.owner
  if (user.role !== 'admin' && String(ownerId) !== String(user.id)) {
    return { ok: false, error: 'You can only edit your own listings.' }
  }

  try {
    // Non-admin edits go back to pending via the Properties hook
    await payload.update({
      collection: 'properties',
      id,
      data: { ...checked.value, images: imageIds },
      user,
      overrideAccess: false,
    })
    revalidatePath('/dashboard')
    revalidatePath(`/properties/${id}`)
    revalidatePath('/properties')
    return { ok: true, id }
  } catch (err) {
    console.error('updateListing failed:', err)
    return { ok: false, error: 'Could not save your changes. Please try again.' }
  }
}

export async function deleteListing(id: number): Promise<ActionResult> {
  const { payload, user } = await currentOwner()
  if (!user) return { ok: false, error: 'Only owners can delete listings. Please log in.' }

  let existing
  try {
    existing = await payload.findByID({
      collection: 'properties',
      id,
      depth: 0,
      overrideAccess: false,
      user,
    })
  } catch {
    return { ok: false, error: 'This listing could not be found.' }
  }

  const ownerId =
    typeof existing.owner === 'object' && existing.owner !== null
      ? existing.owner.id
      : existing.owner
  if (user.role !== 'admin' && String(ownerId) !== String(user.id)) {
    return { ok: false, error: 'You can only delete your own listings.' }
  }

  try {
    await payload.delete({
      collection: 'properties',
      id,
      user,
      overrideAccess: false,
    })
    revalidatePath('/dashboard')
    revalidatePath('/properties')
    return { ok: true, id }
  } catch (err) {
    console.error('deleteListing failed:', err)
    return { ok: false, error: 'Could not delete the listing. Please try again.' }
  }
}
