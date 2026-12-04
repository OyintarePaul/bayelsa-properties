import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { ListingForm, type ListingFormInitial } from '@/components/dashboard/listing-form'
import { getVisibleProperty } from '@/lib/property-detail'
import { getCurrentUser } from '@/lib/session'
import type { Media } from '@/payload-types'

type Params = Promise<{ id: string }>

export const metadata: Metadata = { title: 'Edit listing' }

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
    <main className="min-h-screen bg-muted/40">
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:py-10">
        <div className="space-y-4">
          <Link
            href="/dashboard"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to dashboard
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Edit listing</h1>
            <p className="mt-2 text-muted-foreground">{property.title}</p>
          </div>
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
