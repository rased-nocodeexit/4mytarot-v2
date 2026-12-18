import { timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { after, NextResponse, type NextRequest } from 'next/server'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { storeAppleRefreshToken } from '@/server/auth/appleTokens'
import { exchangeCode, isProvider, OAUTH_COOKIE, OAuthError, providerEnabled, upsertOAuthUser, type OAuthState } from '@/server/auth/oauth'
import { readText } from '@/server/http'
import { createSession } from '@/server/auth/session'

/**
 * Provider callback (Google: GET with query; Apple: form POST). Checks the state cookie,
 * exchanges the code, finds or creates the account, starts a session and redirects to the
 * page the visitor came from (or home). Failures go back to the login page with ?oauth=error.
 */
async function handle(request: NextRequest, provider: string, params: URLSearchParams) {
  const jar = await cookies()
  const raw = jar.get(OAUTH_COOKIE)?.value
  jar.delete({ name: OAUTH_COOKIE, path: '/api/auth/oauth' })

  let saved: OAuthState | null = null
  try {
    saved = raw ? (JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as OAuthState) : null
  } catch {
    saved = null
  }
  const locale = saved?.locale ?? 'de'
  const fail = (reason: string) => {
    console.warn(`[oauth] ${provider} sign-in failed: ${reason}`)
    return NextResponse.redirect(absoluteUrl(`${href(locale, { key: 'login' })}?oauth=error`), 303)
  }

  if (!isProvider(provider) || !providerEnabled(provider)) return fail('provider_disabled')
  if (!saved || saved.provider !== provider) return fail('no_state')
  const state = params.get('state') ?? ''
  const a = Buffer.from(state)
  const b = Buffer.from(saved.state)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return fail('state_mismatch')
  if (params.get('error')) return fail(`provider_error:${params.get('error')}`)
  const code = params.get('code')
  if (!code) return fail('no_code')

  try {
    const profile = await exchangeCode(saved, code, params.get('user'))
    const user = await upsertOAuthUser(provider, profile, locale)
    if (user.isBlocked) return fail('blocked')
    // Kept (encrypted) only to revoke it when the account is deleted; never delays the sign-in.
    const appleRefreshToken = profile.appleRefreshToken
    if (provider === 'apple' && appleRefreshToken) {
      after(() => storeAppleRefreshToken(user._id, process.env.APPLE_CLIENT_ID!, appleRefreshToken).catch((e) => console.warn('[oauth] apple token not stored', e)))
    }
    await createSession(user._id)
    return NextResponse.redirect(absoluteUrl(saved.next ?? href(locale, { key: 'home' })), 303)
  } catch (error) {
    return fail(error instanceof OAuthError ? error.message : 'exchange_error')
  }
}

export async function GET(request: NextRequest, ctx: RouteContext<'/api/auth/oauth/[provider]/callback'>) {
  const { provider } = await ctx.params
  return handle(request, provider, request.nextUrl.searchParams)
}

export async function POST(request: NextRequest, ctx: RouteContext<'/api/auth/oauth/[provider]/callback'>) {
  const { provider } = await ctx.params
  // Apple posts a small urlencoded form (response_mode=form_post). A body that is too large
  // or not a form leaves the params empty, which handle() answers with ?oauth=error.
  let form = new URLSearchParams()
  try {
    form = new URLSearchParams(await readText(request, 64 * 1024))
  } catch {
    form = new URLSearchParams()
  }
  const params = new URLSearchParams()
  for (const key of ['state', 'code', 'error', 'user']) {
    const value = form.get(key)
    if (value !== null) params.set(key, value)
  }
  return handle(request, provider, params)
}
