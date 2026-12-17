import type { Entitlements, MeResponse } from '@/api/types';
import { googleSignInAvailable, revenueCatKey } from '@/config';
import { initialContent } from '@/content/store';
import { spreadAccess, unlockKey } from '@/lib/access';
import { isCancelled, periodOf, plansFrom, waitForPremium, type PackageLike } from '@/purchases/plans';

const ent = (over: Partial<Entitlements> = {}): Entitlements => ({
  subscription: false,
  subscriptionType: null,
  singleReadings: 0,
  premiumReadings: 0,
  premium: false,
  ...over,
});

const FREE = { access: 'free' as const, subscriptionOnly: false };
const PREMIUM = { access: 'premium' as const, subscriptionOnly: false };
const SUB_ONLY = { access: 'premium' as const, subscriptionOnly: true };

describe('premium unlock rules (the website: canUseLayout(accessFrom(entitlements)))', () => {
  it('opens free spreads for everyone, signed out too', () => {
    expect(spreadAccess(FREE, null)).toEqual({ open: true, via: 'free' });
  });

  it('keeps premium spreads closed without premium', () => {
    expect(spreadAccess(PREMIUM, null)).toEqual({ open: false, needs: 'premium' });
    expect(spreadAccess(PREMIUM, ent())).toEqual({ open: false, needs: 'premium' });
    expect(spreadAccess(SUB_ONLY, ent())).toEqual({ open: false, needs: 'subscription' });
  });

  it('opens every premium spread with a subscription (website, store or admin grant)', () => {
    const sub = ent({ subscription: true, subscriptionType: 'yearly', premium: true });
    expect(spreadAccess(PREMIUM, sub)).toEqual({ open: true, via: 'subscription' });
    expect(spreadAccess(SUB_ONLY, sub)).toEqual({ open: true, via: 'subscription' });
  });

  it('opens premium spreads with a single-reading credit, but not subscription-only ones', () => {
    const credit = ent({ singleReadings: 2, premium: true });
    expect(spreadAccess(PREMIUM, credit)).toEqual({ open: true, via: 'credit' });
    expect(spreadAccess(SUB_ONLY, credit)).toEqual({ open: false, needs: 'subscription' });
  });

  it('matches the bundled spreads: Decision Mirror needs a subscription, basic is free', () => {
    const spreads = initialContent('en').spreads;
    const byId = (id: string) => spreads.find((s) => s.id === id)!;
    const credit = ent({ singleReadings: 1, premium: true });
    expect(spreadAccess(byId('basic'), null).open).toBe(true);
    expect(spreadAccess(byId('celticCross10'), credit)).toEqual({ open: true, via: 'credit' });
    expect(spreadAccess(byId('decisionMirror'), credit).open).toBe(false);
  });

  it('makes unlock keys the server accepts', () => {
    const key = unlockKey();
    expect(key).toMatch(/^[A-Za-z0-9_-]{16,64}$/);
    expect(unlockKey()).not.toBe(key);
  });
});

describe('feature flags', () => {
  it('shows Google sign-in only with the web client and the platform client', () => {
    const all = { web: 'w', ios: 'i', android: 'a' };
    expect(googleSignInAvailable('ios', all)).toBe(true);
    expect(googleSignInAvailable('android', all)).toBe(true);
    expect(googleSignInAvailable('ios', { web: 'w', android: 'a' })).toBe(false);
    expect(googleSignInAvailable('android', { web: 'w', ios: 'i' })).toBe(false);
    expect(googleSignInAvailable('ios', { ios: 'i', android: 'a' })).toBe(false);
    expect(googleSignInAvailable('web', all)).toBe(false);
  });

  it('enables purchases only with the RevenueCat key of the platform', () => {
    expect(revenueCatKey('ios', { ios: 'appl_x', android: 'goog_y' })).toBe('appl_x');
    expect(revenueCatKey('android', { ios: 'appl_x', android: 'goog_y' })).toBe('goog_y');
    expect(revenueCatKey('android', { ios: 'appl_x' })).toBeNull();
    expect(revenueCatKey('ios', { ios: '' })).toBeNull();
    expect(revenueCatKey('web', { ios: 'appl_x', android: 'goog_y' })).toBeNull();
  });
});

describe('paywall plans', () => {
  const pkg = (identifier: string, packageType: string, product: Partial<PackageLike['product']>): PackageLike => ({
    identifier,
    packageType,
    product: { identifier: identifier.replace('$rc_', 'premium_'), priceString: '1 €', ...product },
  });

  it('reads store periods', () => {
    expect(periodOf('P1M')).toBe('month');
    expect(periodOf('P1Y')).toBe('year');
    expect(periodOf('P12M')).toBe('year');
    expect(periodOf('P1W')).toBe('week');
    expect(periodOf('P7D')).toBe('week');
    expect(periodOf('P6M')).toBe('halfYear');
    expect(periodOf(null, 'ANNUAL')).toBe('year');
    expect(periodOf(undefined, 'CUSTOM')).toBe('other');
  });

  it('shows store prices, longest period first, without one-time products', () => {
    const plans = plansFrom([
      pkg('$rc_monthly', 'MONTHLY', { priceString: '7,99 €', subscriptionPeriod: 'P1M' }),
      pkg('$rc_lifetime', 'LIFETIME', { priceString: '99 €', subscriptionPeriod: null }),
      pkg('$rc_annual', 'ANNUAL', {
        priceString: '59,99 €',
        pricePerMonthString: '5,00 €',
        subscriptionPeriod: 'P1Y',
        introPrice: { price: 0, priceString: '0 €', periodUnit: 'WEEK', periodNumberOfUnits: 1, cycles: 1 },
      }),
    ]);
    expect(plans.map((p) => p.id)).toEqual(['$rc_annual', '$rc_monthly']);
    expect(plans[0]).toMatchObject({ period: 'year', price: '59,99 €', pricePerMonth: '5,00 €', intro: { free: true, period: 'week', count: 1 } });
    // A monthly plan never shows a "per month" equivalent of itself.
    expect(plans[1]).toMatchObject({ period: 'month', price: '7,99 €', pricePerMonth: null, intro: null });
  });

  it('recognises a cancelled store sheet', () => {
    expect(isCancelled({ userCancelled: true })).toBe(true);
    expect(isCancelled({ code: '1' })).toBe(true);
    expect(isCancelled({ code: '2', userCancelled: false })).toBe(false);
    expect(isCancelled(new Error('x'))).toBe(false);
  });
});

describe('after a purchase: waiting for the server', () => {
  const me = (premium: boolean): MeResponse => ({
    status: 'authenticated',
    user: { id: 'u', email: 'a@b.c', displayName: null },
    entitlements: ent({ premium, subscription: premium }),
  });
  const clock = () => {
    let t = 0;
    return { now: () => t, sleep: async (ms: number) => void (t += ms) };
  };

  it('polls /api/me until premium arrives (the RevenueCat webhook)', async () => {
    const answers = [me(false), null, me(false), me(true)];
    let call = 0;
    const fetchMe = jest.fn(async () => (call < answers.length ? answers[call++] : me(true)));
    const c = clock();
    await expect(waitForPremium(fetchMe, { intervalMs: 2000, timeoutMs: 60_000, ...c })).resolves.toBe('premium');
    expect(fetchMe).toHaveBeenCalledTimes(4);
  });

  it('gives up after the timeout with a message instead of spinning forever', async () => {
    const fetchMe = jest.fn(async () => me(false));
    const c = clock();
    await expect(waitForPremium(fetchMe, { intervalMs: 2000, timeoutMs: 10_000, ...c })).resolves.toBe('timeout');
    expect(fetchMe.mock.calls.length).toBeLessThanOrEqual(6);
  });

  it('stops when the session has ended', async () => {
    const c = clock();
    const anonymous: MeResponse = { status: 'anonymous', user: null, entitlements: ent() };
    await expect(waitForPremium(async () => anonymous, c)).resolves.toBe('signedOut');
  });
});
