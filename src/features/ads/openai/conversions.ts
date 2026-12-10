/**
 * OpenAI Conversions API (server half of the ChatGPT Ads tracking, see ./shared.ts).
 * POST https://bzr.openai.com/v1/events?pid=<pixel id>, Authorization: Bearer <key>.
 *
 * The key lives only in the server environment (OPENAI_ADS_CAPI_KEY in shared/.env); without
 * it nothing is sent. OPENAI_ADS_VALIDATE_ONLY=1 makes OpenAI validate without saving (for the
 * verification phase). A failure is logged and swallowed: tracking can never break a payment.
 *
 * Only these fields leave the server: the Stripe session / invoice id as event id, the plan
 * type, the amount in cents, the currency, the click id (oppref) and the pixel's random
 * browser id (obref) — and the last two only when the buyer had given marketing consent.
 */
import { META, OPENAI_PIXEL_ID, SUBSCRIPTION_CREATED, SUBSCRIPTION_RENEWED, SUBSCRIPTION_PLANS, cleanRef, subscriptionCreatedEventId } from './shared'

const ENDPOINT = 'https://bzr.openai.com/v1/events'
const TIMEOUT_MS = 5000

export interface ConversionEvent {
  id: string
  type: string
  timestamp_ms: number
  action_source: 'web' | 'other'
  source_url?: string
  custom_event_name?: string
  oppref?: string
  user?: { obref: string }
  data: { type: 'plan_enrollment' | 'custom'; plan_id: string; amount: number; currency: string }
}

export interface ConversionsPort {
  send(events: ConversionEvent[]): Promise<void>
}

type Meta = Record<string, string | undefined>

/** Attribution fields of an event — only with the marketing consent recorded at checkout. */
function attribution(md: Meta): Pick<ConversionEvent, 'oppref' | 'user'> | null {
  if (md[META.consent] !== '1') return null
  const oppref = cleanRef(md[META.oppref])
  const obref = cleanRef(md[META.obref])
  return { ...(oppref ? { oppref } : {}), ...(obref ? { user: { obref } } : {}) }
}

/**
 * The first paid subscription checkout (trial fee, or first monthly / yearly payment).
 * Null when it must not be sent: no consent, not a subscription, nothing paid.
 */
export function subscriptionCreatedEvent(input: {
  sessionId: string
  planType: string | undefined
  amountCents: number | null
  currency: string | null
  metadata: Meta
  sourceUrl: string
  now: Date
}): ConversionEvent | null {
  const attr = attribution(input.metadata)
  if (!attr || !input.planType || !SUBSCRIPTION_PLANS.has(input.planType)) return null
  if (!input.amountCents || input.amountCents <= 0 || !Number.isInteger(input.amountCents)) return null
  return {
    id: subscriptionCreatedEventId(input.sessionId),
    type: SUBSCRIPTION_CREATED,
    timestamp_ms: input.now.getTime(),
    action_source: 'web',
    source_url: input.sourceUrl,
    ...attr,
    data: { type: 'plan_enrollment', plan_id: input.planType, amount: input.amountCents, currency: (input.currency ?? 'eur').toUpperCase() },
  }
}

/** A later paid period of a subscription (Stripe billing_reason "subscription_cycle"). */
export function subscriptionRenewedEvent(input: {
  invoiceId: string
  billingReason: string | null
  planType: string | undefined
  amountCents: number | null
  currency: string | null
  metadata: Meta
  now: Date
}): ConversionEvent | null {
  if (input.billingReason !== 'subscription_cycle') return null
  const attr = attribution(input.metadata)
  if (!attr || !input.amountCents || input.amountCents <= 0) return null
  return {
    id: `renewal_${input.invoiceId}`,
    type: 'custom',
    custom_event_name: SUBSCRIPTION_RENEWED,
    timestamp_ms: input.now.getTime(),
    action_source: 'other',
    ...attr,
    // The trial's metadata says "trial"; its renewals are the monthly plan.
    data: { type: 'custom', plan_id: input.planType === 'trial' ? 'monthly' : (input.planType ?? 'monthly'), amount: input.amountCents, currency: (input.currency ?? 'eur').toUpperCase() },
  }
}

/** Real sender; null when OPENAI_ADS_CAPI_KEY is not configured. */
export function conversionsFromEnv(env: NodeJS.ProcessEnv = process.env, fetchImpl: typeof fetch = fetch): ConversionsPort | null {
  const key = env.OPENAI_ADS_CAPI_KEY?.trim()
  if (!key) return null
  const pixelId = env.NEXT_PUBLIC_OPENAI_PIXEL_ID || OPENAI_PIXEL_ID
  const validateOnly = env.OPENAI_ADS_VALIDATE_ONLY === '1'
  return {
    async send(events) {
      if (events.length === 0) return
      const body = JSON.stringify({ integration_source: '4mytarot', ...(validateOnly ? { validate_only: true } : {}), events })
      // One retry for network errors, 429 and 5xx, with the same event ids (OpenAI dedupes).
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const res = await fetchImpl(`${ENDPOINT}?pid=${encodeURIComponent(pixelId)}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
            body,
            signal: AbortSignal.timeout(TIMEOUT_MS),
          })
          if (res.ok) {
            console.log(`[OPENAI-ADS] sent ${events.map((e) => e.custom_event_name ?? e.type).join(', ')}${validateOnly ? ' (validate_only)' : ''}`)
            return
          }
          const detail = (await res.text().catch(() => '')).slice(0, 300)
          if (res.status !== 429 && res.status < 500) {
            console.error(`[OPENAI-ADS] rejected (${res.status}): ${detail}`)
            return
          }
          console.warn(`[OPENAI-ADS] attempt ${attempt} failed (${res.status})`)
        } catch (error) {
          console.warn(`[OPENAI-ADS] attempt ${attempt} failed: ${String(error)}`)
        }
        if (attempt === 1) await new Promise((r) => setTimeout(r, 800))
      }
      console.error('[OPENAI-ADS] giving up after 2 attempts')
    },
  }
}

/** Sends and never throws (used inside the Stripe webhook). */
export async function sendConversion(port: ConversionsPort | null | undefined, event: ConversionEvent | null) {
  if (!port || !event) return
  try {
    await port.send([event])
  } catch (error) {
    console.error(`[OPENAI-ADS] ${String(error)}`)
  }
}
