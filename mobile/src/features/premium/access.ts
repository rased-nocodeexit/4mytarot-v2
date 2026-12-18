import type { Entitlements } from '@/api/types';

/**
 * Premium access for the personal content and the paid reading sections (the website's rules):
 * `premium` = any active subscription or an admin grant (GET /api/me `entitlements.premium`);
 * the annual reading needs a yearly subscription (website useGate: subscription and
 * subscriptionType yearly; a single credit or a monthly plan does not open it).
 */
export interface PremiumState {
  signedIn: boolean;
  premium: boolean;
  yearly: boolean;
}

export function premiumState(signedIn: boolean, entitlements: Entitlements | null): PremiumState {
  const premium = signedIn && Boolean(entitlements?.premium);
  return { signedIn, premium, yearly: premium && Boolean(entitlements?.subscription) && entitlements?.subscriptionType === 'yearly' };
}

/** What a locked place offers: sign in first, the paywall (store purchases on), or only an explanation. */
export type UnlockPath = 'signIn' | 'paywall' | 'comingSoon' | 'open';

export function unlockPath(state: PremiumState, purchasesEnabled: boolean, needsYearly = false): UnlockPath {
  if (state.premium && (!needsYearly || state.yearly)) return 'open';
  if (!state.signedIn) return 'signIn';
  return purchasesEnabled ? 'paywall' : 'comingSoon';
}
