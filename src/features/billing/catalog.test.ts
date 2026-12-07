import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { PRODUCT_TIERS, classifyProduct } from '@/server/entitlements'
import { STRIPE_PLANS, planTypeFor, safeCancelPath, subscriptionMetadataType, subscriptionTypeFor } from './catalog'
import { readInvoicePaymentIntent, readInvoiceSubscriptionId, readPeriod, shouldSendConversionEmail } from './shapes'

describe('tier mapping', () => {
  it('every checkout product is in the single product map with the right tier', () => {
    expect(classifyProduct(STRIPE_PLANS.trial.productId)).toBe('trial')
    expect(classifyProduct(STRIPE_PLANS.premium.productId)).toBe('premium')
    expect(classifyProduct(STRIPE_PLANS.monthly.productId)).toBe('monthly')
    expect(classifyProduct(STRIPE_PLANS.yearly.productId)).toBe('yearly')
    for (const plan of Object.values(STRIPE_PLANS)) expect(PRODUCT_TIERS[plan.productId]).toBeDefined()
  })
  it('the trial recurs on the monthly price', () => {
    expect(STRIPE_PLANS.trial.priceId).toBe(STRIPE_PLANS.monthly.priceId)
  })
  it('maps v2 products to v1 plan types and subscription labels', () => {
    expect(planTypeFor('single')).toBe('premium')
    expect(planTypeFor('trial')).toBe('trial')
    expect(subscriptionMetadataType('yearly')).toBe('yearly')
    expect(subscriptionMetadataType('premium')).toBe('monthly')
    expect(subscriptionTypeFor('trialing', 'monthly')).toBe('trial')
    expect(subscriptionTypeFor('active', 'yearly')).toBe('yearly')
    expect(subscriptionTypeFor('past_due', 'unknown')).toBe('monthly')
  })
  it('only accepts same-site cancel paths of the locale', () => {
    expect(safeCancelPath('/de/preise/', 'de', '/de/preise/')).toBe('/de/preise/')
    expect(safeCancelPath('/de/legung/?x=1', 'de', '/de/preise/')).toBe('/de/legung/?x=1')
    expect(safeCancelPath('//evil.com/de/', 'de', '/de/preise/')).toBe('/de/preise/')
    expect(safeCancelPath('https://evil.com', 'de', '/de/preise/')).toBe('/de/preise/')
    expect(safeCancelPath('/en/prices/', 'de', '/de/preise/')).toBe('/de/preise/')
  })
})

describe('Stripe payload shapes (both API versions)', () => {
  it('reads periods from the item or the subscription', () => {
    expect(readPeriod({ items: { data: [{ current_period_start: 1, current_period_end: 2 }] } })).toEqual({ start: 1, end: 2 })
    expect(readPeriod({ current_period_start: 3, current_period_end: 4, items: { data: [{}] } })).toEqual({ start: 3, end: 4 })
    expect(readPeriod({})).toEqual({ start: null, end: null })
  })
  it('finds the invoice subscription and payment intent', () => {
    expect(readInvoiceSubscriptionId({ subscription: 'sub_a' })).toBe('sub_a')
    expect(readInvoiceSubscriptionId({ parent: { subscription_details: { subscription: 'sub_b' } } })).toBe('sub_b')
    expect(readInvoiceSubscriptionId({})).toBeNull()
    expect(readInvoicePaymentIntent({ payment_intent: 'pi_a' })).toBe('pi_a')
    expect(readInvoicePaymentIntent({ payments: { data: [{ payment: { payment_intent: 'pi_b' } }] } })).toBe('pi_b')
  })
  it('sends the conversion mail only within 7 days of an ended trial', () => {
    const now = 1_000_000_000
    expect(shouldSendConversionEmail('active', now - 3600, now)).toBe(true)
    expect(shouldSendConversionEmail('active', now - 8 * 86400, now)).toBe(false)
    expect(shouldSendConversionEmail('trialing', now - 3600, now)).toBe(false)
    expect(shouldSendConversionEmail('active', null, now)).toBe(false)
  })
})
