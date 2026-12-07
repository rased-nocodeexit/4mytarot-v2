import 'server-only'
import { forbidden, redirect, unauthorized, unstable_rethrow } from 'next/navigation'
import type { User } from '@/db/schemas/users'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { getSessionUser } from './session'

/**
 * Authorisation in one place (replaces v1's Supabase RLS + is_admin RPC). Every
 * protected page, route handler and server action calls one of these first.
 */

/** For pages: redirect to the login page of the locale when signed out. */
export async function requireUserPage(locale: Locale, returnTo?: string): Promise<User> {
  const session = await getSessionUser()
  if (!session) {
    const login = href(locale, { key: 'login' })
    redirect(returnTo ? `${login}?next=${encodeURIComponent(returnTo)}` : login)
  }
  return session.user
}

export async function requireRolePage(role: 'admin' | 'partner', loginPath: string): Promise<User> {
  const session = await getSessionUser()
  if (!session) redirect(loginPath)
  if (!session.user.roles.includes(role)) forbidden()
  return session.user
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

/** For route handlers / server actions: throws HttpError(401|403). */
export async function requireUser(): Promise<User> {
  const session = await getSessionUser()
  if (!session) throw new HttpError(401, 'unauthorized')
  return session.user
}

export async function requireRole(role: 'admin' | 'partner'): Promise<User> {
  const user = await requireUser()
  if (!user.roles.includes(role)) throw new HttpError(403, 'forbidden')
  return user
}

/** Turns HttpError (and validation errors) into JSON responses. */
export function errorResponse(error: unknown): Response {
  // Next's own control flow (dynamic rendering during prerender, redirect, notFound …)
  // must pass through route-handler catch blocks untouched.
  unstable_rethrow(error)
  if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status })
  if (error && typeof error === 'object' && 'issues' in error) {
    return Response.json({ error: 'invalid_input', issues: (error as { issues: unknown }).issues }, { status: 400 })
  }
  console.error(error)
  return Response.json({ error: 'server_error' }, { status: 500 })
}

export { unauthorized }
