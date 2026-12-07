'use client'

import { useAccount } from '@/features/session/client'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'

/**
 * v1 useSubscription checks, from the account state:
 *  - hasSubscription (premium content)    → entitlements.premium (subscription, manual grant or unused premium credit)
 *  - canAccessSubscriptionOnlyLayout      → entitlements.subscription (not single purchases)
 *  - isYearlySubscriber                   → subscriptionType === 'yearly'
 */
export function useGate(locale: Locale) {
  const { status, user, entitlements } = useAccount()
  return {
    loading: status === 'loading',
    signedIn: status === 'authenticated',
    premium: status === 'authenticated' && entitlements.premium,
    subscriber: status === 'authenticated' && entitlements.subscription,
    yearly: status === 'authenticated' && entitlements.subscription && entitlements.subscriptionType === 'yearly',
    user,
    pricesHref: href(locale, { key: 'prices' }),
    astroProfileHref: href(locale, { key: 'astroProfile' }),
    readingHref: href(locale, { key: 'reading' }),
  }
}
