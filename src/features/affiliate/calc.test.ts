import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { PRODUCT_TIERS, classifyProduct } from '@/server/entitlements'
import {
  MIN_PAYOUT_EUR,
  RELEASE_DAYS,
  baseCodeFor,
  centsToEur,
  computeCommissionCents,
  computeCommissionEur,
  decideInvoiceCommission,
  formatCreditNoteNumber,
  mailboxKey,
  maskEmail,
  nextPayoutDate,
  refundRatio,
  releaseDateFrom,
  remainingGrossCents,
  roundEur,
  settlementWindow,
  slugifyCode,
} from './calc'

describe('commission math (v1 affiliateCalc.test.ts)', () => {
  it('applies gross × 0.95 × 0.50 and rounds to cents', () => {
    expect(computeCommissionEur(1.99)).toBe(0.95)
    expect(computeCommissionEur(9.9)).toBe(4.7)
    expect(computeCommissionEur(74.9)).toBe(35.58)
    expect(computeCommissionEur(14.9)).toBe(7.08)
    expect(computeCommissionEur(89.9)).toBe(42.7)
    expect(computeCommissionEur(11.92)).toBe(5.66)
    expect(computeCommissionEur(0)).toBe(0)
  })

  it('gives the same results on integer cents', () => {
    expect(computeCommissionCents(199)).toBe(95)
    expect(computeCommissionCents(990)).toBe(470)
    expect(computeCommissionCents(7490)).toBe(3558)
    expect(computeCommissionCents(1192)).toBe(566)
    // 20 % partner discount on the €9.90 monthly → €7.92 collected
    expect(computeCommissionCents(792)).toBe(376)
    expect(computeCommissionCents(-1490)).toBe(-708)
  })

  it('rounds cleanly (no float drift)', () => {
    expect(roundEur(0.1 + 0.2)).toBe(0.3)
    expect(centsToEur(1490)).toBe(14.9)
    expect(centsToEur(199)).toBe(1.99)
  })
})

describe('product classification (single map in server/entitlements)', () => {
  it('maps current + legacy product ids to tiers', () => {
    expect(classifyProduct('prod_TuUs7HW5h3N3b0')).toBe('monthly')
    expect(classifyProduct('prod_TuUsYl2WFwoAlf')).toBe('yearly')
    expect(classifyProduct('prod_TuUrJjc5yQ78HT')).toBe('premium')
    expect(classifyProduct('prod_TuUqGNTYDKHycq')).toBe('trial')
    expect(classifyProduct('prod_UNKNOWN')).toBe('unknown')
    expect(classifyProduct(null)).toBe('unknown')
    expect(classifyProduct(undefined)).toBe('unknown')
  })

  it('keeps every v1 product id', () => {
    expect(Object.keys(PRODUCT_TIERS)).toHaveLength(12)
  })
})

describe('release date', () => {
  it('adds the 20-day refund window', () => {
    const payment = new Date('2026-07-01T00:00:00.000Z')
    const release = releaseDateFrom(payment)
    expect((release.getTime() - payment.getTime()) / 86_400_000).toBe(RELEASE_DAYS)
    expect(release.toISOString()).toBe('2026-07-21T00:00:00.000Z')
  })

  it('minimum payout is €10', () => {
    expect(MIN_PAYOUT_EUR).toBe(10)
  })
})

describe('invoice commission decision (no-recurring rules)', () => {
  const decide = (over: Partial<Parameters<typeof decideInvoiceCommission>[0]>) =>
    decideInvoiceCommission({
      tier: 'monthly',
      billingReason: 'subscription_create',
      existingTypes: [],
      monthlyWithinUpgradeWindow: false,
      ...over,
    })

  it('first monthly payment → monthly', () => {
    expect(decide({})).toEqual({ type: 'monthly', skip: false })
  })
  it('monthly renewal → skipped', () => {
    expect(decide({ billingReason: 'subscription_cycle', existingTypes: ['monthly'] })).toEqual({ type: 'monthly', skip: true })
  })
  it('first annual payment → annual', () => {
    expect(decide({ tier: 'yearly' })).toEqual({ type: 'annual', skip: false })
  })
  it('annual renewal → skipped', () => {
    expect(decide({ tier: 'yearly', billingReason: 'subscription_cycle', existingTypes: ['annual'] })).toEqual({ type: 'annual', skip: true })
  })
  it('upgrade within 45 days → upgrade', () => {
    expect(
      decide({ tier: 'yearly', billingReason: 'subscription_update', existingTypes: ['trial', 'monthly'], monthlyWithinUpgradeWindow: true }),
    ).toEqual({ type: 'upgrade', skip: false })
  })
  it('yearly renewal after an upgrade → skipped', () => {
    expect(decide({ tier: 'yearly', billingReason: 'subscription_cycle', existingTypes: ['trial', 'monthly', 'upgrade'] })).toEqual({
      type: 'annual',
      skip: true,
    })
  })
  it('trial-fee invoice → skipped', () => {
    expect(decide({ existingTypes: ['trial'] })).toEqual({ type: 'monthly', skip: true })
    expect(decide({ isTrialSubscription: true })).toEqual({ type: 'monthly', skip: true })
  })
  it('post-trial cycle charge → monthly', () => {
    expect(decide({ billingReason: 'subscription_cycle', existingTypes: ['trial'], isTrialSubscription: true })).toEqual({
      type: 'monthly',
      skip: false,
    })
  })
  it('monthly→annual after the window → annual', () => {
    expect(decide({ tier: 'yearly', billingReason: 'subscription_update', existingTypes: ['monthly'] })).toEqual({ type: 'annual', skip: false })
  })
})

describe('settlement helpers', () => {
  it('period and cutoff (start of the 25th UTC)', () => {
    const { period, cutoff } = settlementWindow(new Date('2026-07-25T07:00:00Z'))
    expect(period).toBe('2026-07')
    expect(cutoff.toISOString()).toBe('2026-07-25T00:00:00.000Z')
  })
  it('credit-note numbers', () => {
    expect(formatCreditNoteNumber(2026, 123)).toBe('KG-2026-000123')
  })
  it('next payout date', () => {
    expect(nextPayoutDate(new Date('2026-07-10T00:00:00Z')).toISOString()).toBe('2026-07-25T00:00:00.000Z')
    expect(nextPayoutDate(new Date('2026-07-25T12:00:00Z')).toISOString()).toBe('2026-07-25T00:00:00.000Z')
    expect(nextPayoutDate(new Date('2026-12-26T00:00:00Z')).toISOString()).toBe('2027-01-25T00:00:00.000Z')
  })
})

describe('refund pro-rating', () => {
  it('full refund → ratio 1, nothing left', () => {
    expect(refundRatio(8990, 8990)).toBe(1)
    expect(remainingGrossCents(8990, 1)).toBe(0)
  })
  it('a €5 goodwill refund on €89.90 keeps the rest', () => {
    const ratio = refundRatio(8990, 500)
    expect(remainingGrossCents(8990, ratio)).toBe(8490)
    expect(computeCommissionCents(8490)).toBe(4033)
  })
  it('a dispute (amount_refunded 0) counts as a full refund', () => {
    expect(refundRatio(990, 0)).toBe(1)
  })
})

describe('codes and masking', () => {
  it('builds partner codes like v1', () => {
    expect(slugifyCode('Zoë-Marie 2')).toBe('ZOEMARIE2')
    expect(baseCodeFor('Ångström Jürgen')).toBe('ANGSTROMJU20')
    expect(baseCodeFor('!!!')).toBe('PARTNER20')
  })
  it('masks e-mails', () => {
    expect(maskEmail('luna@example.com')).toBe('lu••@example.com')
    expect(maskEmail('a@b.c')).toBe('a•@b.c')
    expect(maskEmail(null)).toBe('—')
  })
})

describe('self-referral mailbox match', () => {
  it('treats the same inbox as the same person', () => {
    expect(mailboxKey(' Luna.Test+partner@GoogleMail.com ')).toBe('lunatest@gmail.com')
    expect(mailboxKey('luna.test@gmail.com')).toBe(mailboxKey('lunatest+x@gmail.com'))
    expect(mailboxKey('luna+shop@example.ch')).toBe('luna@example.ch')
  })
  it('keeps dots outside Gmail and rejects non-addresses', () => {
    expect(mailboxKey('l.una@example.ch')).not.toBe(mailboxKey('luna@example.ch'))
    expect(mailboxKey('')).toBeNull()
    expect(mailboxKey(null)).toBeNull()
    expect(mailboxKey('no-at-sign')).toBeNull()
    expect(mailboxKey('+tag@example.ch')).toBeNull()
  })
})
