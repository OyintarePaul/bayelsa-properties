import Link from 'next/link'
import { ArrowRight, Home, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="max-w-md text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-accent text-primary">
          <SearchX className="size-7" />
        </span>
        <p className="mt-6 text-sm font-semibold text-primary">Error 404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-3 text-muted-foreground">
          We could not find the page or listing you were looking for. It may have been removed,
          or the link may be wrong.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button render={<Link href="/properties" />}>
            Browse listings
            <ArrowRight />
          </Button>
          <Button variant="outline" render={<Link href="/" />}>
            <Home />
            Go home
          </Button>
        </div>
      </div>
    </main>
  )
}
