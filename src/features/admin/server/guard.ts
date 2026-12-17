import 'server-only'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { cache } from 'react'
import type { User } from '@/db/schemas/users'
import { HttpError, requireRole, requireRolePage } from '@/server/auth/guards'
import { getSessionUser } from '@/server/auth/session'
import type { Locale } from '@/routes/locales'
import { adminCollections } from './db'

export const ADMIN_LOGIN_PATH = '/admin/login/'
export const ADMIN_MFA_PATH = '/admin/mfa/'
export const ADMIN_SECURITY_PATH = '/admin/security/'

/**
 * Two-factor authentication is mandatory for admins in production: an admin without it can
 * only open the security page and enrol. ADMIN_MFA_OPTIONAL=1 turns this off (local e2e runs
 * with throwaway admins); development never enforces it.
 */
export const mfaRequired = () => process.env.NODE_ENV === 'production' && process.env.ADMIN_MFA_OPTIONAL !== '1'

interface GuardOptions {
  /** Signed in, MFA enrolled, this session not yet verified: only the MFA step itself. */
  allowUnverifiedMfa?: boolean
  /** MFA not enrolled although required: the security page and the enrolment actions. */
  allowUnenrolled?: boolean
}

export interface AdminContext {
  user: User
  sessionId: string
  locale: Locale
  mfa: { enrolled: boolean; verified: boolean }
}

/** Session + MFA state, once per request. */
const loadAdminState = cache(async () => {
  const session = await getSessionUser()
  // The admin is a browser area: an app (bearer) session never counts as an admin session.
  if (!session || session.client === 'app') return null
  const { sessions, mfa } = await adminCollections()
  const [sessionDoc, mfaDoc] = await Promise.all([
    sessions.findOne({ _id: session.sessionId }, { projection: { mfaVerifiedAt: 1 } }),
    mfa.findOne({ _id: session.user._id }, { projection: { enabledAt: 1 } }),
  ])
  return {
    ...session,
    mfa: { enrolled: Boolean(mfaDoc?.enabledAt), verified: Boolean(sessionDoc?.mfaVerifiedAt) },
  }
})

function toContext(state: NonNullable<Awaited<ReturnType<typeof loadAdminState>>>): AdminContext {
  return { user: state.user, sessionId: state.sessionId, locale: state.user.adminLanguage ?? state.user.preferredLanguage, mfa: state.mfa }
}

/**
 * For admin pages: signed out → /admin/login/, no admin role → 403 (forbidden.tsx),
 * MFA enrolled but this session not verified → /admin/mfa/.
 */
export async function requireAdminPage(options: GuardOptions = {}): Promise<AdminContext> {
  // Request-time only: admin pages are never prerendered (DB reads use the clock).
  await connection()
  await requireRolePage('admin', ADMIN_LOGIN_PATH)
  const state = await loadAdminState()
  if (!state) redirect(ADMIN_LOGIN_PATH)
  if (state.mfa.enrolled && !state.mfa.verified && !options.allowUnverifiedMfa) redirect(ADMIN_MFA_PATH)
  if (!state.mfa.enrolled && mfaRequired() && !options.allowUnenrolled) redirect(ADMIN_SECURITY_PATH)
  return toContext(state)
}

/** For server actions / route handlers: throws HttpError 401 / 403 / 403 mfa_required. */
export async function requireAdmin(options: GuardOptions = {}): Promise<AdminContext> {
  await requireRole('admin')
  const state = await loadAdminState()
  if (!state) throw new HttpError(401, 'unauthorized')
  if (state.mfa.enrolled && !state.mfa.verified && !options.allowUnverifiedMfa) {
    throw new HttpError(403, 'mfa_required')
  }
  if (!state.mfa.enrolled && mfaRequired() && !options.allowUnenrolled) throw new HttpError(403, 'mfa_enrollment_required')
  return toContext(state)
}
