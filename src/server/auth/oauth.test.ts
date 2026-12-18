import { generateKeyPairSync, createVerify } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
vi.mock('./users', () => ({ usersCol: vi.fn() }))
const { authorizationUrl, enabledProviders, exchangeCode, safeNext } = await import('./oauth')

const state = { provider: 'google' as const, state: 's1', nonce: 'n1', verifier: 'v'.repeat(43), locale: 'de' as const, next: null }
const jwt = (claims: Record<string, unknown>) => `e30.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.sig`

describe('oauth', () => {
  beforeEach(() => {
    vi.stubEnv('GOOGLE_CLIENT_ID', 'gid')
    vi.stubEnv('GOOGLE_CLIENT_SECRET', 'gsecret')
    vi.stubEnv('SITE_URL', 'https://4mytarot.com')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('enables only providers with credentials', () => {
    expect(enabledProviders()).toEqual(['google'])
  })

  it('accepts only same-site paths as the target', () => {
    expect(safeNext('/de/mein-bereich/')).toBe('/de/mein-bereich/')
    expect(safeNext('//evil.example')).toBeNull()
    expect(safeNext('https://evil.example')).toBeNull()
    expect(safeNext('/\\evil.example')).toBeNull()
    expect(safeNext(null)).toBeNull()
    expect(safeNext('/\t/evil.example')).toBeNull()
    expect(safeNext('/\n/evil.example')).toBeNull()
    // Encoded, the tab stays part of a path on this site.
    expect(safeNext('/%09/evil.example')).toBe('/%09/evil.example')
    expect(safeNext('/de/legung/?topic=love#x')).toBe('/de/legung/?topic=love#x')
  })

  it('builds the Google URL with state, nonce and PKCE', () => {
    const url = new URL(authorizationUrl(state))
    expect(url.origin).toBe('https://accounts.google.com')
    expect(url.searchParams.get('state')).toBe('s1')
    expect(url.searchParams.get('nonce')).toBe('n1')
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
    expect(url.searchParams.get('code_challenge')).not.toBe(state.verifier)
  })

  it('returns the identity from a valid ID token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ id_token: jwt({ iss: 'https://accounts.google.com', aud: 'gid', exp: Date.now() / 1000 + 60, nonce: 'n1', sub: '123', email: 'A@B.CH', email_verified: true, name: 'Lena' }) }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const profile = await exchangeCode(state, 'code')
    expect(profile).toEqual({ subject: '123', email: 'a@b.ch', emailVerified: true, name: 'Lena' })
    const body = fetchMock.mock.calls[0][1].body as URLSearchParams
    expect(body.get('code_verifier')).toBe(state.verifier)
  })

  it.each([
    ['wrong audience', { aud: 'other' }],
    ['wrong nonce', { nonce: 'x' }],
    ['expired token', { exp: Date.now() / 1000 - 1 }],
    ['wrong issuer', { iss: 'https://evil.example' }],
  ])('rejects a %s', async (_, override) => {
    const claims = { iss: 'https://accounts.google.com', aud: 'gid', exp: Date.now() / 1000 + 60, nonce: 'n1', sub: '1', ...override }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ id_token: jwt(claims) })))
    await expect(exchangeCode(state, 'code')).rejects.toThrow()
  })

  it('signs the Apple client secret with ES256', async () => {
    const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
    vi.stubEnv('APPLE_CLIENT_ID', 'com.4mytarot.web')
    vi.stubEnv('APPLE_TEAM_ID', 'TEAM')
    vi.stubEnv('APPLE_KEY_ID', 'KEY')
    vi.stubEnv('APPLE_PRIVATE_KEY', privateKey.export({ type: 'pkcs8', format: 'pem' }).toString())
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ id_token: jwt({ iss: 'https://appleid.apple.com', aud: 'com.4mytarot.web', exp: Date.now() / 1000 + 60, nonce: 'n1', sub: 'apple-1', email: 'x@privaterelay.appleid.com', email_verified: 'true' }), refresh_token: 'apple-refresh' }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const profile = await exchangeCode({ ...state, provider: 'apple' }, 'code', JSON.stringify({ name: { firstName: 'Lena', lastName: 'H' } }))
    expect(profile.name).toBe('Lena H')
    expect(profile.emailVerified).toBe(true)
    // Kept to revoke it when the account is deleted (appleTokens.ts).
    expect(profile.appleRefreshToken).toBe('apple-refresh')
    const secret = (fetchMock.mock.calls[0][1].body as URLSearchParams).get('client_secret')!
    const [h, p, sig] = secret.split('.')
    const ok = createVerify('sha256').update(`${h}.${p}`).verify({ key: publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url'))
    expect(ok).toBe(true)
    expect(JSON.parse(Buffer.from(p, 'base64url').toString()).sub).toBe('com.4mytarot.web')
  })
})
