import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { ListingForm, type ListingFormInitial } from '@/components/dashboard/listing-form'
import { getVisibleProperty } from '@/lib/property-detail'
import { getCurrentUser } from '@/lib/session'
import type { Media } from '@/payload-types'

type Params = Promise<{ id: string }>

export const metadata: Metadata = { title: 'Edit listing | Bayelsa Properties' }

export default async function EditListingPage({ params }: { params: Params }) {
  const { id } = await params

  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const result = await getVisibleProperty(id)
  if (!result || !result.canManage) notFound()

  const { property } = result

  const photos = (property.images ?? [])
    .filter((i): i is Media & { url: string } => typeof i === 'object' && i !== null && Boolean(i.url))
    .map((i) => ({ id: i.id, url: i.url, alt: i.alt }))

  const initial: ListingFormInitial = {
    fields: {
      title: property.title,
      description: property.description,
      type: property.type,
      listingType: property.listingType,
      price: String(property.price),
      lga: property.lga,
      address: property.address,
      landmark: property.landmark ?? '',
      whatsapp: property.whatsapp,
      phone: property.phone ?? '',
    },
    photos,
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Edit listing</h1>
          <p className="mt-1 text-sm text-muted-foreground">{property.title}</p>
        </div>
        <ListingForm
          mode="edit"
          listingId={property.id}
          initial={initial}
          isAdmin={user.role === 'admin'}
        />
      </div>
    </main>
  )
}
