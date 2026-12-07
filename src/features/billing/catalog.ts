/**
 * The Stripe price list of v1 create-checkout (prices Aug 2026: trial €1.99 fee + 7 days,
 * then monthly; monthly €9.90; yearly €74.90; single premium reading €3.99). Pure data
 * and URL helpers, no Stripe client.
 *
 * Product → tier classification lives in src/server/entitlements.ts (PRODUCT_TIERS); the
 * product ids below are all keys of that map (pinned by catalog.test.ts).
 *
 * v1 called the single premium reading plan "premium"; the v2 checkout API calls it
 * "single". Stripe metadata keeps the v1 `plan_type` values so the webhook, the affiliate
 * logic and subscriptions created by v1 keep working unchanged.
 */
import type { Product } from '@/features/session/client'
import { LOCALES, type Locale } from '@/routes/locales'

export type PlanType = 'trial' | 'premium' | 'monthly' | 'yearly'

export interface StripePlan {
  priceId: string
  productId: string
  mode: 'payment' | 'subscription'
  /** EUR charged at checkout (GTM purchase value). */
  price: number
  /** Trial only: the €1.99 one-time fee charged immediately. */
  trialFeePrice?: string
}

export const STRIPE_PLANS: Record<PlanType, StripePlan> = {
  trial: {
    trialFeePrice: 'price_1SzjVePPgZkPKQSH3o3A95QG', // EUR 1.99 one-time fee
    // Must stay identical to monthly.priceId: the trial's recurring leg IS the monthly
    // price, and decideInvoiceCommission relies on that.
    priceId: 'price_1UBFYUPPgZkPKQSHfGrl5UHw',
    productId: 'prod_TuUqGNTYDKHycq',
    mode: 'subscription',
    price: 1.99,
  },
  premium: {
    priceId: 'price_1SwfrKPPgZkPKQSHzrxaYJXk',
    productId: 'prod_TuUrJjc5yQ78HT',
    mode: 'payment',
    price: 3.99,
  },
  monthly: {
    priceId: 'price_1UBFYUPPgZkPKQSHfGrl5UHw', // EUR 9.90 recurring
    productId: 'prod_TuUs7HW5h3N3b0',
    mode: 'subscription',
    price: 9.9,
  },
  yearly: {
    // EUR 74.90 billed once a year. v1 used price_1UBHBPPPgZkPKQSHDNM20bXJ, which is set up
    // in Stripe as EUR 74.90 every MONTH (no subscription was ever created on it).
    priceId: 'price_1Swft2PPgZkPKQSHUDIfXwxJ',
    productId: 'prod_TuUsYl2WFwoAlf',
    mode: 'subscription',
    price: 74.9,
  },
}

export const TRIAL_PERIOD_DAYS = 7

/** v2 checkout product → v1 plan type. */
export function planTypeFor(product: Product): PlanType {
  return product === 'single' ? 'premium' : product
}

/** v1 checkout metadata `subscription_type` of the Stripe subscription. */
export function subscriptionMetadataType(plan: PlanType): 'trial' | 'monthly' | 'yearly' {
  return plan === 'trial' ? 'trial' : plan === 'yearly' ? 'yearly' : 'monthly'
}

/** Stripe Checkout UI language (v1 mapping). */
export function stripeLocale(locale: Locale): 'de' | 'en' | 'es' | 'it' | 'fr' | 'tr' {
  return (LOCALES as readonly string[]).includes(locale) ? locale : 'en'
}

/** GTM purchase value per plan type, as v1 CheckoutSuccess sent it (Aug 2026 price list). */
export function purchaseValue(planType: string | null | undefined): number {
  switch (planType) {
    case 'single':
      return 9.9
    case 'premium':
      return 3.99
    case 'monthly':
      return 9.9
    case 'yearly':
      return 74.9
    case 'trial':
      return 1.99
    default:
      return 0
  }
}

/**
 * A cancel path from the browser is only accepted when it is a same-site absolute path in
 * the checkout's locale; anything else falls back to the prices page (open-redirect guard).
 */
export function safeCancelPath(cancelPath: string | null | undefined, locale: Locale, fallback: string): string {
  if (!cancelPath) return fallback
  if (!cancelPath.startsWith(`/${locale}/`) || cancelPath.startsWith('//') || /[\\\s]/.test(cancelPath)) return fallback
  if (cancelPath.length > 300) return fallback
  return cancelPath
}

/**
 * Subscription label stored in `subscriptions.subscriptionType`: 'trial' while Stripe says
 * trialing (v1 readSubscriptionType), otherwise the product tier.
 */
export function subscriptionTypeFor(status: string, tier: string): 'trial' | 'monthly' | 'yearly' {
  if (status === 'trialing') return 'trial'
  return tier === 'yearly' ? 'yearly' : 'monthly'
}
