import path from 'path'
import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Property } from '@/payload-types'
import rawData from './properties.seed.json'

const data = rawData as Omit<Property, 'id' | 'createdAt' | 'updatedAt'>[]

const run = async () => {
  const payload = await getPayload({ config })

  // 1. Clear previous seed data so the script can be re-run safely
  await payload.delete({
    collection: 'properties',
    where: { isSample: { equals: true } },
    overrideAccess: true,
  })

  // 2. Upload one placeholder image to satisfy the required `images` field
  const placeholder = await payload.create({
    collection: 'media',
    data: { alt: 'Seed placeholder' },
    filePath: path.resolve('src/seed/placeholder.jpg'),
    overrideAccess: true,
  })

  // 3. Create the listings
  for (const item of data) {
    await payload.create({
      collection: 'properties',
      data: {
        ...item,
        images: [placeholder.id],
      },
      overrideAccess: true,
    })
  }

  console.log(`Seeded ${data.length} properties`)
  process.exit(0)
}

run()
