/**
 * The pricing plans of v1 Preise.tsx, in v1 order. Pure data: the server page renders
 * names, prices and features from the translation keys; the checkout island only needs
 * `id`, `product`, `isPaid` and `isSubscription`.
 *
 * v1 called the single premium reading "premium"; the v2 checkout API calls it "single".
 */
import type { Product } from '@/features/session/client'

export type PlanId = 'free' | 'trial' | 'premium' | 'monthly' | 'yearly'
export type PlanIcon = 'zap' | 'star' | 'crown'
export type PlanVariant = 'subtle' | 'goldOutline' | 'gold'

export interface PlanConfig {
  id: PlanId
  /** Checkout product, null for the free plan. */
  product: Product | null
  nameKey: string
  priceKey: string
  periodKey?: string
  descriptionKey: string
  featureKeys: string[]
  limitationKeys: string[]
  icon: PlanIcon
  variant: PlanVariant
  popular?: boolean
  savingsKey?: string
  isPaid: boolean
  isSubscription: boolean
  /** EUR, as sent to GTM begin_checkout and the Offer JSON-LD. */
  price: number
}

const SUBSCRIPTION_FEATURES = [
  'feature.unlimited',
  'feature.allPremium',
  'feature.decisionMirror',
  'feature.personalized',
  'feature.savedHistory',
  'feature.weeklyReport',
  'feature.cancelAnytime',
]

export const PLANS: PlanConfig[] = [
  {
    id: 'free',
    product: null,
    nameKey: 'pricesPage.free.name',
    priceKey: 'pricesPage.free.price',
    descriptionKey: 'pricesPage.free.description',
    featureKeys: ['feature.3card', 'feature.shortSummary', 'feature.basicImpulse'],
    limitationKeys: ['feature.noAstro', 'feature.noPersonalImpulse'],
    icon: 'zap',
    variant: 'subtle',
    isPaid: false,
    isSubscription: false,
    price: 0,
  },
  {
    id: 'trial',
    product: 'trial',
    nameKey: 'pricesPage.trial.name',
    priceKey: 'pricesPage.trial.price',
    periodKey: 'pricesPage.trial.period',
    descriptionKey: 'pricesPage.trial.description',
    featureKeys: ['feature.unlimited', 'feature.allPremium', 'feature.decisionMirror', 'feature.cancelAnytime'],
    limitationKeys: [],
    icon: 'zap',
    variant: 'goldOutline',
    popular: true,
    savingsKey: 'pricesPage.trial.savings',
    isPaid: true,
    isSubscription: true,
    price: 1.99,
  },
  {
    id: 'premium',
    product: 'single',
    nameKey: 'pricesPage.premium.name',
    priceKey: 'pricesPage.premium.price',
    periodKey: 'pricesPage.premium.period',
    descriptionKey: 'pricesPage.premium.description',
    featureKeys: [
      'feature.3and5card',
      'feature.extendedAnalysis',
      'feature.astroSynergy',
      'feature.timeframe',
      'feature.recommendations',
      'feature.pdf',
    ],
    limitationKeys: [],
    icon: 'star',
    variant: 'goldOutline',
    isPaid: true,
    isSubscription: false,
    price: 3.99,
  },
  {
    id: 'monthly',
    product: 'monthly',
    nameKey: 'pricesPage.abo.name',
    priceKey: 'pricesPage.abo.price',
    periodKey: 'pricesPage.abo.period',
    descriptionKey: 'pricesPage.abo.description',
    featureKeys: SUBSCRIPTION_FEATURES,
    limitationKeys: [],
    icon: 'crown',
    variant: 'gold',
    isPaid: true,
    isSubscription: true,
    price: 9.9,
  },
  {
    id: 'yearly',
    product: 'yearly',
    nameKey: 'pricesPage.yearly.name',
    priceKey: 'pricesPage.yearly.price',
    periodKey: 'pricesPage.yearly.period',
    descriptionKey: 'pricesPage.yearly.description',
    featureKeys: SUBSCRIPTION_FEATURES,
    limitationKeys: [],
    icon: 'crown',
    variant: 'gold',
    savingsKey: 'pricesPage.yearly.savings',
    isPaid: true,
    isSubscription: true,
    price: 74.9,
  },
]

export const PRICE_FAQ = [
  { q: 'pricesPage.faq.payment.q', a: 'pricesPage.faq.payment.a' },
  { q: 'pricesPage.faq.trial.q', a: 'pricesPage.faq.trial.a' },
  { q: 'pricesPage.faq.cancel.q', a: 'pricesPage.faq.cancel.a' },
  { q: 'pricesPage.faq.astro.q', a: 'pricesPage.faq.astro.a' },
  { q: 'pricesPage.faq.data.q', a: 'pricesPage.faq.data.a' },
]

/** What a plan button does for the current visitor (v1 handlePlanClick, in order). */
export type PlanAction = 'reading' | 'login' | 'alreadySubscribed' | 'portal' | 'checkout'

export function planAction(
  plan: Pick<PlanConfig, 'id' | 'isPaid' | 'isSubscription'>,
  visitor: { signedIn: boolean; subscription: boolean },
): PlanAction {
  if (!plan.isPaid) return 'reading'
  if (!visitor.signedIn) return 'login'
  // Only a real subscription counts; an unused single purchase may still buy any plan (v1 fix).
  if (visitor.subscription && plan.id === 'premium') return 'alreadySubscribed'
  if (visitor.subscription && plan.isSubscription) return 'portal'
  return 'checkout'
}

/** True when `plan` is the visitor's active monthly or yearly plan ("Current plan" badge). */
export function isCurrentPlan(plan: Pick<PlanConfig, 'id' | 'isSubscription'>, subscriptionType: string | null, subscription: boolean) {
  if (!subscription || !plan.isSubscription) return false
  return (subscriptionType === 'monthly' && plan.id === 'monthly') || (subscriptionType === 'yearly' && plan.id === 'yearly')
}

/** Normalises an affiliate/discount code from ?code= or storage (v1: trim + upper case). */
export function normaliseCode(raw: string | null | undefined): string {
  return (raw ?? '').trim().toUpperCase()
}

/** "(-20%)" or "(-5.00€)", as v1 CouponInput showed an applied code. */
export function discountLabel(coupon: { discountType: 'percent' | 'amount'; discountValue: number }): string {
  return coupon.discountType === 'percent' ? `(-${coupon.discountValue}%)` : `(-${coupon.discountValue.toFixed(2)}€)`
}
