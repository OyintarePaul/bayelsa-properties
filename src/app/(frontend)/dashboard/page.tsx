import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { headers } from 'next/headers'
import { ArrowRight, Building2, Plus, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent } from '@/components/ui/card'
import { ListingRow } from '@/components/dashboard/listing-row'
import { upgradeToOwner } from '@/app/(frontend)/auth/actions'
import { MyInspections } from '@/components/dashboard/my-inspections'
import type { Property } from '@/payload-types'

export const metadata = { title: 'Dashboard' }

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

  const liveCount = listings.filter((p) => p.status === 'approved').length
  const pendingCount = listings.filter((p) => (p.status ?? 'pending') === 'pending').length

  return (
    <main className="min-h-screen bg-muted/40">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:py-10">
        <div>
          <p className="text-sm font-semibold text-primary">Welcome back</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{user.name}</h1>
        </div>

        {saved && SAVED_MESSAGES[saved] && (
          <Alert>
            <AlertDescription>{SAVED_MESSAGES[saved]}</AlertDescription>
          </Alert>
        )}

        {isOwner && (
          <section className="grid grid-cols-3 gap-3 sm:gap-4">
            <Stat value={listings.length} label="Total listings" />
            <Stat value={liveCount} label="Live now" />
            <Stat value={pendingCount} label="Awaiting review" />
          </section>
        )}

        {isOwner && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">My listings</h2>
              <Button render={<Link href="/dashboard/new" />}>
                <Plus />
                Add listing
              </Button>
            </div>

            {listings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center py-14 text-center">
                  <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-accent text-primary">
                    <Building2 className="size-6" />
                  </span>
                  <p className="font-bold">You have no listings yet</p>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    Add your first property and it will be reviewed before it goes live.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {listings.map((p) => (
                  <ListingRow key={p.id} property={p} />
                ))}
              </div>
            )}
          </section>
        )}

        {isOwner && <MyInspections user={user} mode="received" />}

        {user.role === 'user' && (
          <Card className="bg-accent/60">
            <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Sparkles className="size-5" />
                </span>
                <div>
                  <p className="font-bold">Have a property to list?</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Upgrade to an owner account to post and manage your listings. It&apos;s free.
                  </p>
                </div>
              </div>
              <form action={upgradeToOwner}>
                <Button type="submit" variant="gold">
                  List your property
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <section className="space-y-4">
          <Card>
            <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <Search className="size-5" />
                </span>
                <div>
                  <p className="font-bold">Find a property</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Browse approved listings across Bayelsa.
                  </p>
                </div>
              </div>
              <Button variant="outline" render={<Link href="/properties" />}>
                Browse listings
                <ArrowRight />
              </Button>
            </CardContent>
          </Card>

          <MyInspections user={user} mode="booked" />
        </section>

        {isAdmin && (
          <Card>
            <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <p className="font-bold">Admin</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Approve listings and manage users in the Payload dashboard.
                  </p>
                </div>
              </div>
              <Button variant="outline" render={<Link href="/admin" />}>
                Open admin panel
                <ArrowRight />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <p className="text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</p>
      </CardContent>
    </Card>
  )
}
