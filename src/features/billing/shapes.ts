/**
 * Readers for the parts of Stripe payloads whose shape changed between API versions
 * (port of v1 supabase/functions/common/stripeShapes.ts, extended for the newer ones).
 *
 * A webhook payload is serialised with the API version configured on the Stripe
 * endpoint, not the one the SDK pins, so every reader accepts the old and the new shape:
 *   - 2025-03-31.basil moved current_period_* onto the subscription item and the
 *     invoice's subscription under parent.subscription_details;
 *   - newer versions dropped invoice.payment_intent / invoice.charge in favour of
 *     invoice.payments, and charge.invoice.
 * Dependency-free (no Stripe SDK types) so it can be unit-tested with fixtures.
 */
export type Obj = Record<string, unknown>

export const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Nested property access: get(o, 'items', 'data', 0, 'price'). */
export function get(o: unknown, ...path: (string | number)[]): unknown {
  let cur: unknown = o
  for (const key of path) {
    if (Array.isArray(cur) && typeof key === 'number') cur = cur[key]
    else if (isObj(cur)) cur = cur[key as string]
    else return undefined
  }
  return cur
}

export const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null)
export const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** Stripe ids arrive either as a bare id or (when expanded) as an object. */
export function idOf(value: unknown): string | null {
  if (typeof value === 'string') return value || null
  if (isObj(value) && typeof value.id === 'string') return value.id || null
  return null
}

export function metadata(o: unknown): Record<string, string> {
  const m = get(o, 'metadata')
  if (!isObj(m)) return {}
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(m)) if (typeof v === 'string') out[k] = v
  return out
}

export interface Period {
  start: number | null
  end: number | null
}

/** Billing period, from the subscription item (2025+) or the subscription itself (legacy). */
export function readPeriod(subscription: unknown): Period {
  const item = get(subscription, 'items', 'data', 0)
  return {
    start: num(get(item, 'current_period_start')) ?? num(get(subscription, 'current_period_start')),
    end: num(get(item, 'current_period_end')) ?? num(get(subscription, 'current_period_end')),
  }
}

/** Price id + product id of the subscription's first item. */
export function readSubscriptionPrice(subscription: unknown): { priceId: string | null; productId: string | null } {
  const price = get(subscription, 'items', 'data', 0, 'price')
  return { priceId: idOf(price), productId: idOf(get(price, 'product')) }
}

/** The subscription an invoice belongs to, or null for a one-off invoice. */
export function readInvoiceSubscriptionId(invoice: unknown): string | null {
  return idOf(get(invoice, 'subscription')) ?? idOf(get(invoice, 'parent', 'subscription_details', 'subscription'))
}

/** Metadata of the invoice's subscription (create-checkout writes plan_type there). */
export function readInvoiceSubscriptionMetadata(invoice: unknown): Record<string, string> {
  const a = get(invoice, 'subscription_details')
  const b = get(invoice, 'parent', 'subscription_details')
  return { ...metadata(b), ...metadata(a) }
}

/** Payment intent of an invoice: invoice.payment_intent (legacy) or invoice.payments (newer). */
export function readInvoicePaymentIntent(invoice: unknown): string | null {
  const legacy = idOf(get(invoice, 'payment_intent'))
  if (legacy) return legacy
  const payments = get(invoice, 'payments', 'data')
  if (Array.isArray(payments)) {
    for (const p of payments) {
      const pi = idOf(get(p, 'payment', 'payment_intent'))
      if (pi) return pi
    }
  }
  return null
}

export function readInvoiceChargeId(invoice: unknown): string | null {
  const legacy = idOf(get(invoice, 'charge'))
  if (legacy) return legacy
  const payments = get(invoice, 'payments', 'data')
  if (Array.isArray(payments)) {
    for (const p of payments) {
      const ch = idOf(get(p, 'payment', 'charge'))
      if (ch) return ch
    }
  }
  return null
}

/** Invoice a charge paid: charge.invoice (legacy) or the payment record's invoice. */
export function readChargeInvoiceId(charge: unknown): string | null {
  return idOf(get(charge, 'invoice')) ?? idOf(get(charge, 'payment_details', 'invoice'))
}

export function toDate(unix: number | null | undefined): Date | null {
  return typeof unix === 'number' && unix > 0 ? new Date(unix * 1000) : null
}

/**
 * Purchases dedupe key of a subscription invoice (v1 PURCHASE_KEY_NOTE): the invoice id is
 * stored in `stripePaymentIntentId`, which every writer (webhook, verify-checkout, the trial
 * reconciler) uses, so a payment can never be counted twice between them. One-time payments
 * store `pi_…`, subscription invoices `in_…`.
 */
export const purchaseKeyForInvoice = (invoiceId: string) => invoiceId

/** A conversion e-mail is only worth sending while the conversion is still news. */
export const CONVERSION_EMAIL_MAX_AGE_SECONDS = 7 * 24 * 60 * 60

/** Should we tell this customer their trial just became a paid subscription? (v1) */
export function shouldSendConversionEmail(status: string, trialEnd: number | null, nowSeconds: number): boolean {
  if (status !== 'active') return false
  if (!trialEnd || trialEnd > nowSeconds) return false
  return nowSeconds - trialEnd <= CONVERSION_EMAIL_MAX_AGE_SECONDS
}

/** Newest refund on a charge; falls back to the cumulative amount (v1 latestRefundId). */
export function latestRefundId(charge: unknown): string {
  const list = get(charge, 'refunds', 'data')
  if (Array.isArray(list) && list.length > 0) {
    const newest = list.reduce((a: unknown, b: unknown) => ((num(get(b, 'created')) ?? 0) > (num(get(a, 'created')) ?? 0) ? b : a))
    const id = str(get(newest, 'id'))
    if (id) return id
  }
  return `amt${num(get(charge, 'amount_refunded')) ?? 0}`
}
