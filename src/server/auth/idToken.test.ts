import { createHash, generateKeyPairSync, sign, type KeyObject } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const { createJwksCache, nativeAudiences, profileFromClaims, verifyIdToken, JWKS_URLS } = await import('./idToken')

const NOW = Date.UTC(2026, 11, 17, 12, 0, 0)
const nowS = NOW / 1000

function keyPair(kid: string) {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  return { kid, privateKey, jwk: { ...publicKey.export({ format: 'jwk' }), kid, alg: 'RS256', use: 'sig' } }
}

const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')

function jwt(claims: Record<string, unknown>, key: { kid: string; privateKey: KeyObject }, header: Record<string, unknown> = {}) {
  const input = `${b64({ alg: 'RS256', kid: key.kid, typ: 'JWT', ...header })}.${b64(claims)}`
  return `${input}.${sign('RSA-SHA256', Buffer.from(input), key.privateKey).toString('base64url')}`
}

const google = keyPair('g1')
const apple = keyPair('a1')
const stranger = keyPair('g1') // same kid, other key: a forged token

function cacheWith(keys: Record<string, unknown[]>) {
  const fetcher = vi.fn(async (url: string) => ({ keys: (keys[url] ?? []) as never[] }))
  return { cache: createJwksCache(fetcher, () => NOW), fetcher }
}

const googleClaims = (over: Record<string, unknown> = {}) => ({
  iss: 'https://accounts.google.com',
  aud: 'ios-client',
  sub: 'google-sub-1',
  email: 'Lena@Example.com',
  email_verified: true,
  name: 'Lena Muster',
  iat: nowS - 10,
  exp: nowS + 3600,
  ...over,
})

describe('native ID token verification', () => {
  const { cache, fetcher } = cacheWith({ [JWKS_URLS.google]: [google.jwk], [JWKS_URLS.apple]: [apple.jwk] })
  const opts = { audiences: ['ios-client', 'android-client'], now: NOW, cache }

  it('accepts a good Google token and caches the keys', async () => {
    const claims = await verifyIdToken('google', jwt(googleClaims(), google), opts)
    expect(claims.sub).toBe('google-sub-1')
    await verifyIdToken('google', jwt(googleClaims({ aud: 'android-client' }), google), opts)
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(profileFromClaims(claims)).toEqual({ subject: 'google-sub-1', email: 'lena@example.com', emailVerified: true, name: 'Lena Muster' })
  })

  it('refuses a wrong audience, a wrong issuer and an expired token', async () => {
    await expect(verifyIdToken('google', jwt(googleClaims({ aud: 'someone-else' }), google), opts)).rejects.toThrow('bad_audience')
    await expect(verifyIdToken('google', jwt(googleClaims({ iss: 'https://evil.example' }), google), opts)).rejects.toThrow('bad_issuer')
    await expect(verifyIdToken('google', jwt(googleClaims({ exp: nowS - 120 }), google), opts)).rejects.toThrow('expired')
    // Within the clock-skew allowance it still passes.
    await verifyIdToken('google', jwt(googleClaims({ exp: nowS - 30 }), google), opts)
  })

  it('refuses a bad signature, a tampered payload and other algorithms', async () => {
    await expect(verifyIdToken('google', jwt(googleClaims(), stranger), opts)).rejects.toThrow('bad_signature')
    const [h, , s] = jwt(googleClaims(), google).split('.')
    await expect(verifyIdToken('google', `${h}.${b64(googleClaims({ sub: 'admin' }))}.${s}`, opts)).rejects.toThrow('bad_signature')
    await expect(verifyIdToken('google', jwt(googleClaims(), google, { alg: 'none' }), opts)).rejects.toThrow('bad_algorithm')
    await expect(verifyIdToken('google', jwt(googleClaims(), google, { alg: 'HS256' }), opts)).rejects.toThrow('bad_algorithm')
    await expect(verifyIdToken('google', 'not-a-jwt', opts)).rejects.toThrow('malformed_token')
    // A Google key does not sign Apple tokens.
    await expect(verifyIdToken('apple', jwt(googleClaims({ iss: 'https://appleid.apple.com' }), google), opts)).rejects.toThrow('unknown_key')
  })

  it('checks the nonce: Google as sent, Apple as the SHA-256 of the raw nonce', async () => {
    await verifyIdToken('google', jwt(googleClaims({ nonce: 'n-123' }), google), { ...opts, nonce: 'n-123' })
    await expect(verifyIdToken('google', jwt(googleClaims({ nonce: 'n-123' }), google), { ...opts, nonce: 'other' })).rejects.toThrow('bad_nonce')
    await expect(verifyIdToken('google', jwt(googleClaims(), google), { ...opts, nonce: 'n-123' })).rejects.toThrow('bad_nonce')

    const raw = 'raw-nonce-from-the-app'
    const hashed = createHash('sha256').update(raw).digest('hex')
    const appleToken = jwt({ iss: 'https://appleid.apple.com', aud: 'com.fourmytarot.app', sub: '001.apple', email: 'x@privaterelay.appleid.com', email_verified: 'true', nonce: hashed, iat: nowS, exp: nowS + 600 }, apple)
    const appleOpts = { ...opts, audiences: ['com.fourmytarot.app'] }
    const claims = await verifyIdToken('apple', appleToken, { ...appleOpts, nonce: raw })
    // Sending the hash itself (read from the token) does not pass.
    await expect(verifyIdToken('apple', appleToken, { ...appleOpts, nonce: hashed })).rejects.toThrow('bad_nonce')
    expect(profileFromClaims(claims, { given: 'Ana', family: 'Ruiz' })).toEqual({ subject: '001.apple', email: 'x@privaterelay.appleid.com', emailVerified: true, name: 'Ana Ruiz' })
  })

  it('refetches the keys once for an unknown kid (rotation), not on every request', async () => {
    let now = NOW
    const rotated = keyPair('g2')
    let served = [google.jwk]
    const fetcher = vi.fn(async () => ({ keys: served as never[] }))
    const rotating = createJwksCache(fetcher, () => now)
    await verifyIdToken('google', jwt(googleClaims(), google), { ...opts, cache: rotating })
    served = [google.jwk, rotated.jwk]
    // Within a minute of the last fetch an unknown kid is refused without fetching again.
    await expect(verifyIdToken('google', jwt(googleClaims(), rotated), { ...opts, cache: rotating })).rejects.toThrow('unknown_key')
    expect(fetcher).toHaveBeenCalledTimes(1)
    now += 61_000
    await verifyIdToken('google', jwt(googleClaims(), rotated), { ...opts, now, cache: rotating })
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('needs configured audiences', async () => {
    await expect(verifyIdToken('google', jwt(googleClaims(), google), { ...opts, audiences: [] })).rejects.toThrow('provider_disabled')
    expect(nativeAudiences('google', { GOOGLE_IOS_CLIENT_ID: 'i', GOOGLE_CLIENT_ID: ' w ' })).toEqual(['i', 'w'])
    expect(nativeAudiences('apple', { APPLE_BUNDLE_ID: 'com.x', APPLE_CLIENT_ID: '' })).toEqual(['com.x'])
  })
})
