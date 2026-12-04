import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-shell'
import { getCurrentUser } from '@/lib/session'
import { LoginForm } from '../auth/forms'

export const metadata = { title: 'Log in' }

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/dashboard')

  return (
    <AuthShell
      title="Log in"
      description="Welcome back."
      footer={
        <>
          New here?{' '}
          <Link href="/signup" className="font-bold text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  )
}
