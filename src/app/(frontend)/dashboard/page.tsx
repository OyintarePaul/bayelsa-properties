import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { headers } from 'next/headers'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ListingRow } from '@/components/dashboard/listing-row'
import { upgradeToOwner } from '@/app/(frontend)/auth/actions'
import { MyInspections } from '@/components/dashboard/my-inspections'
import type { Property } from '@/payload-types'

export const metadata = { title: 'Dashboard | Bayelsa Properties' }

const SAVED_MESSAGES: Record<string, string> = {
  pending: 'Listing submitted. It will go live once an admin approves it.',
  resubmitted: 'Changes submitted. They will go live once an admin approves them.',
  updated: 'Listing updated.',
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>
}) {
  const { saved } = await searchParams
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect('/login')

  const isOwner = user.role === 'owner' || user.role === 'admin'
  const isAdmin = user.role === 'admin'

  // Owners and admins see their own listings, whatever the status.
  // Access rules in Properties.ts allow reading your own listings.
  let listings: Property[] = []
  if (isOwner) {
    const result = await payload.find({
      collection: 'properties',
      where: { owner: { equals: user.id } },
      sort: '-createdAt',
      depth: 1,
      limit: 50,
      user,
      overrideAccess: false,
    })
    listings = result.docs as Property[]
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{user.name}</h1>
        </div>

        {saved && SAVED_MESSAGES[saved] && (
          <Alert>
            <AlertDescription>{SAVED_MESSAGES[saved]}</AlertDescription>
          </Alert>
        )}

        {/* Owner and admin: listings */}
        {isOwner && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">My listings</h2>
              <Button render={<Link href="/dashboard/new" />}>Add listing</Button>
            </div>

            {listings.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center">
                  <p className="font-medium">You have no listings yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add your first property and it will be reviewed before it goes live.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {listings.map((p) => (
                  <ListingRow key={p.id} property={p} />
                ))}
              </div>
            )}
          </section>
        )}

        {/* User: upgrade prompt */}
        {user.role === 'user' && (
          <Card>
            <CardHeader>
              <CardTitle>Have a property to list?</CardTitle>
              <CardDescription>
                Upgrade to an owner account to post and manage your listings. It's free.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={upgradeToOwner}>
                <Button type="submit">List your property</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Everyone: browse and inspection bookings */}
        <section className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Find a property</CardTitle>
              <CardDescription>Browse approved listings across Bayelsa.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" render={<Link href="/properties" />}>
                Browse listings
              </Button>
            </CardContent>
          </Card>

          <div className="sm:col-span-2">
            <MyInspections user={user} />
          </div>
        </section>

        {/* Admin only: link to Payload */}
        {isAdmin && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Admin</CardTitle>
              <CardDescription>Approve listings and manage users in the Payload dashboard.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" render={<Link href="/admin" />}>
                Open admin panel
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
