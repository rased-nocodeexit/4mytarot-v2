import 'server-only'
import { cookies } from 'next/headers'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { SECURE } from './session'

/**
 * Password links (reset, partner set-password) never show their token in a rendered page URL:
 * /api/auth/link/ keeps the token in this short-lived httpOnly cookie and redirects to the form
 * (partner mails link there directly; the reset mail links to the reset page, which the proxy
 * forwards there before any HTML, see resetMailPath). Page URLs reach analytics and ad tags (page_location); the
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

/**
 * Path of the reset mail's link: the reset page itself with ?token=. The app claims that page
 * (universal links / App Links, src/features/app/universalLinks.ts), so a tap on a phone with the
 * app hands the token straight to the app's reset screen. In a browser the proxy sends it on to
 * /api/auth/link/ before any HTML (src/proxy.ts), so the page URL never shows it, as with
 * passwordLinkPath. Partner links keep passwordLinkPath (the app has no partner password screen).
 */
export const resetMailPath = (token: string, locale: Locale) => `${href(locale, { key: 'resetPassword' })}?token=${encodeURIComponent(token)}`
