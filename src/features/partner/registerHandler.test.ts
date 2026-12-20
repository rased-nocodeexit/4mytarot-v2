import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const registerPartner = vi.fn(async () => ({ id: 'p1' }))
vi.mock('@/features/affiliate/server', () => {
  class PartnerError extends Error {
    constructor(
      public code: string,
      public status = 400,
    ) {
      super(code)
    }
  }
  return { PartnerError, registerPartner: (...args: unknown[]) => registerPartner(...(args as [])) }
})
const rateLimit = vi.fn(async () => true)
vi.mock('@/server/rateLimit', () => ({ clientIpHash: async () => 'iphash', rateLimit: (...args: unknown[]) => rateLimit(...(args as [])) }))

const { handlePartnerRegister } = await import('./registerHandler')
const { PartnerError } = await import('@/features/affiliate/server')
const { assertNotCrossSite, assertSameOrigin } = await import('@/server/http')

const VALID = {
  firstName: 'Lena',
  lastName: 'Stern',
  company: '',
  address: 'Hauptstrasse 1',
  country: 'CH',
  email: 'Lena@Example.com',
  iban: 'CH93 0076 2011 6238 5295 7',
  paypalEmail: '',
  socialMediaLink: '',
  termsAccepted: true,
  taxConfirmed: true,
  locale: 'fr',
}

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://4mytarot.com/api/app/v1/partner/register', {
    method: 'POST',
    headers: { host: '4mytarot.com', 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })

const answer = async (res: Response) => ({ status: res.status, body: await res.json() })

beforeEach(() => {
  registerPartner.mockClear()
  rateLimit.mockClear()
})

describe('partner application: app and website paths', () => {
  it('app path: accepts a native request without Origin and registers with the parsed body', async () => {
    expect(await answer(await handlePartnerRegister(post(VALID), assertNotCrossSite))).toEqual({ status: 200, body: { success: true } })
    expect(registerPartner).toHaveBeenCalledTimes(1)
    expect(registerPartner.mock.calls[0]).toEqual([
      expect.objectContaining({ email: 'lena@example.com', iban: 'CH9300762011623852957', paypalEmail: null, company: null, locale: 'fr' }),
      'iphash',
    ])
  })

  it('app path: refuses a stated foreign Origin', async () => {
    expect(await answer(await handlePartnerRegister(post(VALID, { origin: 'https://evil.example' }), assertNotCrossSite))).toEqual({ status: 403, body: { error: 'forbidden' } })
    expect(registerPartner).not.toHaveBeenCalled()
  })

  it('website path: still needs its own Origin (no weakening for cookie requests)', async () => {
    expect((await handlePartnerRegister(post(VALID), assertSameOrigin)).status).toBe(403)
    expect((await handlePartnerRegister(post(VALID, { origin: 'https://evil.example' }), assertSameOrigin)).status).toBe(403)
    expect((await handlePartnerRegister(post(VALID, { origin: 'https://4mytarot.com' }), assertSameOrigin)).status).toBe(200)
  })

  it('keeps the v1 validation order and codes', async () => {
    const check = async (body: object) => (await answer(await handlePartnerRegister(post({ ...VALID, ...body }), assertNotCrossSite))).body
    expect(await check({ firstName: ' ', email: 'nope' })).toEqual({ error: 'invalid_fields', fields: ['firstName', 'email'] })
    expect(await check({ iban: '', paypalEmail: '' })).toEqual({ error: 'payout_method_required' })
    expect(await check({ paypalEmail: 'not-an-email' })).toEqual({ error: 'invalid_paypal_email' })
    expect(await check({ termsAccepted: false })).toEqual({ error: 'confirmations_required' })
    expect(registerPartner).not.toHaveBeenCalled()
  })

  it('answers 409 for duplicates and 429 when rate limited', async () => {
    registerPartner.mockRejectedValueOnce(new PartnerError('email_exists', 409))
    expect(await answer(await handlePartnerRegister(post(VALID), assertNotCrossSite))).toEqual({ status: 409, body: { error: 'email_exists' } })
    rateLimit.mockResolvedValueOnce(false)
    expect((await handlePartnerRegister(post(VALID), assertNotCrossSite)).status).toBe(429)
  })
})
