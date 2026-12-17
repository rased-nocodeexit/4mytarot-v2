/**
 * Where a row of the `subscriptions` mirror comes from. The collection began as a Stripe
 * mirror; admin grants ("manual_grant_*") and the apps' store subscriptions (RevenueCat,
 * ./revenuecat.ts) share it so that getEntitlements() treats every paid access alike. Code
 * that talks to Stripe about a row (sync, reconciler, cancellation, portal) must skip the
 * rows that are not Stripe subscriptions: that is what this module is for.
 */
export type SubscriptionSource = 'stripe' | 'manual_grant' | 'app_store' | 'play_store'

export const MANUAL_GRANT_PREFIX = 'manual_grant_'
/** Store subscriptions mirrored from RevenueCat: `rc_<store>_<original transaction id>`. */
export const STORE_ID_PREFIX = 'rc_'
/** Matches the ids of rows that are not Stripe subscriptions (for `{ $not: NOT_STRIPE_ID }`). */
export const NOT_STRIPE_ID = /^(manual_grant_|rc_)/

export const STORE_SOURCES = ['app_store', 'play_store'] as const
export type StoreSource = (typeof STORE_SOURCES)[number]

export function subscriptionSource(sub: { stripeSubscriptionId: string; source?: string | null }): SubscriptionSource {
  if (sub.stripeSubscriptionId.startsWith(MANUAL_GRANT_PREFIX)) return 'manual_grant'
  if (sub.stripeSubscriptionId.startsWith(STORE_ID_PREFIX)) return sub.source === 'play_store' ? 'play_store' : 'app_store'
  return 'stripe'
}

export const isStripeSubscription = (sub: { stripeSubscriptionId: string; source?: string | null }) => subscriptionSource(sub) === 'stripe'
