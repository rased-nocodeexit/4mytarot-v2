/**
 * Partner area logic (pure, tested in partner.test.ts): the website's application rules
 * (src/features/partner/signup.ts preparePartnerRequest + partnerRegisterSchema), label keys,
 * money and date formatting of the partner portal (src/features/affiliate/portal/format.ts),
 * filters and totals of the commission and credit-note lists.
 */
import type { ApiUser } from '@/api/types';
import type { PartnerCommission, PartnerRegisterBody, PartnerStatement, PromoteTarget } from '@/api/partnerTypes';
import type { Lang } from '@/content/types';
import type { StringKey } from '@/i18n/types';

export const isPartnerUser = (user: Pick<ApiUser, 'roles'> | null | undefined) => !!user?.roles?.includes('partner');

// ---- Application form ----

export interface PartnerForm {
  firstName: string;
  lastName: string;
  company: string;
  address: string;
  country: string;
  email: string;
  iban: string;
  paypalEmail: string;
  socialMediaLink: string;
  termsAccepted: boolean;
  taxConfirmed: boolean;
}

export type PartnerTextField = Exclude<keyof PartnerForm, 'termsAccepted' | 'taxConfirmed'>;

export const EMPTY_PARTNER_FORM: PartnerForm = {
  firstName: '',
  lastName: '',
  company: '',
  address: '',
  country: '',
  email: '',
  iban: '',
  paypalEmail: '',
  socialMediaLink: '',
  termsAccepted: false,
  taxConfirmed: false,
};

/** The website's limits (partnerRegisterSchema, partner portal PATCH). */
export const PARTNER_LIMITS: Record<PartnerTextField, number> = {
  firstName: 80,
  lastName: 80,
  company: 120,
  address: 300,
  country: 80,
  email: 254,
  iban: 40,
  paypalEmail: 200,
  socialMediaLink: 300,
};

export const REQUIRED_FIELDS = ['firstName', 'lastName', 'address', 'country', 'email'] as const;

/** Same e-mail rule as the website (v1 edge function). */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (value: string) => EMAIL_RE.test(value.trim());

export type PartnerFormProblem = 'required' | 'payoutRequired' | 'confirmRequired' | 'invalidEmail';

/** Required fields left empty or (e-mail fields) not an address, for the field errors. */
export function invalidFields(form: PartnerForm): PartnerTextField[] {
  const out: PartnerTextField[] = REQUIRED_FIELDS.filter((f) => !form[f].trim());
  if (form.email.trim() && !isEmail(form.email)) out.push('email');
  if (form.paypalEmail.trim() && !isEmail(form.paypalEmail)) out.push('paypalEmail');
  return out;
}

/**
 * The first problem in the website's order (preparePartnerRequest: required → payout →
 * confirmations → schema, where a malformed e-mail or PayPal address is 'invalidEmail'), or null.
 */
export function partnerFormProblem(form: PartnerForm): PartnerFormProblem | null {
  if (REQUIRED_FIELDS.some((f) => !form[f].trim())) return 'required';
  if (!form.iban.trim() && !form.paypalEmail.trim()) return 'payoutRequired';
  if (!form.termsAccepted || !form.taxConfirmed) return 'confirmRequired';
  if (!isEmail(form.email) || (form.paypalEmail.trim() && !isEmail(form.paypalEmail))) return 'invalidEmail';
  return null;
}

const optional = (value: string) => (value.trim() === '' ? null : value.trim());

/** The request body, as the website's schema would send it (trimmed, '' → null, IBAN without spaces). */
export function partnerRegisterBody(form: PartnerForm, locale: Lang): PartnerRegisterBody {
  const iban = optional(form.iban);
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    company: optional(form.company),
    address: form.address.trim(),
    country: form.country.trim(),
    email: form.email.trim().toLowerCase(),
    iban: iban === null ? null : iban.replace(/\s+/g, ''),
    paypalEmail: optional(form.paypalEmail),
    socialMediaLink: optional(form.socialMediaLink),
    termsAccepted: true,
    taxConfirmed: true,
    locale,
  };
}

/** Message of a failed application (string keys under partner.signup / partner.app). */
export function registerErrorKeys(serverCode: string | null, code: string): { title: StringKey; body?: StringKey } {
  if (serverCode === 'already_registered') return { title: 'partner.signup.alreadyTitle', body: 'partner.signup.alreadyBody' };
  if (serverCode === 'email_exists') return { title: 'partner.signup.emailExistsTitle', body: 'partner.signup.emailExistsBody' };
  if (serverCode === 'payout_method_required') return { title: 'partner.signup.payoutRequired' };
  if (serverCode === 'confirmations_required') return { title: 'partner.signup.confirmRequired' };
  if (serverCode === 'invalid_paypal_email' || serverCode === 'invalid_fields') return { title: 'partner.signup.required' };
  if (code === 'rate_limited') return { title: 'partner.app.rateLimited' };
  if (code === 'offline' || code === 'network' || code === 'timeout') return { title: `errors.${code}` as StringKey };
  return { title: 'partner.signup.genericError' };
}

// ---- Labels ----

export const COMMISSION_TYPES = ['trial', 'monthly', 'annual', 'upgrade', 'refund_adjustment'] as const;
export const COMMISSION_STATUSES = ['pending', 'released', 'settled', 'reversed'] as const;

const TYPE_KEYS: Record<string, StringKey> = {
  trial: 'partner.commissions.typeTrial',
  monthly: 'partner.commissions.typeMonthly',
  annual: 'partner.commissions.typeAnnual',
  upgrade: 'partner.commissions.typeUpgrade',
  refund_adjustment: 'partner.commissions.typeAdjustment',
};
/** The website stores v1 "cancelled" as "reversed". */
const STATUS_KEYS: Record<string, StringKey> = {
  pending: 'partner.commissions.statusPending',
  released: 'partner.commissions.statusReleased',
  settled: 'partner.commissions.statusSettled',
  reversed: 'partner.commissions.statusCancelled',
};

export const commissionTypeKey = (type: string) => TYPE_KEYS[type] ?? null;
export const commissionStatusKey = (status: string) => STATUS_KEYS[status] ?? null;

/** Badge tone of a commission status (website commissionStatusClass). */
export function commissionTone(status: string): 'success' | 'danger' | 'neutral' | 'free' {
  if (status === 'released') return 'success';
  if (status === 'reversed') return 'danger';
  if (status === 'settled') return 'free';
  return 'neutral';
}

export const statementStatusKey = (status: string): StringKey => (status === 'paid' ? 'partner.statements.statusPaid' : 'partner.statements.statusOpen');
export const partnerStatusKey = (status: string) => (['pending', 'approved', 'rejected', 'paused'].includes(status) ? (`partner.status.${status}` as StringKey) : null);

export const PROMOTE_TARGET_KEYS: Record<PromoteTarget, StringKey> = {
  home: 'partner.promote.targetHome',
  dailyCard: 'partner.promote.targetDailyCard',
  reading: 'partner.promote.targetReading',
  horoscopesOverview: 'partner.promote.targetHoroscopes',
};

// ---- Formatting (the website's locale tags and time zone) ----

const TAGS: Record<Lang, string> = { de: 'de-DE', en: 'en-US', es: 'es-ES', it: 'it-IT', fr: 'fr-FR', tr: 'tr-TR' };
export const localeTag = (lang: Lang) => TAGS[lang] ?? 'de-DE';

/** Cents → "4,70 €" in the app language. */
export const formatEur = (cents: number, lang: Lang) => new Intl.NumberFormat(localeTag(lang), { style: 'currency', currency: 'EUR' }).format(cents / 100);

export function formatDate(value: string | null | undefined, lang: Lang): string {
  if (!value) return '—';
  const d = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString(localeTag(lang), { timeZone: 'Europe/Zurich' });
}

/** "2026-10" → "Oct" (chart) or "October 2026" (long). */
export function formatMonth(month: string, lang: Lang, long = false): string {
  const [y, m] = month.split('-').map(Number);
  if (!y || !m) return month;
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(localeTag(lang), long ? { month: 'long', year: 'numeric', timeZone: 'UTC' } : { month: 'short', timeZone: 'UTC' });
}

// ---- Lists ----

export type Filter<T extends string> = T | 'all';

export function filterCommissions(rows: PartnerCommission[], type: Filter<string>, status: Filter<string>): PartnerCommission[] {
  return rows.filter((c) => (type === 'all' || c.type === type) && (status === 'all' || c.status === status));
}

/** Sum of the shown commissions without reversed ones (website total). */
export const commissionTotal = (rows: Pick<PartnerCommission, 'status' | 'commission'>[]) =>
  rows.filter((c) => c.status !== 'reversed').reduce((sum, c) => sum + c.commission, 0);

export const statementSum = (rows: Pick<PartnerStatement, 'status' | 'total'>[], status: 'paid' | 'open') =>
  rows.filter((s) => s.status === status).reduce((sum, s) => sum + s.total, 0);

/** A file name the share sheet can show: the credit-note number, safe characters only. */
export const statementFileName = (s: Pick<PartnerStatement, 'creditNoteNumber' | 'id'>) =>
  `${(s.creditNoteNumber || s.id).replace(/[^\w.-]/g, '_')}.pdf`;

/** Bar heights (0–1) of the monthly chart; a non-zero month is at least 3 % (website). */
export function chartHeights(values: number[]): number[] {
  const max = Math.max(0, ...values);
  if (max <= 0) return values.map(() => 0);
  return values.map((v) => (v === 0 ? 0 : Math.max(v / max, 0.03)));
}

/** The conversion mix (trials, monthly, annual) as shares of their sum. */
export function mixShares(stats: { trials: number; monthly: number; annual: number }): { key: 'trials' | 'monthly' | 'annual'; value: number; share: number }[] {
  const total = stats.trials + stats.monthly + stats.annual;
  return (['trials', 'monthly', 'annual'] as const).map((key) => ({ key, value: stats[key], share: total ? stats[key] / total : 0 }));
}
