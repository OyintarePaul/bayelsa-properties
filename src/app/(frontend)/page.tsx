import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  Eye,
  KeyRound,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { PropertyCard } from '@/components/properties/property-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getApprovedProperties } from '@/lib/properties'
import {
  LGA_OPTIONS,
  LISTING_TYPE_OPTIONS,
  TYPE_OPTIONS,
} from '@/lib/property-options'

export const metadata: Metadata = {
  title: 'Bayelsa Properties | Land, houses and shops for sale and rent',
  description:
    'Browse reviewed land, houses, apartments and commercial spaces for sale and rent across Bayelsa State.',
}

const selectClass =
  'h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring'

const FEATURED_COUNT = 6

export default async function HomePage() {
  const { properties, total } = await getApprovedProperties({})
  const featured = properties.slice(0, FEATURED_COUNT)

  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 text-white">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:pb-20 sm:pt-20">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium">
            <MapPin className="size-3.5" />
            Bayelsa State, Nigeria
          </p>
          <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Find land, homes and shops across Bayelsa
          </h1>
          <p className="mt-4 max-w-xl text-base text-emerald-100 sm:text-lg">
            Browse reviewed listings for sale and rent, and reach owners directly on WhatsApp.
          </p>

          <form
            action="/properties"
            method="get"
            className="mt-8 grid gap-3 rounded-2xl bg-background p-4 text-foreground shadow-2xl sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
          >
            <select name="listingType" defaultValue="" className={selectClass} aria-label="For sale or rent">
              <option value="">For sale or rent</option>
              {LISTING_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            <select name="type" defaultValue="" className={selectClass} aria-label="Property type">
              <option value="">Any property type</option>
              {TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            <select name="lga" defaultValue="" className={selectClass} aria-label="Area">
              <option value="">Any area</option>
              {LGA_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            <Button type="submit" size="lg" className="h-10">
              <Search className="size-4" />
              Search
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <Link href="/properties" className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline">
              Browse all listings <ArrowRight className="size-4" />
            </Link>
            <Link href="/signup" className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline">
              List your property <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b bg-muted/30">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-6 sm:grid-cols-3">
          <Stat value={String(total)} label="Approved listings" />
          <Stat value={String(LGA_OPTIONS.length)} label="Areas covered" />
          <Stat value="Admin" label="Reviewed before going live" className="col-span-2 sm:col-span-1" />
        </div>
      </section>

      {/* Featured listings */}
      <section className="mx-auto max-w-6xl space-y-6 px-4 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Latest listings</h2>
            <p className="mt-1 text-sm text-muted-foreground">Newly approved properties across Bayelsa.</p>
          </div>
          <Button variant="outline" render={<Link href="/properties" />}>
            View all
          </Button>
        </div>

        {featured.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="font-medium">No listings yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                New properties will appear here once they are approved.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-muted/30 px-4 py-14">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">How it works</h2>
            <p className="mt-2 text-muted-foreground">
              Whether you are buying or listing, it takes a few minutes.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Path
              icon={<KeyRound className="size-5" />}
              title="I'm looking for a property"
              steps={[
                'Browse listings and filter by area, type, sale or rent.',
                'Open a listing and check the photos and details.',
                'Chat with the owner on WhatsApp, or call them.',
              ]}
              note="Inspection booking is coming soon."
              cta={{ label: 'Browse listings', href: '/properties' }}
            />
            <Path
              icon={<Building2 className="size-5" />}
              title="I have a property to list"
              steps={[
                'Create a free account and choose "List my property".',
                'Add your property with up to 10 photos.',
                'An admin reviews it, then it goes live for everyone to see.',
              ]}
              cta={{ label: 'Create an account', href: '/signup' }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Feature icon={<ShieldCheck className="size-5" />} title="Reviewed listings">
              Every property is checked by an admin before it goes live.
            </Feature>
            <Feature icon={<Eye className="size-5" />} title="Inspections (coming soon)">
              Book a visit to see a property before you commit.
            </Feature>
            <Feature icon={<MapPin className="size-5" />} title="Local focus">
              Listings cover all eight local government areas of Bayelsa State.
            </Feature>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-foreground">Bayelsa Properties</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/properties" className="hover:text-foreground">Browse</Link>
            <Link href="/signup" className="hover:text-foreground">Sign up</Link>
            <Link href="/login" className="hover:text-foreground">Log in</Link>
          </div>
          <p>© {new Date().getFullYear()} Bayelsa Properties. Demo site.</p>
        </div>
      </footer>
    </main>
  )
}

function Stat({
  value,
  label,
  className = '',
}: {
  value: string
  label: string
  className?: string
}) {
  return (
    <div className={className}>
      <p className="text-2xl font-semibold tracking-tight">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

function Path({
  icon,
  title,
  steps,
  note,
  cta,
}: {
  icon: React.ReactNode
  title: string
  steps: string[]
  note?: string
  cta: { label: string; href: string }
}) {
  return (
    <Card>
      <CardContent className="space-y-5 p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
            {icon}
          </span>
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>

        <ol className="space-y-3 text-sm">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                {i + 1}
              </span>
              <span className="pt-0.5 text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>

        {note && <p className="text-xs text-muted-foreground">{note}</p>}

        <Button variant="outline" render={<Link href={cta.href} />}>
          {cta.label}
          <ArrowRight className="size-4" />
        </Button>
      </CardContent>
    </Card>
  )
}

function Feature({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardContent className="space-y-2 p-5">
        <span className="text-emerald-800">{icon}</span>
        <h3 className="font-medium">{title}</h3>
        <p className="text-sm text-muted-foreground">{children}</p>
      </CardContent>
    </Card>
  )
}
