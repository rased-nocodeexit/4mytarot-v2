import 'server-only'
import { cookies } from 'next/headers'
import { SECURE } from './session'

/**
 * Password links (reset, partner set-password) never show their token in a page URL: the
 * mail links to /api/auth/link/, which keeps the token in this short-lived httpOnly cookie
 * and redirects to the form. Page URLs reach analytics and ad tags (page_location); the
 * cookie does not. The token stays single-use and expires with the link (1 hour).
 */
const LINK_COOKIE = SECURE ? '__Host-4m_link' : '4m_link'

export const isLinkToken = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9_-]{20,200}$/.test(value)

export async function storeLinkToken(token: string): Promise<void> {
  ;(await cookies()).set(LINK_COOKIE, token, { httpOnly: true, secure: SECURE, sameSite: 'lax', path: '/', maxAge: 3600 })
}

export async function readLinkToken(): Promise<string | null> {
  const value = (await cookies()).get(LINK_COOKIE)?.value
  return isLinkToken(value) ? value : null
}

export async function clearLinkToken(): Promise<void> {
  ;(await cookies()).delete(LINK_COOKIE)
}

/** Path of a password mail link: /api/auth/link/ keeps the token out of page URLs. */
export const passwordLinkPath = (to: 'reset' | 'partner', token: string, locale: string) =>
  `/api/auth/link/?to=${to}&token=${encodeURIComponent(token)}&lang=${locale}`
