/**
 * OpenAI (ChatGPT Ads) conversion tracking: values shared by the browser pixel and the
 * server-side Conversions API. Docs: https://developers.openai.com/ads/measurement-pixel,
 * /ads/conversions-api, /ads/supported-events.
 *
 * Events (agreed with the owner, Dec 2026):
 *   - subscription_created (data type plan_enrollment): the first PAID subscription
 *     checkout (trial fee EUR 1.99 = 199 cents, or the first monthly / yearly payment). Sent
 *     by the browser (success page) AND the server (Stripe webhook) with the SAME event id —
 *     the Stripe Checkout Session id — so OpenAI counts it once.
 *   - subscription_renewed (custom event): every later paid subscription invoice
 *     (billing_reason subscription_cycle), server only.
 * Nothing is sent without the visitor's *marketing* consent from the cookie banner, and
 * no Tarot question, reading, birth data, name or e-mail is ever part of an event.
 */

/** Public pixel id (not a secret); NEXT_PUBLIC_OPENAI_PIXEL_ID overrides it. */
export const OPENAI_PIXEL_ID = process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID || 'DVy7e8TwRxS3XLZcmg7j4P'

export const OPENAI_PIXEL_SCRIPT = 'https://bzrcdn.openai.com/sdk/oaiq.min.js'

export const SUBSCRIPTION_CREATED = 'subscription_created'
export const SUBSCRIPTION_RENEWED = 'subscription_renewed'

/** Stripe metadata keys that carry the consent and the click / browser ids through checkout. */
export const META = { consent: 'oai_consent', oppref: 'oai_oppref', obref: 'oai_obref' } as const

/** First-party cookies the pixel writes (only after consent). */
export const OPPREF_COOKIE = '__oppref'
export const OBREF_COOKIE = '__obref'

/** Stripe metadata values are capped at 500 characters; ids are opaque, so only trim/cap. */
export function cleanRef(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const v = value.trim()
  return v && v.length <= 500 && !/[\u0000-\u001f]/.test(v) ? v : null
}

/** The shared browser/server event id of the first paid subscription checkout. */
export const subscriptionCreatedEventId = (checkoutSessionId: string) => checkoutSessionId

/** Plan types that are subscriptions (the single premium reading is not). */
export const SUBSCRIPTION_PLANS = new Set(['trial', 'monthly', 'yearly'])
