import type { Metadata } from 'next'
import Image from 'next/image'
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
import { FeaturedCarousel } from '@/components/properties/featured-carousel'
import { PropertyCard } from '@/components/properties/property-card'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getApprovedProperties } from '@/lib/properties'
import {
  LGA_OPTIONS,
  LISTING_TYPE_OPTIONS,
  TYPE_OPTIONS,
} from '@/lib/property-options'

export const metadata: Metadata = {
  title: 'Land, houses and shops for sale and rent in Bayelsa',
  description:
    'Browse reviewed land, houses, apartments and commercial spaces for sale and rent across Bayelsa State.',
}

const selectClass =
  'h-11 w-full appearance-none rounded-xl border border-input bg-card px-3.5 text-sm shadow-xs outline-none transition-colors focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30'

const FEATURED_COUNT = 6

export default async function HomePage() {
  const { properties, total } = await getApprovedProperties({})
  const featured = properties.slice(0, FEATURED_COUNT)

  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative isolate overflow-hidden text-white">
        <Image
          src="/images/hero-home.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/95 via-primary/85 to-primary/50" />

        <div className="mx-auto flex max-w-6xl flex-col px-4 pt-16 pb-28 sm:pt-24 lg:pb-32">
          <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur">
            <MapPin className="size-3.5" />
            Bayelsa State, Nigeria
          </p>

          <h1 className="mt-5 max-w-2xl text-4xl leading-tight font-extrabold tracking-tight sm:text-6xl">
            Find your next home in Bayelsa
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">
            Browse reviewed listings for sale and rent, and reach owners directly on WhatsApp.
          </p>

          <form
            action="/properties"
            method="get"
            className="mt-8 grid gap-3 rounded-2xl bg-card p-3 text-foreground shadow-2xl sm:grid-cols-2 sm:p-4 lg:grid-cols-[1fr_1fr_1fr_auto]"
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
            <Button type="submit" variant="gold" size="lg" className="w-full lg:w-auto">
              <Search />
              Search
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <Link href="/properties" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
              Browse all listings <ArrowRight className="size-4" />
            </Link>
            <Link href="/signup" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
              List your property <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats, pulled up over the hero */}
      <section className="relative z-10 mx-auto -mt-16 max-w-4xl px-4">
        <div className="grid grid-cols-2 gap-6 rounded-2xl bg-card p-6 shadow-lg ring-1 ring-border sm:grid-cols-3 sm:p-8">
          <Stat value={String(total)} label="Approved listings" />
          <Stat value={String(LGA_OPTIONS.length)} label="Areas covered" />
          <Stat
            value="Admin"
            label="Reviewed before going live"
            className="col-span-2 sm:col-span-1"
          />
        </div>
      </section>

      {/* Latest listings */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Latest listings</h2>
            <p className="mt-2 text-muted-foreground">Newly approved properties across Bayelsa.</p>
          </div>
          <Button variant="outline" render={<Link href="/properties" />}>
            View all
            <ArrowRight />
          </Button>
        </div>

        {featured.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-14 text-center">
              <div className="relative mb-6 h-36 w-full max-w-xs overflow-hidden rounded-xl">
                <Image
                  src="/images/empty-state.jpg"
                  alt=""
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
              <p className="font-bold">No listings yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                New properties will appear here once they are approved.
              </p>
            </CardContent>
          </Card>
        ) : (
          <FeaturedCarousel
            items={featured.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          />
        )}
      </section>

      {/* How it works */}
      <section className="bg-accent/40 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How it works</h2>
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
        </div>
      </section>

      {/* Why Bayelsa Homes */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-lg">
            <Image
              src="/images/living-room.jpg"
              alt="A bright, modern living room"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="space-y-8">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Why Bayelsa Homes</h2>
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

      {/* Call to action */}
      <section className="relative isolate overflow-hidden px-4 py-20 text-white">
        <Image
          src="/images/house-riverside.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-primary/85" />

        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Have land or a home to sell or rent?
          </h2>
          <p className="mt-4 text-white/85">
            Create a free account and list it in minutes. Every listing is reviewed before it goes live.
          </p>
          <Button variant="gold" size="lg" className="mt-8" render={<Link href="/signup" />}>
            List your property
            <ArrowRight />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <nav className="flex flex-wrap gap-5">
            <Link href="/properties" className="hover:text-foreground">Browse</Link>
            <Link href="/signup" className="hover:text-foreground">Sign up</Link>
            <Link href="/login" className="hover:text-foreground">Log in</Link>
          </nav>
          <p>© {new Date().getFullYear()} Bayelsa Homes. Demo site.</p>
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
      <p className="text-3xl font-extrabold tracking-tight text-primary">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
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
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
            {icon}
          </span>
          <h3 className="text-lg font-bold">{title}</h3>
        </div>

        <ol className="space-y-4 text-sm">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span className="pt-0.5 text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>

        {note && <p className="text-xs text-muted-foreground">{note}</p>}

        <Button variant="outline" render={<Link href={cta.href} />}>
          {cta.label}
          <ArrowRight />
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
    <div className="flex gap-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
        {icon}
      </span>
      <div>
        <h3 className="font-bold">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  )
}
