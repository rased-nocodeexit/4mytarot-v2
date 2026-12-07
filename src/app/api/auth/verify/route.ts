import { NextResponse, type NextRequest } from 'next/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { createSession } from '@/server/auth/session'
import { completeVerification } from '@/server/auth/signup'
import { consumeVerifyLink } from '@/server/auth/tokens'

/**
 * Link from the verification mail: verifies the address. It signs in only in the browser
 * that registered (sign-up cookie, src/server/auth/signup.ts); opened anywhere else (another
 * device, or a link someone planted to sign a victim into their own account) it only
 * verifies and sends the visitor to the login form.
 */
export async function GET(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get('lang') ?? 'de'
  const locale = isLocale(lang) ? lang : 'de'
  const token = (request.nextUrl.searchParams.get('token') ?? '').slice(0, 200)
  const verified = token ? await consumeVerifyLink(token) : null
  if (!verified) return NextResponse.redirect(new URL(`/${locale}/?verified=invalid`, request.url), 303)
  const { sameBrowser } = await completeVerification(verified)
  if (!sameBrowser) return NextResponse.redirect(new URL(`${href(locale, { key: 'login' })}?verified=1`, request.url), 303)
  await createSession(verified.userId)
  return NextResponse.redirect(new URL(`/${locale}/?verified=1`, request.url), 303)
}
