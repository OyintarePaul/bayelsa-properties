import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-shell'
import { getCurrentUser } from '@/lib/session'
import { SignupForm } from '../auth/forms'

export const metadata = { title: 'Create account' }

export default async function SignupPage() {
  if (await getCurrentUser()) redirect('/dashboard')

  return (
    <AuthShell
      title="Create an account"
      description="Find a property or list one for free."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  )
}
