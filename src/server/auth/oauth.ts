import 'server-only'
import { createHash, createPrivateKey, randomBytes, sign } from 'node:crypto'
import { ObjectId } from 'mongodb'
import { DEFAULT_EMAIL_OPT_INS, type User } from '@/db/schemas/users'
import type { Locale } from '@/routes/locales'
import { absoluteUrl } from '@/seo/site'
import { destroyAllSessions } from './session'
import { usersCol } from './users'

/**
 * Sign in with Google / Apple (OpenID Connect, authorization-code flow). v1 referenced both
 * in tracking but never built them. A provider is enabled only when its credentials are set:
 *
 *   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
 *   APPLE_CLIENT_ID (Services ID), APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY (.p8, PEM)
 *
 * Redirect URI to register with each provider: `${SITE_URL}/api/auth/oauth/<provider>/callback`.
 * Security: random `state` (CSRF) and PKCE (Google) / `nonce` (both) are kept in a short-lived
 * httpOnly cookie and checked on the callback. The ID token comes straight from the provider's
 * token endpoint over TLS (server to server), so its claims are trusted without a JWKS check
 * (OIDC Core 3.1.3.7); `aud`, `iss`, `exp` and `nonce` are still verified.
 */

export const PROVIDERS = ['google', 'apple'] as const
export type Provider = (typeof PROVIDERS)[number]

export const isProvider = (value: string): value is Provider => (PROVIDERS as readonly string[]).includes(value)

export function providerEnabled(provider: Provider): boolean {
  const env = process.env
  if (provider === 'google') return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)
  return Boolean(env.APPLE_CLIENT_ID && env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_PRIVATE_KEY)
}

export function enabledProviders(): Provider[] {
  return PROVIDERS.filter(providerEnabled)
}

export const OAUTH_COOKIE = '4m_oauth'
export const OAUTH_COOKIE_MAX_AGE = 600

/** What the start route stores in the cookie and the callback checks. */
export interface OAuthState {
  provider: Provider
  state: string
  nonce: string
  verifier: string
  locale: Locale
  next: string | null
}

const b64url = (buf: Buffer) => buf.toString('base64url')
export const randomToken = () => b64url(randomBytes(32))

export function redirectUri(provider: Provider): string {
  return absoluteUrl(`/api/auth/oauth/${provider}/callback`)
}

/** The provider's authorization URL for a fresh state. */
export function authorizationUrl(s: OAuthState): string {
  if (s.provider === 'google') {
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
    url.search = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      redirect_uri: redirectUri('google'),
      response_type: 'code',
      scope: 'openid email profile',
      state: s.state,
      nonce: s.nonce,
      code_challenge: b64url(createHash('sha256').update(s.verifier).digest()),
      code_challenge_method: 'S256',
      prompt: 'select_account',
    }).toString()
    return url.toString()
  }
  const url = new URL('https://appleid.apple.com/auth/authorize')
  url.search = new URLSearchParams({
    client_id: process.env.APPLE_CLIENT_ID!,
    redirect_uri: redirectUri('apple'),
    response_type: 'code',
    // Apple sends name/email only with form_post.
    response_mode: 'form_post',
    scope: 'name email',
    state: s.state,
    nonce: s.nonce,
  }).toString()
  return url.toString()
}

/** Apple's client secret: an ES256 JWT signed with the team's private key (valid 5 minutes). */
function appleClientSecret(): string {
  const now = Math.floor(Date.now() / 1000)
  const header = { alg: 'ES256', kid: process.env.APPLE_KEY_ID! }
  const payload = { iss: process.env.APPLE_TEAM_ID!, iat: now, exp: now + 300, aud: 'https://appleid.apple.com', sub: process.env.APPLE_CLIENT_ID! }
  const input = `${b64url(Buffer.from(JSON.stringify(header)))}.${b64url(Buffer.from(JSON.stringify(payload)))}`
  const key = createPrivateKey(process.env.APPLE_PRIVATE_KEY!.replace(/\\n/g, '\n'))
  const signature = sign('sha256', Buffer.from(input), { key, dsaEncoding: 'ieee-p1363' })
  return `${input}.${b64url(signature)}`
}

export interface OAuthProfile {
  subject: string
  email: string | null
  emailVerified: boolean
  name: string | null
}

export class OAuthError extends Error {}

function decodeJwtPayload(jwt: string): Record<string, unknown> {
  const part = jwt.split('.')[1]
  if (!part) throw new OAuthError('bad_id_token')
  return JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as Record<string, unknown>
}

/** Exchanges the code at the token endpoint and returns the verified identity. */
export async function exchangeCode(s: OAuthState, code: string, appleUser?: string | null): Promise<OAuthProfile> {
  const google = s.provider === 'google'
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri(s.provider),
    client_id: google ? process.env.GOOGLE_CLIENT_ID! : process.env.APPLE_CLIENT_ID!,
    client_secret: google ? process.env.GOOGLE_CLIENT_SECRET! : appleClientSecret(),
    ...(google ? { code_verifier: s.verifier } : {}),
  })
  const res = await fetch(google ? 'https://oauth2.googleapis.com/token' : 'https://appleid.apple.com/auth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body,
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new OAuthError('token_exchange_failed')
  const tokens = (await res.json()) as { id_token?: string }
  if (!tokens.id_token) throw new OAuthError('no_id_token')
  const claims = decodeJwtPayload(tokens.id_token)

  const issuers = google ? ['https://accounts.google.com', 'accounts.google.com'] : ['https://appleid.apple.com']
  const audience = google ? process.env.GOOGLE_CLIENT_ID : process.env.APPLE_CLIENT_ID
  const aud = claims.aud
  if (!issuers.includes(String(claims.iss))) throw new OAuthError('bad_issuer')
  if (!(aud === audience || (Array.isArray(aud) && aud.includes(audience)))) throw new OAuthError('bad_audience')
  if (typeof claims.exp !== 'number' || claims.exp * 1000 < Date.now()) throw new OAuthError('expired')
  if (claims.nonce !== s.nonce) throw new OAuthError('bad_nonce')
  if (typeof claims.sub !== 'string' || !claims.sub) throw new OAuthError('no_subject')

  let name: string | null = typeof claims.name === 'string' ? claims.name : null
  if (!google && appleUser) {
    // Apple posts the name once, on the first authorization, as JSON in the `user` field.
    try {
      const u = JSON.parse(appleUser) as { name?: { firstName?: string; lastName?: string } }
      name = [u.name?.firstName, u.name?.lastName].filter(Boolean).join(' ') || null
    } catch {
      name = null
    }
  }
  return {
    subject: claims.sub,
    email: typeof claims.email === 'string' ? claims.email.toLowerCase() : null,
    emailVerified: claims.email_verified === true || claims.email_verified === 'true',
    name: name ? name.slice(0, 80) : null,
  }
}

/**
 * Finds the account for this identity: by provider subject, else by verified e-mail (the
 * provider account is linked to it), else a new account (e-mail verified, no password).
 */
export async function upsertOAuthUser(provider: Provider, profile: OAuthProfile, locale: Locale): Promise<User> {
  return (await findOrCreateOAuthUser(provider, profile, locale)).user
}

/** upsertOAuthUser, also telling whether the account was created now (the apps show onboarding). */
export async function findOrCreateOAuthUser(provider: Provider, profile: OAuthProfile, locale: Locale): Promise<{ user: User; created: boolean }> {
  const col = await usersCol()
  const field = `oauth.${provider}` as const
  const now = new Date()

  const linked = await col.findOne({ [field]: profile.subject })
  if (linked) return { user: linked, created: false }

  if (!profile.email || !profile.emailVerified) throw new OAuthError('email_unverified')

  const byEmail = await col.findOne({ email: profile.email })
  if (byEmail) {
    const update: Partial<User> & Record<string, unknown> = { [field]: profile.subject, updatedAt: now }
    if (!byEmail.emailVerified) {
      // Nobody ever proved they own this address: a password set by whoever registered it
      // (possibly someone else) must not survive the real owner signing in with the provider.
      update.emailVerified = now
      update.passwordHash = null
      update.passwordAlgo = null
    }
    if (!byEmail.displayName && profile.name) update.displayName = profile.name
    await col.updateOne({ _id: byEmail._id }, { $set: update })
    if (!byEmail.emailVerified) await destroyAllSessions(byEmail._id)
    return { user: { ...byEmail, ...update } as User, created: false }
  }

  const user: User = {
    _id: new ObjectId(),
    email: profile.email,
    emailVerified: now,
    passwordHash: null,
    passwordAlgo: null,
    oauth: { google: provider === 'google' ? profile.subject : null, apple: provider === 'apple' ? profile.subject : null },
    roles: ['user'],
    isBlocked: false,
    displayName: profile.name,
    preferredLanguage: locale,
    ageVerified: false,
    birth: { date: null, time: null, place: null },
    signOverrides: { sun: null, moon: null, rising: null },
    emailOptIns: { ...DEFAULT_EMAIL_OPT_INS },
    weeklyImpulseTheme: null,
    stripeCustomerId: null,
    createdAt: now,
    updatedAt: now,
  }
  await col.insertOne(user)
  return { user, created: true }
}

/** Only same-site paths are allowed as the post-login target (shared with the login form). */
export { safeNext } from '@/routes/safeNext'
