import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { Button } from '@/components/ui/button'
import { logout } from '@/app/(frontend)/auth/actions'

const navLink = 'px-2 py-1 text-muted-foreground hover:text-foreground'

export async function SiteHeader() {
  const user = await getCurrentUser()
  const canList = user?.role === 'owner' || user?.role === 'admin'

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="font-semibold tracking-tight">
          Bayelsa Properties
        </Link>

        <nav className="flex flex-wrap items-center gap-1 text-sm">
          <Link href="/properties" className={navLink}>
            Browse
          </Link>

          {!user && (
            <>
              <Link href="/login" className={navLink}>
                Log in
              </Link>
              <Button render={<Link href="/signup" />} size="sm">
                List your property
              </Button>
            </>
          )}

          {user && (
            <>
              <Link href="/dashboard" className={navLink}>
                Dashboard
              </Link>

              {canList ? (
                <Button render={<Link href="/dashboard/new" />} size="sm">
                  Add listing
                </Button>
              ) : (
                <Link href="/dashboard" className={navLink}>
                  List your property
                </Link>
              )}

              {user.role === 'admin' && (
                <Link href="/admin" className={navLink}>
                  Admin
                </Link>
              )}

              <form action={logout}>
                <Button type="submit" variant="outline" size="sm">
                  Log out
                </Button>
              </form>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
