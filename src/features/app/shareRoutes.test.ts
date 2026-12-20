/**
 * The share endpoints with the app's bearer token (POST/DELETE /api/share, GET
 * /api/app/v1/share/{kind}/{id}), the app's password reset (POST /api/app/v1/auth/reset) and the
 * link resolver for shared analyses. Database and session lookups are mocked; the CSRF rules
 * (src/server/http.ts) and the bearer parsing are the real ones.
 */
import { ObjectId } from 'mongodb'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
// Route handlers run outside a request scope here.
vi.mock('next/server', async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }))

const USER = { _id: new ObjectId('6a50fc635eedc0ffee9ef713'), email: 'lena@example.com', isBlocked: false }
const ID = '0123456789abcdef01234567'
const TOKEN = 'A'.repeat(43)

const requireUser = vi.fn(async () => USER)
vi.mock('@/server/auth/guards', async (importOriginal) => ({ ...(await importOriginal<object>()), requireUser: () => requireUser() }))

const share = {
  shareCompatibility: vi.fn(async (): Promise<string | null> => ID),
  shareAstroChart: vi.fn(async (): Promise<string | null> => ID),
  unshareCompatibility: vi.fn(async () => true),
  unshareAstroChart: vi.fn(async () => true),
  findSharedAstroChart: vi.fn(async (): Promise<unknown> => null),
  findSharedCompatibility: vi.fn(async (): Promise<unknown> => null),
}
vi.mock('@/features/share/server', () => share)

const rateLimit = vi.fn(async () => true)
vi.mock('@/server/rateLimit', () => ({ clientIpHash: async () => 'iphash', rateLimit: (...args: unknown[]) => rateLimit(...(args as [])) }))

const resetPasswordWithToken = vi.fn(async (): Promise<unknown> => USER)
vi.mock('@/server/auth/passwordReset', () => ({ resetPasswordWithToken: (...args: unknown[]) => resetPasswordWithToken(...(args as [])) }))

const appSignedIn = vi.fn(async (user: { _id: ObjectId }) => Response.json({ token: 'app-session', user: { id: String(user._id) } }))
vi.mock('@/server/auth/appAuth', () => ({
  appSignedIn: (user: { _id: ObjectId }) => appSignedIn(user),
  appError: (status: number, error: string) => Response.json({ error }, { status }),
}))

vi.mock('@/server/slugIndex', () => ({ checkSlug: async () => ({ kind: 'ok' }), storedRedirect: async () => null }))
vi.mock('@/features/app/linkIndex', () => ({ lexiconLinkContext: async () => ({}) }))

const shareRoute = await import('@/app/api/share/route')
const shareRead = await import('@/app/api/app/v1/share/[kind]/[shareId]/route')
const appReset = await import('@/app/api/app/v1/auth/reset/route')
const { resolveAppLink } = await import('./linkResolve')

const COMPAT_BODY = { kind: 'compatibility', id: '6b1eaa9b5eedc0ffee101294', lang: 'de' }

function post(path: string, body: unknown, headers: Record<string, string> = {}, method = 'POST') {
  return new Request(`https://4mytarot.com${path}`, { method, headers: { 'content-type': 'application/json', host: '4mytarot.com', ...headers }, body: JSON.stringify(body) })
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('POST /api/share from the app', () => {
  it('accepts the bearer token without an Origin (native apps send none)', async () => {
    const res = await shareRoute.POST(post('/api/share', COMPAT_BODY, { authorization: `Bearer ${TOKEN}` }))
    expect(res.status).toBe(200)
    expect((await res.json()).url).toMatch(new RegExp(`/de/kompatibilitaet-analyse/${ID}/$`))
    expect(share.shareCompatibility).toHaveBeenCalledWith(USER._id, COMPAT_BODY.id)
  })

  it('makes the astro chart link in the language of the analysis', async () => {
    const body = { kind: 'astroChart', sunSign: 'aries', moonSign: 'pisces', risingSign: null, lang: 'fr' }
    const res = await shareRoute.POST(post('/api/share', body, { authorization: `Bearer ${TOKEN}` }))
    expect((await res.json()).url).toMatch(new RegExp(`/fr/profil-astrologique/${ID}/$`))
    expect(share.shareAstroChart).toHaveBeenCalledWith(USER._id, { sunSign: 'aries', moonSign: 'pisces', risingSign: null, lang: 'fr' })
  })

  it('still refuses cookie requests without Origin and foreign origins, bearer or not', async () => {
    const cookieOnly = await shareRoute.POST(post('/api/share', COMPAT_BODY, { cookie: `4m_session=${TOKEN}` }))
    expect(cookieOnly.status).toBe(403)
    expect(await cookieOnly.json()).toEqual({ error: 'origin_required' })
    const foreign = await shareRoute.POST(post('/api/share', COMPAT_BODY, { authorization: `Bearer ${TOKEN}`, origin: 'https://evil.example' }))
    expect(foreign.status).toBe(403)
    expect(requireUser).not.toHaveBeenCalled()
  })

  it('keeps working for the website (same-origin cookie request)', async () => {
    const res = await shareRoute.POST(post('/api/share', COMPAT_BODY, { cookie: `4m_session=${TOKEN}`, origin: 'https://4mytarot.com' }))
    expect(res.status).toBe(200)
  })

  it('answers 404 for an analysis that is not the user’s and withdraws links with DELETE', async () => {
    share.shareCompatibility.mockResolvedValueOnce(null)
    expect((await shareRoute.POST(post('/api/share', COMPAT_BODY, { authorization: `Bearer ${TOKEN}` }))).status).toBe(404)
    const del = await shareRoute.DELETE(post('/api/share', COMPAT_BODY, { authorization: `Bearer ${TOKEN}` }, 'DELETE'))
    expect(await del.json()).toEqual({ ok: true })
    expect(share.unshareCompatibility).toHaveBeenCalledWith(USER._id, COMPAT_BODY.id)
  })

  it('needs a valid session', async () => {
    const { HttpError } = await import('@/server/auth/guards')
    requireUser.mockRejectedValueOnce(new HttpError(401, 'unauthorized'))
    expect((await shareRoute.POST(post('/api/share', COMPAT_BODY, { authorization: `Bearer ${TOKEN}` }))).status).toBe(401)
  })
})

describe('GET /api/app/v1/share/{kind}/{shareId}', () => {
  const get = (kind: string, shareId: string, lang = 'en') =>
    shareRead.GET(new Request(`https://4mytarot.com/api/app/v1/share/${kind}/${shareId}?lang=${lang}`), { params: Promise.resolve({ kind, shareId }) })

  it('answers 404 for unknown kinds, malformed ids and withdrawn links, never cached', async () => {
    expect((await get('reading', ID)).status).toBe(404)
    expect((await get('astro', 'FVOWA1DAluhc6Ui2')).status).toBe(404)
    expect(share.findSharedAstroChart).not.toHaveBeenCalled()
    const gone = await get('astro', ID)
    expect(gone.status).toBe(404)
    expect(await gone.json()).toEqual({ error: 'not_found' })
    expect(gone.headers.get('cache-control')).toContain('no-store')
  })

  it('returns the shared analyses', async () => {
    share.findSharedAstroChart.mockResolvedValueOnce({
      sunSign: 'leo',
      moonSign: 'aries',
      risingSign: 'virgo',
      lang: 'de',
      createdAt: new Date('2026-12-01T00:00:00Z'),
      analysis: { personalityAnalysis: 'Text', strengths: [], weaknesses: [], relationshipInsights: '', careerGuidance: '', cached: true },
    })
    const astro = await get('astro', ID, 'it')
    expect(astro.status).toBe(200)
    expect(await astro.json()).toMatchObject({ kind: 'astroChart', textLang: 'de', sun: { sign: 'leo', name: 'Leone' }, rising: { sign: 'virgo' } })

    const p = { name: null, birthDate: '1990-01-01', birthTime: null, sunSign: 'aries', moonSign: null, chineseSign: 'horse' }
    share.findSharedCompatibility.mockResolvedValueOnce({
      person1: p,
      person2: { ...p, sunSign: 'leo' },
      scores: { western: 90, moon: null, chinese: 70, combined: 80 },
      dynamics: { western: 'harmonious', moon: null, chinese: null },
      createdAt: new Date('2026-12-01T00:00:00Z'),
    })
    const compat = await get('compatibility', ID, 'en')
    const body = await compat.json()
    expect(body).toMatchObject({ kind: 'compatibility', combined: 80, url: `https://4mytarot.com/en/compatibility-analysis/${ID}/` })
    // The website's own texts for the stored dynamics.
    expect(body.systems[0]).toMatchObject({ key: 'western', title: expect.any(String), label: expect.any(String) })
    expect(body.systems[0].label.length).toBeGreaterThan(0)
    expect(JSON.stringify(body)).not.toContain('1990-01-01')
  })
})

describe('POST /api/app/v1/auth/reset', () => {
  const reset = (body: unknown, headers: Record<string, string> = {}) => appReset.POST(post('/api/app/v1/auth/reset', body, headers))

  it('sets the password with the mail token and signs the app in', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await reset({ token: TOKEN, password: 'ein-neues-Passwort' })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ token: 'app-session', user: { id: String(USER._id) } })
    expect(resetPasswordWithToken).toHaveBeenCalledWith(TOKEN, 'ein-neues-Passwort')
    expect(appSignedIn).toHaveBeenCalledWith(USER)
    expect(log).not.toHaveBeenCalled()
    log.mockRestore()
  })

  it('refuses an unknown or used token, a short password and foreign origins', async () => {
    resetPasswordWithToken.mockResolvedValueOnce(null)
    const bad = await reset({ token: TOKEN, password: 'ein-neues-Passwort' })
    expect(bad.status).toBe(400)
    expect(await bad.json()).toEqual({ error: 'invalid_token' })
    expect((await reset({ token: TOKEN, password: 'kurz' })).status).toBe(400)
    expect((await reset({ password: 'ein-neues-Passwort' })).status).toBe(400)
    expect((await reset({ token: TOKEN, password: 'ein-neues-Passwort' }, { origin: 'https://evil.example' })).status).toBe(403)
    expect(appSignedIn).not.toHaveBeenCalled()
  })

  it('is rate limited per address and gives blocked accounts no session', async () => {
    rateLimit.mockResolvedValueOnce(false)
    const limited = await reset({ token: TOKEN, password: 'ein-neues-Passwort' })
    expect(limited.status).toBe(429)
    expect(await limited.json()).toEqual({ error: 'rate_limited' })
    expect(resetPasswordWithToken).not.toHaveBeenCalled()
    resetPasswordWithToken.mockResolvedValueOnce({ ...USER, isBlocked: true })
    expect((await reset({ token: TOKEN, password: 'ein-neues-Passwort' })).status).toBe(403)
    expect(appSignedIn).not.toHaveBeenCalled()
  })
})

describe('GET /api/app/v1/link for shared analyses and the reset page', () => {
  it('opens the shared analyses below the claimed folders in their viewers', async () => {
    expect((await resolveAppLink(`https://4mytarot.com/de/astro-profil/${ID}/`))?.app).toEqual({ screen: 'sharedAstro', shareId: ID })
    expect((await resolveAppLink(`https://4mytarot.com/en/compatibility-analysis/${ID}/`))?.app).toEqual({ screen: 'sharedCompatibility', shareId: ID })
    expect((await resolveAppLink(`https://4mytarot.com/tr/uyumluluk-analizi/${ID}`))?.app).toEqual({ screen: 'sharedCompatibility', shareId: ID })
  })

  it('gives malformed share ids and the reset page no screen (the app handles the token itself)', async () => {
    expect((await resolveAppLink('https://4mytarot.com/de/astro-profil/abc/'))?.app).toBeNull()
    expect((await resolveAppLink('https://4mytarot.com/de/passwort-zuruecksetzen/'))?.app).toBeNull()
  })
})
