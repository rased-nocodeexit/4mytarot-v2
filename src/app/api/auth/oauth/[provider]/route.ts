import { NextResponse, type NextRequest } from 'next/server'
import { isLocale } from '@/routes/locales'
import { authorizationUrl, isProvider, OAUTH_COOKIE, OAUTH_COOKIE_MAX_AGE, providerEnabled, randomToken, safeNext, type OAuthState } from '@/server/auth/oauth'
import { noStore } from '@/server/http'

/**
 * Starts "Sign in with Google / Apple": stores state, nonce and the PKCE verifier in a
 * short-lived httpOnly cookie and redirects to the provider.
 *   GET /api/auth/oauth/<google|apple>?lang=de&next=/de/mein-bereich/
 */
export async function GET(request: NextRequest, ctx: RouteContext<'/api/auth/oauth/[provider]'>) {
  const { provider } = await ctx.params
  if (!isProvider(provider) || !providerEnabled(provider)) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
  const lang = request.nextUrl.searchParams.get('lang') ?? 'de'
  const state: OAuthState = {
    provider,
    state: randomToken(),
    nonce: randomToken(),
    verifier: randomToken(),
    locale: isLocale(lang) ? lang : 'de',
    next: safeNext(request.nextUrl.searchParams.get('next')),
  }
  const res = NextResponse.redirect(authorizationUrl(state), 303)
  res.headers.set('Cache-Control', 'no-store')
  // Apple returns with a cross-site form POST, which only carries SameSite=None cookies.
  res.cookies.set(OAUTH_COOKIE, Buffer.from(JSON.stringify(state)).toString('base64url'), {
    httpOnly: true,
    secure: provider === 'apple' || request.nextUrl.protocol === 'https:',
    sameSite: provider === 'apple' ? 'none' : 'lax',
    path: '/api/auth/oauth',
    maxAge: OAUTH_COOKIE_MAX_AGE,
  })
  return res
}
