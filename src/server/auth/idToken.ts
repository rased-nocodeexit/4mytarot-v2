import 'server-only'
import { createHash, createPublicKey, verify, type JsonWebKey } from 'node:crypto'
import type { OAuthProfile, Provider } from './oauth'

/**
 * Native sign-in with Google / Apple (the apps' SDKs hand over an ID token directly, there is
 * no authorization code). Unlike the web flow (oauth.ts), where the token arrives from the
 * provider's token endpoint over TLS, this token comes from the client, so its RS256 signature
 * is checked against the provider's published keys (JWKS), then iss, aud, exp and nonce.
 * Plain node:crypto, no JOSE dependency.
 *
 * Audiences come from the environment (the tokens are minted for the app's client ids):
 *   Google: GOOGLE_IOS_CLIENT_ID, GOOGLE_ANDROID_CLIENT_ID, GOOGLE_CLIENT_ID (web)
 *   Apple:  APPLE_BUNDLE_ID (native), APPLE_CLIENT_ID (Services ID, web)
 *
 * Nonce: Google — the claim must equal the nonce the app sends. Apple — the app passes
 * SHA-256(rawNonce) as hex to Apple and sends us rawNonce; the claim must equal its hash
 * (so a token read by someone else does not reveal the value to send).
 */

export const JWKS_URLS: Record<Provider, string> = {
  google: 'https://www.googleapis.com/oauth2/v3/certs',
  apple: 'https://appleid.apple.com/auth/keys',
}

const ISSUERS: Record<Provider, readonly string[]> = {
  google: ['https://accounts.google.com', 'accounts.google.com'],
  apple: ['https://appleid.apple.com'],
}

/** Clock skew tolerated on exp / iat (phones and servers drift). */
const SKEW_S = 60

export class IdTokenError extends Error {}

export type Jwk = JsonWebKey & { kid?: string; kty?: string; alg?: string; use?: string }
export type JwksFetcher = (url: string) => Promise<{ keys: Jwk[] }>

export function nativeAudiences(provider: Provider, env: Record<string, string | undefined> = process.env): string[] {
  const ids = provider === 'google' ? [env.GOOGLE_IOS_CLIENT_ID, env.GOOGLE_ANDROID_CLIENT_ID, env.GOOGLE_CLIENT_ID] : [env.APPLE_BUNDLE_ID, env.APPLE_CLIENT_ID]
  return ids.map((id) => id?.trim()).filter((id): id is string => Boolean(id))
}

const fetchJwks: JwksFetcher = async (url) => {
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10_000) })
  if (!res.ok) throw new IdTokenError('jwks_unavailable')
  const body = (await res.json()) as { keys?: Jwk[] }
  if (!Array.isArray(body.keys)) throw new IdTokenError('jwks_unavailable')
  return { keys: body.keys }
}

/**
 * Keys per JWKS URL, kept 6 hours. A token signed with a key we do not know yet (the providers
 * rotate) refetches once, but at most once a minute per URL, so forged kids cannot make us
 * hammer the provider.
 */
export function createJwksCache(fetcher: JwksFetcher = fetchJwks, now: () => number = Date.now) {
  const TTL_MS = 6 * 3600_000
  const MIN_REFETCH_MS = 60_000
  const entries = new Map<string, { keys: Jwk[]; fetchedAt: number }>()
  const load = async (url: string) => {
    const { keys } = await fetcher(url)
    const entry = { keys, fetchedAt: now() }
    entries.set(url, entry)
    return entry
  }
  return {
    async key(url: string, kid: string): Promise<Jwk> {
      let entry = entries.get(url)
      if (!entry || now() - entry.fetchedAt > TTL_MS) entry = await load(url)
      let found = entry.keys.find((k) => k.kid === kid)
      if (!found && now() - entry.fetchedAt > MIN_REFETCH_MS) {
        entry = await load(url)
        found = entry.keys.find((k) => k.kid === kid)
      }
      if (!found) throw new IdTokenError('unknown_key')
      return found
    },
  }
}

const defaultCache = createJwksCache()

function decodePart<T>(part: string | undefined): T {
  if (!part) throw new IdTokenError('malformed_token')
  try {
    return JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as T
  } catch {
    throw new IdTokenError('malformed_token')
  }
}

export interface VerifyOptions {
  audiences: readonly string[]
  /** Google: the nonce itself; Apple: the raw nonce whose SHA-256 hex is in the token. */
  nonce?: string | null
  /** Milliseconds; tests pin the clock. */
  now?: number
  cache?: ReturnType<typeof createJwksCache>
}

/** Verifies the token and returns its claims; throws IdTokenError with a short reason. */
export async function verifyIdToken(provider: Provider, token: string, opts: VerifyOptions): Promise<Record<string, unknown>> {
  if (opts.audiences.length === 0) throw new IdTokenError('provider_disabled')
  const parts = token.split('.')
  if (parts.length !== 3) throw new IdTokenError('malformed_token')
  const header = decodePart<{ alg?: string; kid?: string }>(parts[0])
  // Only RS256: never "none", never an HMAC algorithm keyed with a public key.
  if (header.alg !== 'RS256' || typeof header.kid !== 'string') throw new IdTokenError('bad_algorithm')

  const jwk = await (opts.cache ?? defaultCache).key(JWKS_URLS[provider], header.kid)
  let valid = false
  try {
    const key = createPublicKey({ key: jwk, format: 'jwk' })
    valid = verify('RSA-SHA256', Buffer.from(`${parts[0]}.${parts[1]}`), key, Buffer.from(parts[2], 'base64url'))
  } catch {
    valid = false
  }
  if (!valid) throw new IdTokenError('bad_signature')

  const claims = decodePart<Record<string, unknown>>(parts[1])
  const nowS = (opts.now ?? Date.now()) / 1000
  if (!ISSUERS[provider].includes(String(claims.iss))) throw new IdTokenError('bad_issuer')
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
  if (!aud.some((a) => typeof a === 'string' && opts.audiences.includes(a))) throw new IdTokenError('bad_audience')
  if (typeof claims.exp !== 'number' || claims.exp + SKEW_S < nowS) throw new IdTokenError('expired')
  if (typeof claims.iat === 'number' && claims.iat - SKEW_S > nowS) throw new IdTokenError('issued_in_future')
  if (typeof claims.sub !== 'string' || !claims.sub) throw new IdTokenError('no_subject')
  if (opts.nonce) {
    const expected = provider === 'apple' ? createHash('sha256').update(opts.nonce).digest('hex') : opts.nonce
    if (claims.nonce !== expected) throw new IdTokenError('bad_nonce')
  }
  return claims
}

/** The identity of a verified token, named like the web flow's (oauth.ts upsert logic). */
export function profileFromClaims(claims: Record<string, unknown>, fullName?: { given?: string | null; family?: string | null } | null): OAuthProfile {
  // Apple puts the name only into the SDK response of the very first sign-in, never into the token.
  const fromApp = [fullName?.given, fullName?.family].map((s) => s?.trim()).filter(Boolean).join(' ')
  const name = fromApp || (typeof claims.name === 'string' ? claims.name.trim() : '')
  return {
    subject: String(claims.sub),
    email: typeof claims.email === 'string' ? claims.email.toLowerCase() : null,
    emailVerified: claims.email_verified === true || claims.email_verified === 'true',
    name: name ? name.slice(0, 80) : null,
  }
}
