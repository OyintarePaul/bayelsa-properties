import Link from 'next/link'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Button } from '@/components/ui/button'
import { logout } from '@/app/(frontend)/auth/actions'

export async function SiteHeader() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-semibold tracking-tight">
          Bayelsa Properties
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          <Link href="/properties" className="px-2 py-1 text-muted-foreground hover:text-foreground">
            Browse
          </Link>

          {user ? (
            <>
              <Link href="/dashboard" className="px-2 py-1 text-muted-foreground hover:text-foreground">
                My listings
              </Link>
              <form action={logout}>
                <Button type="submit" variant="outline" size="sm">
                  Log out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="px-2 py-1 text-muted-foreground hover:text-foreground">
                Log in
              </Link>
              <Button render={<Link href="/signup" />} size="sm">
                List your property
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
