/**
 * Account settings decisions (pure; covered by profile.test.ts).
 */
import type { EmailOptIns, PaymentsResponse } from '@/api/accountTypes';
import type { Lang } from '@/content/types';

/**
 * The account language follows the app: when the app language differs from the account's
 * preferred language (signed in), the app sends its language (e-mails then match the app).
 * Returns the language to PATCH, or null when nothing needs to change.
 */
export function languageToSync(signedIn: boolean, appLang: Lang, accountLang: string | null | undefined): Lang | null {
  if (!signedIn) return null;
  return accountLang === appLang ? null : appLang;
}

export const EMAIL_OPT_INS: (keyof EmailOptIns)[] = ['weeklyImpulse', 'monthlyMessage', 'annualReading', 'lunarEvents', 'dailyHoroscope'];

/** How the subscription is managed: in a store (link to its settings), on the website (text only), or granted. */
export type ManageWay = 'app_store' | 'play_store' | 'website' | 'granted' | null;

export function manageWay(subscription: PaymentsResponse['subscription']): ManageWay {
  if (!subscription) return null;
  if (subscription.source === 'app_store' || subscription.source === 'play_store') return subscription.source;
  if (subscription.source === 'manual_grant') return 'granted';
  return 'website';
}

/** Plan name key of a payment row (the website's productKey) → our text key. */
export function planKey(productKey: string | null): 'yearly' | 'monthly' | 'trial' | 'single' {
  if (productKey === 'dashboard.yearlyPlan') return 'yearly';
  if (productKey === 'dashboard.monthlyPlan') return 'monthly';
  if (productKey === 'dashboard.trialPlan') return 'trial';
  return 'single';
}

/** Formats an amount in minor units ("7490", "eur") in the UI language. */
export function formatAmount(amount: number, currency: string, lang: Lang): string {
  try {
    return new Intl.NumberFormat(lang, { style: 'currency', currency: currency.toUpperCase() }).format(amount / 100);
  } catch {
    return `${(amount / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
}
