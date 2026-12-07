import { NextResponse, type NextRequest } from 'next/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { isLinkToken, storeLinkToken } from '@/server/auth/linkToken'

/**
 * GET /api/auth/link/?to=reset|partner&token=…&lang=… — the target of password mails.
 * Stores the token in an httpOnly cookie and redirects to the form without it, so the token
 * never appears in a page URL (src/server/auth/linkToken.ts). Changes nothing else.
 */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams
  const lang = sp.get('lang') ?? 'de'
  const locale = isLocale(lang) ? lang : 'de'
  const to = sp.get('to') === 'partner' ? 'partner' : 'reset'
  const token = sp.get('token')
  const path = to === 'partner' ? href(locale, { key: 'partnerArea', section: 'set-password' }) : href(locale, { key: 'resetPassword' })
  if (isLinkToken(token)) await storeLinkToken(token)
  const res = NextResponse.redirect(new URL(`${path}?link=1`, request.url), 303)
  res.headers.set('Cache-Control', 'private, no-store')
  res.headers.set('Referrer-Policy', 'no-referrer')
  return res
}

