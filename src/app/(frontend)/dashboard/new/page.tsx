import { redirect } from 'next/navigation'
import { ListingForm } from '@/components/dashboard/listing-form'
import { getCurrentUser } from '@/lib/session'

export const metadata = { title: 'New listing | Bayelsa Properties' }

export default async function NewListingPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  if (user.role !== 'owner' && user.role !== 'admin') redirect('/dashboard')

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">New listing</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your listing will be reviewed by an admin before it goes live.
          </p>
        </div>
        <ListingForm mode="create" isAdmin={user.role === 'admin'} />
      </div>
    </main>
  )
}
