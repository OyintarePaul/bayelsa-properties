import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { ListingForm } from '@/components/dashboard/listing-form'
import { getCurrentUser } from '@/lib/session'

export const metadata = { title: 'New listing' }

export default async function NewListingPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  if (user.role !== 'owner' && user.role !== 'admin') redirect('/dashboard')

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
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">New listing</h1>
            <p className="mt-2 text-muted-foreground">
              Your listing will be reviewed by an admin before it goes live.
            </p>
          </div>
        </div>

        <ListingForm mode="create" isAdmin={user.role === 'admin'} />
      </div>
    </main>
  )
}
