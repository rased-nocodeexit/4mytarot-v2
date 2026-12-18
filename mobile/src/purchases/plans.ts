/**
 * Store plans as the paywall shows them (pure; the RevenueCat SDK is in client.ts). Prices,
 * periods and introductory offers always come from the store (localised strings), never from
 * the app.
 */
import type { MeResponse } from '@/api/types';

export type PlanPeriod = 'week' | 'month' | 'quarter' | 'halfYear' | 'year' | 'other';

export interface Plan {
  /** Package identifier in the RevenueCat offering. */
  id: string;
  /** Store product id (premium_monthly, premium_yearly, …). */
  productId: string;
  period: PlanPeriod;
  /** Localised price of one period, e.g. "9,99 €". */
  price: string;
  /** Localised monthly equivalent for longer periods (store-computed), else null. */
  pricePerMonth: string | null;
  /** Free trial or introductory price from the store, if this account may use it. */
  intro: { free: boolean; price: string; period: PlanPeriod; count: number } | null;
}

/** Minimal shape of a RevenueCat package (react-native-purchases PurchasesPackage). */
export interface PackageLike {
  identifier: string;
  packageType: string;
  product: {
    identifier: string;
    priceString: string;
    pricePerMonthString?: string | null;
    subscriptionPeriod?: string | null;
    introPrice?: { price: number; priceString: string; periodUnit: string; periodNumberOfUnits: number; cycles: number } | null;
  };
}

/** ISO 8601 period ("P1M", "P1Y", "P3M", "P6M", "P1W", "P7D") or RevenueCat package type. */
export function periodOf(isoPeriod: string | null | undefined, packageType?: string): PlanPeriod {
  const m = /^P(\d+)([DWMY])$/.exec(isoPeriod ?? '');
  if (m) {
    const n = Number(m[1]);
    const unit = m[2];
    if ((unit === 'W' && n === 1) || (unit === 'D' && n === 7)) return 'week';
    if (unit === 'M' && n === 1) return 'month';
    if (unit === 'M' && n === 3) return 'quarter';
    if (unit === 'M' && n === 6) return 'halfYear';
    if ((unit === 'Y' && n === 1) || (unit === 'M' && n === 12)) return 'year';
    return 'other';
  }
  switch (packageType) {
    case 'WEEKLY':
      return 'week';
    case 'MONTHLY':
      return 'month';
    case 'THREE_MONTH':
      return 'quarter';
    case 'SIX_MONTH':
      return 'halfYear';
    case 'ANNUAL':
      return 'year';
    default:
      return 'other';
  }
}

const unitPeriod = (unit: string, n: number): PlanPeriod => periodOf(`P${n}${unit.charAt(0).toUpperCase()}`);

const ORDER: PlanPeriod[] = ['year', 'halfYear', 'quarter', 'month', 'week', 'other'];

/** The plans of an offering, longest period first; lifetime / one-time products are left out. */
export function plansFrom(packages: readonly PackageLike[]): Plan[] {
  return packages
    .filter((p) => p.product.subscriptionPeriod || ['WEEKLY', 'MONTHLY', 'THREE_MONTH', 'SIX_MONTH', 'ANNUAL'].includes(p.packageType))
    .map((p): Plan => {
      const period = periodOf(p.product.subscriptionPeriod, p.packageType);
      const intro = p.product.introPrice;
      return {
        id: p.identifier,
        productId: p.product.identifier,
        period,
        price: p.product.priceString,
        pricePerMonth: period === 'year' || period === 'halfYear' || period === 'quarter' ? (p.product.pricePerMonthString ?? null) : null,
        intro: intro
          ? {
              free: intro.price === 0,
              price: intro.priceString,
              period: unitPeriod(intro.periodUnit, intro.periodNumberOfUnits),
              count: Math.max(1, intro.cycles),
            }
          : null,
      };
    })
    .sort((a, b) => ORDER.indexOf(a.period) - ORDER.indexOf(b.period));
}

/** True when a RevenueCat error means the user closed the store sheet. */
export function isCancelled(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { userCancelled?: boolean | null; code?: string | number };
  return e.userCancelled === true || e.code === '1' || e.code === 1 || e.code === 'PURCHASE_CANCELLED_ERROR';
}

export type PremiumWait = 'premium' | 'timeout' | 'signedOut';

/**
 * After a purchase: re-reads /api/me until the server shows premium (the RevenueCat webhook
 * normally arrives within seconds) or the time is up.
 */
export async function waitForPremium(
  fetchMe: () => Promise<MeResponse | null>,
  options: { intervalMs?: number; timeoutMs?: number; sleep?: (ms: number) => Promise<void>; now?: () => number } = {},
): Promise<PremiumWait> {
  const interval = options.intervalMs ?? 2000;
  const timeout = options.timeoutMs ?? 60_000;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const now = options.now ?? Date.now;
  const end = now() + timeout;
  for (;;) {
    const me = await fetchMe();
    if (me?.status === 'anonymous') return 'signedOut';
    if (me?.status === 'authenticated' && me.entitlements.premium) return 'premium';
    if (now() + interval > end) return 'timeout';
    await sleep(interval);
  }
}
