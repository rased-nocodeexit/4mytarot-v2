import { createVerify, generateKeyPairSync, randomBytes } from 'node:crypto'
import { MongoClient, ObjectId, type Db } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
let db: Db
vi.mock('@/db/client', () => ({ getDb: async () => db }))
const { appleClientSecret, rememberAppleAuthorization, revokeAppleTokens, storeAppleRefreshToken } = await import('./appleTokens')
const { deleteRevenueCatCustomer } = await import('@/features/billing/revenuecatCustomer')

let server: MongoMemoryServer
let client: MongoClient

const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
const PEM = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  client = await new MongoClient(server.getUri()).connect()
  db = client.db('apple-tokens-test')
  // In the full suite the module mock above is not always the getDb appleTokens.ts ends up
  // with; point the shared connection at the same in-memory db as well (as webhook.test.ts does).
  process.env.MONGODB_URI = server.getUri()
  process.env.MONGODB_DB = 'apple-tokens-test'
}, 120_000)

afterAll(async () => {
  await client?.close()
  await server?.stop()
})

beforeEach(async () => {
  for (const c of await db.collections()) await c.deleteMany({})
  vi.stubEnv('APPLE_TEAM_ID', 'TEAM123456')
  vi.stubEnv('APPLE_KEY_ID', 'KEY1234567')
  // Stored with escaped newlines, as in a one-line env file.
  vi.stubEnv('APPLE_PRIVATE_KEY', PEM.replace(/\n/g, '\\n'))
  vi.stubEnv('SETTINGS_ENCRYPTION_KEY', randomBytes(32).toString('base64'))
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const formOf = (init: RequestInit | undefined) => new URLSearchParams(init?.body as URLSearchParams)

describe('Sign in with Apple tokens', () => {
  it('signs the client secret with the team key for the given client id', () => {
    const jwt = appleClientSecret('com.fourmytarot.app')
    const [h, p, s] = jwt.split('.')
    expect(JSON.parse(Buffer.from(h, 'base64url').toString())).toEqual({ alg: 'ES256', kid: 'KEY1234567' })
    const payload = JSON.parse(Buffer.from(p, 'base64url').toString())
    expect(payload).toMatchObject({ iss: 'TEAM123456', sub: 'com.fourmytarot.app', aud: 'https://appleid.apple.com' })
    expect(payload.exp - payload.iat).toBe(300)
    const ok = createVerify('sha256').update(`${h}.${p}`).verify({ key: publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url'))
    expect(ok).toBe(true)
  })

  it('exchanges the code, stores the refresh token encrypted, and revokes it on deletion', async () => {
    const userId = new ObjectId()
    const fetchMock = vi.fn<(url: string | URL | Request, init?: RequestInit) => Promise<Response>>(async (url) => {
      if (String(url).endsWith('/auth/token')) return Response.json({ access_token: 'a', refresh_token: 'r-secret', id_token: 'x' })
      return new Response(null, { status: 200 })
    })
    await rememberAppleAuthorization(userId, 'code-1', 'com.fourmytarot.app', fetchMock as typeof fetch)

    const tokenCall = formOf(fetchMock.mock.calls[0][1])
    expect(String(fetchMock.mock.calls[0][0])).toBe('https://appleid.apple.com/auth/token')
    expect(tokenCall.get('grant_type')).toBe('authorization_code')
    expect(tokenCall.get('code')).toBe('code-1')
    expect(tokenCall.get('client_id')).toBe('com.fourmytarot.app')
    expect(tokenCall.get('client_secret')?.split('.')).toHaveLength(3)

    const row = await db.collection('appleTokens').findOne({ userId })
    expect(row?.clientId).toBe('com.fourmytarot.app')
    expect(row?.refreshToken).not.toContain('r-secret')

    expect(await revokeAppleTokens(userId, fetchMock as typeof fetch)).toBe(1)
    const revokeCall = fetchMock.mock.calls[1]
    expect(String(revokeCall[0])).toBe('https://appleid.apple.com/auth/revoke')
    const form = formOf(revokeCall[1])
    expect(form.get('token')).toBe('r-secret')
    expect(form.get('token_type_hint')).toBe('refresh_token')
    expect(form.get('client_id')).toBe('com.fourmytarot.app')
    expect(await db.collection('appleTokens').countDocuments({ userId })).toBe(0)
  })

  it('keeps one row per client id and replaces it on the next sign-in', async () => {
    const userId = new ObjectId()
    await storeAppleRefreshToken(userId, 'com.fourmytarot.app', 'one')
    await storeAppleRefreshToken(userId, 'com.fourmytarot.app', 'two')
    await storeAppleRefreshToken(userId, 'com.fourmytarot.web', 'web')
    expect(await db.collection('appleTokens').countDocuments({ userId })).toBe(2)
    const fetchMock = vi.fn(async () => new Response(null, { status: 200 }))
    expect(await revokeAppleTokens(userId, fetchMock as typeof fetch)).toBe(2)
    const revoked = fetchMock.mock.calls.map((c) => formOf((c as unknown as [string, RequestInit])[1]).get('token')).sort()
    expect(revoked).toEqual(['two', 'web'])
  })

  it('never throws: a failing revocation is logged and the rows still go', async () => {
    const userId = new ObjectId()
    await storeAppleRefreshToken(userId, 'com.fourmytarot.app', 'tok')
    const fetchMock = vi.fn(async () => new Response('{"error":"invalid_client"}', { status: 400 }))
    await expect(revokeAppleTokens(userId, fetchMock as typeof fetch)).resolves.toBe(0)
    expect(await db.collection('appleTokens').countDocuments({ userId })).toBe(0)
    const offline = vi.fn(async () => {
      throw new TypeError('fetch failed')
    })
    await storeAppleRefreshToken(userId, 'com.fourmytarot.app', 'tok')
    await expect(revokeAppleTokens(userId, offline as typeof fetch)).resolves.toBe(0)
  })

  it('stores nothing without an encryption key, and a failed exchange is harmless', async () => {
    const userId = new ObjectId()
    vi.stubEnv('SETTINGS_ENCRYPTION_KEY', '')
    const fetchMock = vi.fn(async () => Response.json({ refresh_token: 'r' }))
    await rememberAppleAuthorization(userId, 'code', 'com.fourmytarot.app', fetchMock as typeof fetch)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(await db.collection('appleTokens').countDocuments()).toBe(0)

    vi.stubEnv('SETTINGS_ENCRYPTION_KEY', randomBytes(32).toString('base64'))
    const failing = vi.fn(async () => new Response('{"error":"invalid_grant"}', { status: 400 }))
    await expect(rememberAppleAuthorization(userId, 'code', 'com.fourmytarot.app', failing as typeof fetch)).resolves.toBeUndefined()
    expect(await db.collection('appleTokens').countDocuments()).toBe(0)
  })

  it('a user without Apple tokens makes no call', async () => {
    const fetchMock = vi.fn()
    expect(await revokeAppleTokens(new ObjectId(), fetchMock as unknown as typeof fetch)).toBe(0)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('RevenueCat customer deletion', () => {
  it('is skipped without a secret key', async () => {
    const fetchMock = vi.fn()
    expect(await deleteRevenueCatCustomer('abc', fetchMock as unknown as typeof fetch, undefined)).toBe('skipped')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('deletes the subscriber by app user id with the secret key', async () => {
    const fetchMock = vi.fn(async () => Response.json({ app_user_id: 'abc', deleted: true }))
    expect(await deleteRevenueCatCustomer('6761c0ffee0000000000abcd', fetchMock as unknown as typeof fetch, 'sk_test')).toBe('deleted')
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.revenuecat.com/v1/subscribers/6761c0ffee0000000000abcd')
    expect(init.method).toBe('DELETE')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer sk_test')
  })

  it('never throws on 404, server errors or network failures', async () => {
    expect(await deleteRevenueCatCustomer('a', (async () => new Response(null, { status: 404 })) as typeof fetch, 'sk')).toBe('not_found')
    expect(await deleteRevenueCatCustomer('a', (async () => new Response(null, { status: 500 })) as typeof fetch, 'sk')).toBe('failed')
    const offline = (async () => {
      throw new TypeError('fetch failed')
    }) as typeof fetch
    expect(await deleteRevenueCatCustomer('a', offline, 'sk')).toBe('failed')
  })

  it('reads REVENUECAT_SECRET_API_KEY by default', async () => {
    vi.stubEnv('REVENUECAT_SECRET_API_KEY', 'sk_env')
    const fetchMock = vi.fn(async () => Response.json({}))
    vi.stubGlobal('fetch', fetchMock)
    try {
      expect(await deleteRevenueCatCustomer('id1')).toBe('deleted')
      expect(((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].headers as Record<string, string>).Authorization).toBe('Bearer sk_env')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
