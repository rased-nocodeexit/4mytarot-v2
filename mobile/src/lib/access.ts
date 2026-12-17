/**
 * Who may open which spread in the app: the website's rules (canUseLayout(accessFrom(…)) in
 * src/features/reading/logic.ts and POST /api/readings/unlock in unlock.ts), applied to the
 * entitlements of GET /api/me.
 *
 * - free spreads: everyone;
 * - premium spreads: a subscription (Stripe, App Store, Google Play or an admin grant) or an
 *   unused single-reading credit from the website;
 * - subscription-only spreads (Decision Mirror): a subscription.
 *
 * A credit opens exactly one reading: the server uses it up when the app asks POST
 * /api/readings/unlock for that reading (as the website's result page does). With a
 * subscription nothing is used up, so the app does not ask then.
 */
import type { Entitlements } from '@/api/types';
import type { ContentSpread } from '@/content/types';

export type SpreadAccess =
  | { open: true; via: 'free' | 'subscription' | 'credit' }
  | { open: false; needs: 'premium' | 'subscription' };

export function spreadAccess(spread: Pick<ContentSpread, 'access' | 'subscriptionOnly'>, entitlements: Entitlements | null): SpreadAccess {
  if (spread.access === 'free') return { open: true, via: 'free' };
  const subscription = Boolean(entitlements?.subscription);
  if (spread.subscriptionOnly) return subscription ? { open: true, via: 'subscription' } : { open: false, needs: 'subscription' };
  if (subscription) return { open: true, via: 'subscription' };
  if ((entitlements?.singleReadings ?? 0) > 0) return { open: true, via: 'credit' };
  return { open: false, needs: 'premium' };
}

/** A key for POST /api/readings/unlock: one per drawn reading (^[A-Za-z0-9_-]{16,64}$). */
export function unlockKey(random: () => number = Math.random): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let key = 'app-';
  for (let i = 0; i < 28; i++) key += chars[Math.floor(random() * chars.length)];
  return key;
}
