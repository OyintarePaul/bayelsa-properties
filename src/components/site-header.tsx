import Link from 'next/link'
import { LogOut, Menu, Plus } from 'lucide-react'
import { getCurrentUser } from '@/lib/session'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/brand/logo'
import { logout } from '@/app/(frontend)/auth/actions'

const linkClass =
  'rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground'

export async function SiteHeader() {
  const user = await getCurrentUser()
  const canList = user?.role === 'owner' || user?.role === 'admin'

  const navItems = (
    <>
      <Link href="/properties" className={linkClass}>
        Browse
      </Link>

      {!user && (
        <>
          <Link href="/login" className={linkClass}>
            Log in
          </Link>
          <Button
            render={<Link href="/signup" />}
            variant="gold"
            size="sm"
            className="w-full md:w-auto"
          >
            List your property
          </Button>
        </>
      )}

      {user && (
        <>
          <Link href="/dashboard" className={linkClass}>
            Dashboard
          </Link>
          {canList ? (
            <Button
              render={<Link href="/dashboard/new" />}
              variant="gold"
              size="sm"
              className="w-full md:w-auto"
            >
              <Plus />
              Add listing
            </Button>
          ) : (
            <Link href="/dashboard" className={linkClass}>
              List your property
            </Link>
          )}
          {user.role === 'admin' && (
            <Link href="/admin" className={linkClass}>
              Admin
            </Link>
          )}
          <form action={logout} className="w-full md:w-auto">
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="w-full md:w-auto"
            >
              <LogOut />
              Log out
            </Button>
          </form>
        </>
      )}
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" aria-label="Bayelsa Homes home">
          <Logo />
        </Link>

        {/* Desktop menu */}
        <nav className="hidden items-center gap-1 md:flex">{navItems}</nav>

        {/* Mobile menu */}
        <details className="relative md:hidden">
          <summary
            aria-label="Open menu"
            className="flex size-10 cursor-pointer list-none items-center justify-center rounded-lg transition-colors hover:bg-accent [&::-webkit-details-marker]:hidden"
          >
            <Menu className="size-5" />
          </summary>
          <div className="absolute right-0 top-12 z-50 flex w-64 flex-col gap-1 rounded-2xl border bg-card p-3 shadow-lg">
            {navItems}
          </div>
        </details>
      </div>
    </header>
  )
}
