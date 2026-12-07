import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/routes/locales'
import { EMPTY_PARTNER_FORM, PARTNER_STRINGS, preparePartnerRequest } from './signup'

const valid = {
  ...EMPTY_PARTNER_FORM,
  firstName: ' Anna ',
  lastName: 'Muster',
  address: 'Hauptstrasse 1',
  country: 'CH',
  email: ' Anna@Example.COM ',
  iban: 'CH93 0076 2011 6238 5295 7',
  termsAccepted: true,
  taxConfirmed: true,
}

describe('partner signup', () => {
  it('has every text in all six languages', () => {
    const keys = Object.keys(PARTNER_STRINGS.de).sort()
    for (const locale of LOCALES) expect(Object.keys(PARTNER_STRINGS[locale]).sort()).toEqual(keys)
  })

  it('checks in v1 order: required, payout, confirmations', () => {
    expect(preparePartnerRequest({ ...valid, country: ' ' }, 'de')).toEqual({ ok: false, error: 'required' })
    expect(preparePartnerRequest({ ...valid, iban: '', paypalEmail: '' }, 'de')).toEqual({ ok: false, error: 'payoutRequired' })
    expect(preparePartnerRequest({ ...valid, taxConfirmed: false }, 'de')).toEqual({ ok: false, error: 'confirmRequired' })
    expect(preparePartnerRequest({ ...valid, email: 'no-at-sign' }, 'de')).toEqual({ ok: false, error: 'invalidEmail' })
    expect(preparePartnerRequest({ ...valid, iban: '', paypalEmail: 'nope' }, 'de')).toEqual({ ok: false, error: 'invalidEmail' })
  })

  it('builds the normalised request body', () => {
    const result = preparePartnerRequest(valid, 'fr')
    expect(result).toEqual({
      ok: true,
      body: {
        firstName: 'Anna',
        lastName: 'Muster',
        company: null,
        address: 'Hauptstrasse 1',
        country: 'CH',
        email: 'anna@example.com',
        iban: 'CH9300762011623852957',
        paypalEmail: null,
        socialMediaLink: null,
        termsAccepted: true,
        taxConfirmed: true,
        locale: 'fr',
      },
    })
  })
})

describe('request body round trip', () => {
  // The form sends preparePartnerRequest's output (null for empty optional fields) and the
  // API parses that body with the same schema again; it must be accepted as sent.
  it('the API accepts the body the form sends (empty optional fields are null)', async () => {
    const { partnerRegisterSchema } = await import('./signup')
    const prepared = preparePartnerRequest({ ...valid, termsAccepted: true, taxConfirmed: true }, 'de')
    expect(prepared.ok).toBe(true)
    if (!prepared.ok) return
    expect(prepared.body.company).toBeNull()
    const again = partnerRegisterSchema.safeParse(prepared.body)
    expect(again.success).toBe(true)
  })

  it('PayPal only: a null IBAN is accepted', async () => {
    const { partnerRegisterSchema } = await import('./signup')
    const prepared = preparePartnerRequest({ ...valid, iban: '', paypalEmail: 'pay@example.com', termsAccepted: true, taxConfirmed: true }, 'de')
    expect(prepared.ok).toBe(true)
    if (!prepared.ok) return
    expect(prepared.body.iban).toBeNull()
    expect(partnerRegisterSchema.safeParse(prepared.body).success).toBe(true)
  })
})
