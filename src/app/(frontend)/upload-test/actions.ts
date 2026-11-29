// src/app/(frontend)/upload-test/actions.ts
'use server'

import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

export type UploadResult =
  | { ok: true; id: string | number; bytes: number; ms: number }
  | { ok: false; error: string; ms: number }

function safeFilename(name: string): string {
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  const ext = dot > 0 ? name.slice(dot + 1) : ''

  const cleanBase =
    base
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'photo'

  const cleanExt = ext.toLowerCase().replace(/[^a-z0-9]/g, '')

  return `${Date.now()}-${cleanBase}${cleanExt ? `.${cleanExt}` : ''}`
}

export async function uploadTestPhoto(formData: FormData): Promise<UploadResult> {
  const started = Date.now()
  const elapsed = () => Date.now() - started

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) {
    return { ok: false, error: 'Log in at /admin first.', ms: elapsed() }
  }

  const file = formData.get('file')
  if (!(file instanceof File)) {
    return { ok: false, error: 'No file received.', ms: elapsed() }
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { ok: false, error: 'Unsupported image type.', ms: elapsed() }
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: 'Image is larger than 5 MB.', ms: elapsed() }
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())

    const doc = await payload.create({
      collection: 'media',
      data: { alt: file.name }, // keep the original name as the alt text
      file: {
        data: buffer,
        mimetype: file.type,
        name: safeFilename(file.name), // the stored file name, safe for Supabase
        size: file.size,
      },
      user,
      overrideAccess: false,
    })

    return { ok: true, id: doc.id, bytes: file.size, ms: elapsed() }
  } catch (err) {
    console.error('uploadTestPhoto failed:', err)
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Upload failed.',
      ms: elapsed(),
    }
  }
}
