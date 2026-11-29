import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import config from '../payload.config'

type Listing = RequiredDataFromCollectionSlug<'properties'>

export default async function seed(payloadArg?: Payload) {
  const payload = payloadArg ?? (await getPayload({ config }))

  // Attach listings to the first existing account
  const { docs: users } = await payload.find({
    collection: 'users',
    limit: 1,
    sort: 'createdAt',
    overrideAccess: true,
  })
  const owner = users[0]
  if (!owner) throw new Error('No account found. Create one in /admin first.')

  // Reuse photos already in Media
  const { docs: media } = await payload.find({
    collection: 'media',
    limit: 3,
    overrideAccess: true,
  })
  if (media.length === 0) {
    throw new Error('No photos in Media. Upload at least one image first (e.g. /upload-test).')
  }
  const images = media.map((m) => m.id)

  // Remove old sample listings so the seed can be re-run
  await payload.delete({
    collection: 'properties',
    where: { isSample: { equals: true } },
    overrideAccess: true,
  })

  const common = {
    owner: owner.id,
    images,
    whatsapp: '+2348000000000',
    phone: '+2348000000000',
    isSample: true,
  }

  const listings: Listing[] = [
    {
      ...common,
      title: 'Spacious 3-bedroom bungalow',
      description: 'Quiet compound with a borehole, parking for three cars and a boys quarters.',
      type: 'house',
      listingType: 'sale',
      price: 45000000,
      lga: 'yenagoa',
      address: 'Off Ox-Bow Road, Yenagoa',
      landmark: 'Near the main market',
      status: 'approved',
    },
    {
      ...common,
      title: '2-bedroom flat for rent',
      description: 'Newly painted flat with tiled floors and steady power supply.',
      type: 'apartment',
      listingType: 'rent',
      price: 1800000,
      lga: 'yenagoa',
      address: 'Akenfa Road, Yenagoa',
      status: 'approved',
    },
    {
      ...common,
      title: '600 sqm plot of land',
      description: 'Dry plot with a clear title, ready for building.',
      type: 'land',
      listingType: 'sale',
      price: 12000000,
      lga: 'ekeremor',
      address: 'Oporoma',
      status: 'approved',
    },
    {
      ...common,
      title: 'Shop space on main road',
      description: 'Ground floor shop with a front display area and a back store.',
      type: 'commercial',
      listingType: 'rent',
      price: 900000,
      lga: 'sagbama',
      address: 'Sagbama main road',
      status: 'approved',
    },
    {
      ...common,
      title: '4-bedroom duplex',
      description: 'Two-storey duplex with a fenced compound. Awaiting documents.',
      type: 'house',
      listingType: 'sale',
      price: 85000000,
      lga: 'nembe',
      address: 'Nembe township',
      status: 'pending',
    },
    {
      ...common,
      title: 'Warehouse space',
      description: 'Large open warehouse near the jetty.',
      type: 'commercial',
      listingType: 'rent',
      price: 2500000,
      lga: 'brass',
      address: 'Brass waterfront',
      status: 'rejected',
      rejectionReason: 'Sample: photos did not match the listing.',
    },
  ]

  for (const data of listings) {
    await payload.create({
      collection: 'properties',
      data,
      overrideAccess: true,
    })
  }

  console.log(`Seeded ${listings.length} sample listings (4 approved, 1 pending, 1 rejected).`)
}
