/**
 * Pure affiliate commission maths (port of v1 supabase/functions/common/affiliateCalc.ts).
 * Dependency-free so it can be unit-tested. MongoDB stores money as integer cents; the
 * EUR helpers keep v1's exact rounding and the cents helpers wrap them.
 *
 * Product → tier classification is NOT duplicated here: PRODUCT_TIERS / classifyProduct in
 * src/server/entitlements.ts is the single product map.
 */

// --- Business constants (v1) ---------------------------------------------------
export const FLAT_FEE_RATE = 0.05 // 5 % flat deduction
export const COMMISSION_RATE = 0.5 // 50 % of the remainder
export const RELEASE_DAYS = 20 // refund window before a commission releases
export const UPGRADE_WINDOW_DAYS = 45 // monthly→annual upgrade still commissionable
export const MIN_PAYOUT_EUR = 10 // statements below this roll to next month
export const MIN_PAYOUT_CENTS = MIN_PAYOUT_EUR * 100
/** Customer discount of a partner code (v1 admin-partner-actions created 20 % coupons). */
export const PARTNER_DISCOUNT_PERCENT = 20

export type CommissionType = 'trial' | 'monthly' | 'annual' | 'upgrade' | 'refund_adjustment'
export const COMMISSION_TYPES: CommissionType[] = ['trial', 'monthly', 'annual', 'upgrade', 'refund_adjustment']
/** v1 "cancelled" is stored as "reversed" (v2 schema enum). */
export type CommissionStatus = 'pending' | 'released' | 'settled' | 'reversed'
export const COMMISSION_STATUSES: CommissionStatus[] = ['pending', 'released', 'settled', 'reversed']

/** Round to 2 decimals (EUR cents), avoiding binary float drift. */
export function roundEur(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function centsToEur(cents: number): number {
  return roundEur((cents || 0) / 100)
}

export function eurToCents(eur: number): number {
  return Math.round(roundEur(eur) * 100)
}

/** commission = gross × (1 − 5 %) × 50 %. */
export function computeCommissionEur(grossEur: number): number {
  return roundEur(grossEur * (1 - FLAT_FEE_RATE) * COMMISSION_RATE)
}

/** Same rule on integer cents (gross cents → commission cents, v1 rounding). */
export function computeCommissionCents(grossCents: number): number {
  return eurToCents(computeCommissionEur(centsToEur(grossCents)))
}

export function releaseDateFrom(payment: Date): Date {
  const d = new Date(payment.getTime())
  d.setUTCDate(d.getUTCDate() + RELEASE_DAYS)
  return d
}

/**
 * Decide the commission type for a subscription invoice, and whether to skip it.
 *
 * Enforces "no recurring": at most one commission per subscription tier per customer.
 * A yearly tier is covered by EITHER a direct 'annual' OR an 'upgrade', so a later
 * yearly renewal (which otherwise looks like a first 'annual') is skipped.
 *
 * The trial plan bills through the MONTHLY product, so its €1.99 fee invoice
 * (billing_reason 'subscription_create' while trialing) must not use the one-per-customer
 * 'monthly' slot: that slot belongs to the first real post-trial charge.
 */
export function decideInvoiceCommission(params: {
  tier: 'monthly' | 'yearly'
  billingReason: string
  existingTypes: string[]
  monthlyWithinUpgradeWindow: boolean
  isTrialSubscription?: boolean
}): { type: 'monthly' | 'annual' | 'upgrade'; skip: boolean } {
  const { tier, billingReason, existingTypes, monthlyWithinUpgradeWindow, isTrialSubscription } = params
  const has = (t: string) => existingTypes.includes(t)

  if (tier === 'yearly') {
    const type = billingReason === 'subscription_update' && monthlyWithinUpgradeWindow ? 'upgrade' : 'annual'
    return { type, skip: has('annual') || has('upgrade') }
  }

  const isTrialFeeInvoice = billingReason === 'subscription_create' && (isTrialSubscription === true || has('trial'))
  return { type: 'monthly', skip: has('monthly') || isTrialFeeInvoice }
}

/** Settlement period label and cutoff for a run on `now` (v1: start of the 25th, UTC). */
export function settlementWindow(now: Date): { period: string; cutoff: Date } {
  const y = now.getUTCFullYear()
  const m = now.getUTCMonth()
  return { period: `${y}-${String(m + 1).padStart(2, '0')}`, cutoff: new Date(Date.UTC(y, m, 25, 0, 0, 0)) }
}

/** Credit-note number KG-YYYY-NNNNNN (v1 next_credit_note_number()). */
export function formatCreditNoteNumber(year: number, seq: number): string {
  return `KG-${year}-${String(seq).padStart(6, '0')}`
}

/** Payouts run on the 25th; up to and including the 25th it is this month, after it the next. */
export function nextPayoutDate(now: Date): Date {
  const y = now.getUTCFullYear()
  const m = now.getUTCMonth()
  return now.getUTCDate() <= 25 ? new Date(Date.UTC(y, m, 25)) : new Date(Date.UTC(y, m + 1, 25))
}

/** Partners see who converted, but not the full address (v1 maskEmail). */
export function maskEmail(email: string | null): string {
  if (!email) return '—'
  const [local, domain] = email.split('@')
  if (!domain) return '—'
  return `${local.slice(0, 2)}${'•'.repeat(Math.max(local.length - 2, 1))}@${domain}`
}

/**
 * The mailbox behind an address, for the self-referral check: case, "+tag" sub-addresses,
 * and Gmail's ignored dots / googlemail.com all reach the same inbox.
 */
export function mailboxKey(email: string | null | undefined): string | null {
  const clean = email?.trim().toLowerCase()
  if (!clean) return null
  const at = clean.lastIndexOf('@')
  if (at <= 0 || at === clean.length - 1) return null
  let local = clean.slice(0, at).split('+')[0]
  let domain = clean.slice(at + 1)
  if (domain === 'googlemail.com') domain = 'gmail.com'
  if (domain === 'gmail.com') local = local.replace(/\./g, '')
  return local ? `${local}@${domain}` : null
}

/** v1 slugifyName: strips accents and non-alphanumerics, upper case. */
export function slugifyCode(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
}

/** First candidate of v1 generateUniqueCode: FIRSTNAME (max 10) + "20". */
export function baseCodeFor(firstName: string): string {
  return (slugifyCode(firstName).slice(0, 10) || 'PARTNER') + '20'
}

/**
 * Pro-rating of a refund (v1 recordRefund). `amount_refunded` is cumulative, so the ratio
 * against the charge total composes across successive partial refunds.
 */
export function refundRatio(chargeCents: number, refundedCents: number): number {
  const chargeEur = centsToEur(chargeCents)
  const refundedEur = centsToEur(refundedCents || chargeCents)
  return chargeEur > 0 ? Math.min(1, refundedEur / chargeEur) : 1
}

/** Gross (cents) a commission is still entitled to after a refund of `ratio`. */
export function remainingGrossCents(basisCents: number, ratio: number): number {
  return eurToCents(roundEur(centsToEur(basisCents) * (1 - ratio)))
}
