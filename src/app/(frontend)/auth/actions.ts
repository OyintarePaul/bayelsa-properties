'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'

export type AuthState = { error?: string } | undefined

const TOKEN_COOKIE = 'payload-token'
const MAX_AGE = 60 * 60 * 24 * 7 // 7 days

async function setSessionCookie(token: string) {
  const jar = await cookies()
  jar.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  })
}

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get('name') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  // Only 'owner' gives the owner role. Anything else becomes a regular user.
  const role = formData.get('accountType') === 'owner' ? 'owner' : 'user'

  if (!name || !email || !password) return { error: 'Please fill in all fields.' }
  if (password.length < 8) return { error: 'Password must be at least 8 characters.' }

  const payload = await getPayload({ config })

  try {
    await payload.create({
      collection: 'users',
      data: { name, phone, email, password, role },
    })
  } catch {
    return { error: 'Could not create the account. This email may already be registered.' }
  }

  try {
    const result = await payload.login({
      collection: 'users',
      data: { email, password },
    })
    if (result.token) await setSessionCookie(result.token)
  } catch {
    return { error: 'Account created. Please log in.' }
  }

  redirect('/dashboard')
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (!email || !password) return { error: 'Enter your email and password.' }

  const payload = await getPayload({ config })

  try {
    const result = await payload.login({
      collection: 'users',
      data: { email, password },
    })
    if (!result.token) return { error: 'Incorrect email or password.' }
    await setSessionCookie(result.token)
  } catch {
    return { error: 'Incorrect email or password.' }
  }

  redirect('/dashboard')
}

export async function logout() {
  const jar = await cookies()
  jar.delete(TOKEN_COOKIE)
  redirect('/')
}

// Any user can become an owner. Only the 'user' -> 'owner' step is allowed,
// so this can never create an admin or downgrade anyone.
export async function upgradeToOwner() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })

  if (!user) redirect('/login')
  if (user.role !== 'user') redirect('/dashboard')

  await payload.update({
    collection: 'users',
    id: user.id,
    data: { role: 'owner' },
    // Role updates are admin-only in Users.ts. This action enforces
    // the user -> owner rule itself, so it's safe to bypass that check here.
    overrideAccess: true,
  })

  revalidatePath('/dashboard')
  redirect('/dashboard')
}
