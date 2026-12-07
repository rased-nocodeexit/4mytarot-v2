import { randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { encryptSecret } from '../crypto'
import { couponFields, couponFormSchema, couponStats, couponStatus, formatDiscount, toZurichDay, zurichDayBoundary } from './coupons-logic'
import { approvedEmail, normalizeLang, pausedEmail, reactivatedEmail, rejectedEmail } from './partnerEmails'
import { aggregatePartner, canChangeCommissionStatus, maskPayout, partnerStats, payoutCsv, payoutCsvFilename } from './partners-logic'
import { isSealed, revealPayout, sealPayout } from './payout'
import { nextRoles, selfActionError, subscriptionTier, userStats, userSubscriptionType } from './users-logic'

const TIERS: Record<string, string> = { prod_trial: 'trial', prod_month: 'monthly', prod_year: 'yearly', prod_single: 'premium' }
const classify = (id: string | null | undefined) => (id && TIERS[id]) || 'unknown'

describe('users-logic', () => {
  it('classifies manual grants by price id and Stripe rows by product', () => {
    expect(subscriptionTier({ stripePriceId: 'manual_grant_yearly', stripeProductId: 'prod_month' }, classify)).toBe('yearly')
    expect(subscriptionTier({ stripePriceId: 'manual_grant_monthly' }, classify)).toBe('monthly')
    expect(subscriptionTier({ stripePriceId: 'price_1x', stripeProductId: 'prod_year' }, classify)).toBe('yearly')
    expect(subscriptionTier({ stripePriceId: 'price_1x', stripeProductId: 'prod_single' }, classify)).toBeNull()
  })

  it('v1 user subscription type: trial rows stay trial, unknown products default to monthly', () => {
    expect(userSubscriptionType(null, classify)).toBeNull()
    expect(userSubscriptionType({ subscriptionType: 'trial', stripeProductId: 'prod_year' }, classify)).toBe('trial')
    expect(userSubscriptionType({ subscriptionType: 'regular', stripeProductId: 'prod_unknown' }, classify)).toBe('monthly')
    expect(userSubscriptionType({ subscriptionType: 'yearly', stripeProductId: 'prod_year' }, classify)).toBe('yearly')
  })

  it('rolls up the KPI row', () => {
    expect(
      userStats([
        { subscriptionType: 'trial', isBlocked: false, totalSpentCents: 199 },
        { subscriptionType: null, isBlocked: true, totalSpentCents: 0 },
        { subscriptionType: 'yearly', isBlocked: false, totalSpentCents: 7490 },
      ]),
    ).toEqual({ total: 3, subscribers: 2, blocked: 1, revenueCents: 7689 })
  })

  it('keeps the base user role and a stable order', () => {
    expect(nextRoles(['user'], 'admin', true)).toEqual(['user', 'admin'])
    expect(nextRoles(['admin', 'user', 'partner'], 'admin', false)).toEqual(['user', 'partner'])
    expect(nextRoles(['partner'], 'partner', false)).toEqual(['user'])
    expect(nextRoles(['user', 'admin'], 'admin', true)).toEqual(['user', 'admin'])
  })

  it('blocks self lock-out only for the acting admin', () => {
    expect(selfActionError('a', 'a', 'block')).toBe('cannot_block_self')
    expect(selfActionError('a', 'a', 'delete')).toBe('cannot_delete_self')
    expect(selfActionError('a', 'a', 'removeAdmin')).toBe('cannot_demote_self')
    expect(selfActionError('a', 'b', 'block')).toBeNull()
  })
})

describe('coupons-logic', () => {
  const now = new Date('2026-07-10T12:00:00Z')
  const base = { isActive: true, validUntil: null, maxUses: null, currentUses: 0 }

  it('status follows the v1 order', () => {
    expect(couponStatus({ ...base, isActive: false, validUntil: '2020-01-01' }, now)).toBe('inactive')
    expect(couponStatus({ ...base, validUntil: '2026-07-01T00:00:00Z', maxUses: 1, currentUses: 1 }, now)).toBe('expired')
    expect(couponStatus({ ...base, maxUses: 2, currentUses: 2 }, now)).toBe('exhausted')
    expect(couponStatus({ ...base, maxUses: 2, currentUses: 1 }, now)).toBe('active')
  })

  it('stats and discount labels', () => {
    expect(couponStats([{ isActive: true, currentUses: 3 }, { isActive: false, currentUses: 2 }])).toEqual({ total: 2, active: 1, redemptions: 5 })
    expect(formatDiscount({ discountPercent: 20, discountAmountCents: null })).toBe('20%')
    expect(formatDiscount({ discountPercent: null, discountAmountCents: 500 })).toBe('€5')
    expect(formatDiscount({ discountPercent: null, discountAmountCents: 250 })).toBe('€2.50')
    expect(formatDiscount({ discountPercent: null, discountAmountCents: null })).toBe('-')
  })

  const form = { code: ' summer24 ', discountPercent: '20', discountAmount: '', validFrom: '', validUntil: '', maxUses: '', isActive: true, partnerId: '' }

  it('parses the form: upper-case code, percent XOR amount, cents', () => {
    const ok = couponFormSchema.parse(form)
    expect(ok).toMatchObject({ code: 'SUMMER24', discountPercent: 20, discountAmount: null, maxUses: null, partnerId: null })
    expect(couponFormSchema.parse({ ...form, discountPercent: '', discountAmount: '4,99' }).discountAmount).toBe(499)
    expect(couponFormSchema.safeParse({ ...form, discountAmount: '5' }).success).toBe(false)
    expect(couponFormSchema.safeParse({ ...form, discountPercent: '' }).success).toBe(false)
    expect(couponFormSchema.safeParse({ ...form, discountPercent: '101' }).success).toBe(false)
    expect(couponFormSchema.safeParse({ ...form, code: 'A B' }).success).toBe(false)
    expect(couponFormSchema.safeParse({ ...form, maxUses: '0' }).success).toBe(false)
    expect(couponFormSchema.safeParse({ ...form, validFrom: '2026-07-10', validUntil: '2026-07-01' }).success).toBe(false)
  })

  it('stores validity as Zurich day boundaries (incl. DST)', () => {
    expect(zurichDayBoundary('2026-07-01', 'start').toISOString()).toBe('2026-06-30T22:00:00.000Z')
    expect(zurichDayBoundary('2026-01-31', 'end').toISOString()).toBe('2026-01-31T22:59:59.999Z')
    expect(zurichDayBoundary('2026-03-29', 'end').toISOString()).toBe('2026-03-29T21:59:59.999Z')
    expect(toZurichDay(new Date('2026-06-30T22:00:00.000Z'))).toBe('2026-07-01')
    expect(toZurichDay(null)).toBe('')
    const fields = couponFields(couponFormSchema.parse({ ...form, discountPercent: '', discountAmount: '5', validUntil: '2026-07-31' }))
    expect(fields.discountAmount).toEqual({ amount: 500, currency: 'eur' })
    expect(toZurichDay(fields.validUntil)).toBe('2026-07-31')
  })
})

describe('partners-logic', () => {
  const data = {
    commissions: [
      { partnerId: 'p1', type: 'trial', status: 'pending', commission: 100 },
      { partnerId: 'p1', type: 'monthly', status: 'released', commission: 235 },
      { partnerId: 'p1', type: 'annual', status: 'settled', commission: 1779 },
      { partnerId: 'p1', type: 'monthly', status: 'reversed', commission: 235 },
      { partnerId: 'p2', type: 'annual', status: 'pending', commission: 999 },
    ],
    statements: [
      { partnerId: 'p1', status: 'open', total: 1779, payoutDate: null },
      { partnerId: 'p1', status: 'paid', total: 2000, payoutDate: '2026-05-25T10:00:00Z' },
      { partnerId: 'p1', status: 'paid', total: 1000, payoutDate: new Date('2026-06-25T10:00:00Z') },
    ],
    coupons: [
      { partnerId: 'p1', currentUses: 4 },
      { partnerId: null, currentUses: 9 },
    ],
    referralCounts: { p1: 3 },
  }

  it('aggregates like v1 (open = unsettled + open statements)', () => {
    expect(aggregatePartner('p1', data)).toEqual({
      redemptions: 4,
      newCustomers: 3,
      trial: 1,
      monthly: 2,
      annual: 1,
      pendingCommission: 100 + 235 + 1779,
      paid: 3000,
      lastPayout: '2026-06-25T10:00:00.000Z',
    })
    const empty = aggregatePartner('p3', data)
    expect(empty.pendingCommission).toBe(0)
    expect(empty.lastPayout).toBeNull()
  })

  it('stats', () => {
    const partners = [
      { id: 'p1', status: 'approved' },
      { id: 'p2', status: 'pending' },
    ]
    expect(partnerStats(partners, [aggregatePartner('p1', data), aggregatePartner('p2', data)])).toEqual({
      total: 2,
      pending: 1,
      approved: 1,
      pendingCommission: 2114 + 999,
      paidOut: 3000,
    })
  })

  it('builds the payout CSV (quoted, 2 decimals, formula-safe)', () => {
    const csv = payoutCsv({ partner: 'Partner', amount: 'Betrag', creditNote: 'Gutschrift-Nr.' }, [
      { name: 'Anna "A" Muster', method: 'CH9300762011623852957', amount: 1779, creditNoteNumber: 'KG-2026-000001' },
      { name: '=HYPERLINK("x")', method: '', amount: 1000, creditNoteNumber: '' },
    ])
    expect(csv.split('\n')).toEqual([
      '"Partner","IBAN / PayPal","Betrag","Gutschrift-Nr."',
      '"Anna ""A"" Muster","CH9300762011623852957","17.79","KG-2026-000001"',
      '"\'=HYPERLINK(""x"")","","10.00",""',
    ])
    expect(payoutCsvFilename(new Date('2026-07-26T08:00:00Z'))).toBe('affiliate-payouts-2026-07-26.csv')
  })

  it('masks payout details and guards settled commissions', () => {
    expect(maskPayout('CH93 0076 2011 6238 5295 7')).toBe('CH93 •••• 2957')
    expect(maskPayout('anna@example.com')).toBe('an•••@example.com')
    expect(maskPayout(null)).toBeNull()
    expect(canChangeCommissionStatus({ status: 'pending', statementId: null })).toBe(true)
    expect(canChangeCommissionStatus({ status: 'settled', statementId: 'x' })).toBe(false)
    expect(canChangeCommissionStatus({ status: 'released', statementId: 'x' })).toBe(false)
  })
})

describe('payout encryption', () => {
  const key = randomBytes(32).toString('base64')

  it('round-trips and passes legacy plaintext through', () => {
    const sealed = sealPayout(' CH9300762011623852957 ', key)!
    expect(isSealed(sealed)).toBe(true)
    expect(revealPayout(sealed, key)).toEqual({ value: 'CH9300762011623852957', error: null })
    expect(revealPayout('CH9300762011623852957', key)).toEqual({ value: 'CH9300762011623852957', error: null })
    expect(revealPayout('first.last@example.com', key).value).toBe('first.last@example.com')
    expect(isSealed('first.last@example.com')).toBe(false)
    expect(revealPayout(null, key)).toEqual({ value: null, error: null })
    expect(sealPayout('', key)).toBeNull()
  })

  it('reports a missing or wrong key instead of throwing', () => {
    const sealed = encryptSecret('x@y.z', key)
    expect(revealPayout(sealed, '')).toEqual({ value: null, error: 'key_missing' })
    expect(revealPayout(sealed, randomBytes(32).toString('base64'))).toEqual({ value: null, error: 'unreadable' })
    expect(() => sealPayout('CH93', '')).toThrow('encryption_key_missing')
  })
})

describe('partner emails (v1 verbatim)', () => {
  it('builds every status mail in all languages, escaping the name', () => {
    expect(normalizeLang('xx')).toBe('de')
    for (const lang of ['de', 'en', 'es', 'it', 'fr', 'tr']) {
      for (const mail of [
        approvedEmail(lang, '<b>Alex</b>', 'ALEX20', 'https://x/set', 'https://4mytarot.com'),
        rejectedEmail(lang, '<b>Alex</b>'),
        pausedEmail(lang, '<b>Alex</b>'),
        reactivatedEmail(lang, '<b>Alex</b>', 'ALEX20', 'https://4mytarot.com'),
      ]) {
        expect(mail.subject.length).toBeGreaterThan(0)
        expect(mail.html).toContain('&lt;b&gt;Alex&lt;/b&gt;')
        expect(mail.html).not.toContain('<b>Alex')
      }
    }
    const m = approvedEmail('de', 'Alex', 'ALEX20', 'https://site/set?token=1', 'https://4mytarot.com')
    expect(m.subject).toBe('Dein 4mytarot Partner-Konto ist freigeschaltet')
    expect(m.html).toContain('https://4mytarot.com/?code=ALEX20')
    expect(m.html).toContain('https://site/set?token=1')
    expect(reactivatedEmail('de', 'Alex', null, 'https://4mytarot.com').html).not.toContain('code=')
  })
})
