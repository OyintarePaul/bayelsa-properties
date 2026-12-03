import { LGA_OPTIONS, LISTING_TYPE_OPTIONS, TYPE_OPTIONS } from './property-options'

export const MAX_PHOTOS = 10

export type ListingValues = {
  title: string
  description: string
  type: (typeof TYPE_OPTIONS)[number]['value']
  listingType: (typeof LISTING_TYPE_OPTIONS)[number]['value']
  price: number
  lga: (typeof LGA_OPTIONS)[number]['value']
  address: string
  landmark?: string
  whatsapp: string
  phone?: string
}

function pickValue<T extends string>(options: readonly { value: T }[], value: string): T | null {
  const found = options.find((o) => o.value === value)
  return found ? found.value : null
}

export function validateListing(
  raw: Record<string, string | undefined>,
  imageCount: number,
): { ok: true; value: ListingValues } | { ok: false; error: string } {
  const v = (key: string) => (raw[key] ?? '').trim()

  if (imageCount < 1) return { ok: false, error: 'Add at least one photo.' }
  if (imageCount > MAX_PHOTOS) return { ok: false, error: `You can add up to ${MAX_PHOTOS} photos.` }

  const title = v('title')
  if (!title) return { ok: false, error: 'Enter a title for the listing.' }
  if (title.length > 120) return { ok: false, error: 'The title must be 120 characters or fewer.' }

  const description = v('description')
  if (!description) return { ok: false, error: 'Describe the property.' }
  if (description.length > 4000) return { ok: false, error: 'The description is too long.' }

  const type = pickValue(TYPE_OPTIONS, v('type'))
  if (!type) return { ok: false, error: 'Choose a property type.' }

  const listingType = pickValue(LISTING_TYPE_OPTIONS, v('listingType'))
  if (!listingType) return { ok: false, error: 'Choose for sale or for rent.' }

  const priceText = v('price').replace(/[,\s]/g, '')
  const price = Number(priceText)
  if (!priceText || !Number.isInteger(price) || price < 0) {
    return { ok: false, error: 'Enter the price in Naira, e.g. 25000000.' }
  }

  const lga = pickValue(LGA_OPTIONS, v('lga'))
  if (!lga) return { ok: false, error: 'Choose the local government area.' }

  const address = v('address')
  if (!address) return { ok: false, error: 'Enter the address.' }

  const whatsapp = v('whatsapp')
  if (!whatsapp) return { ok: false, error: 'Enter a WhatsApp number for enquiries.' }

  return {
    ok: true,
    value: {
      title,
      description,
      type,
      listingType,
      price,
      lga,
      address,
      landmark: v('landmark') || undefined,
      whatsapp,
      phone: v('phone') || undefined,
    },
  }
}
