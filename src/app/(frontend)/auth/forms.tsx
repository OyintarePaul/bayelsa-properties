'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { login, signup, type AuthState } from './actions'

const choiceClass =
  'flex cursor-pointer items-start gap-3 rounded-xl border-2 border-input bg-card p-4 transition-colors hover:bg-accent/50 has-[:checked]:border-primary has-[:checked]:bg-accent'

export function SignupForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signup, undefined)

  return (
    <form action={action} className="space-y-5">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-semibold">I want to</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={choiceClass}>
            <input
              type="radio"
              name="accountType"
              value="user"
              defaultChecked
              className="mt-1 accent-primary"
            />
            <span>
              <span className="block text-sm font-semibold">Find a property</span>
              <span className="block text-xs text-muted-foreground">
                Browse listings and book inspections
              </span>
            </span>
          </label>
          <label className={choiceClass}>
            <input
              type="radio"
              name="accountType"
              value="owner"
              className="mt-1 accent-primary"
            />
            <span>
              <span className="block text-sm font-semibold">List my property</span>
              <span className="block text-xs text-muted-foreground">
                Post and manage your listings
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" required autoComplete="name" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone (optional)</Label>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password (at least 8 characters)</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>

      {state?.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? 'Creating account...' : 'Create account'}
      </Button>
    </form>
  )
}

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, undefined)

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>

      {state?.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? 'Logging in...' : 'Log in'}
      </Button>
    </form>
  )
}
