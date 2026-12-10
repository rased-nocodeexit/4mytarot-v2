/**
 * OpenAI Conversions API (server half of the ChatGPT Ads tracking, see ./shared.ts).
 * POST https://bzr.openai.com/v1/events?pid=<pixel id>, Authorization: Bearer <key>.
 *
 * Pixel id, key, test mode and the on/off switches are edited in the admin (Admin → ChatGPT
 * Ads, see ./config.server.ts); OPENAI_ADS_CAPI_KEY in the environment is the fallback key.
 * A failure is logged and swallowed: tracking can never break a payment.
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

export interface SendConfig {
  apiKey: string
  pixelId: string
  /** validate_only: checked by OpenAI, not saved. */
  testMode: boolean
}

export interface SendResult {
  ok: boolean
  status: number | null
  detail: string | null
}

/**
 * One POST to the Conversions API. One retry for network errors, 429 and 5xx, with the same
 * event ids (OpenAI dedupes). Never throws; the key never appears in a log or result.
 */
export async function postEvents(cfg: SendConfig, events: ConversionEvent[], fetchImpl: typeof fetch = fetch): Promise<SendResult> {
  const body = JSON.stringify({ integration_source: '4mytarot', ...(cfg.testMode ? { validate_only: true } : {}), events })
  let last: SendResult = { ok: false, status: null, detail: null }
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetchImpl(`${ENDPOINT}?pid=${encodeURIComponent(cfg.pixelId)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${cfg.apiKey}`, 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      const detail = (await res.text().catch(() => '')).slice(0, 300).split(cfg.apiKey).join('***') || null
      last = { ok: res.ok, status: res.status, detail }
      if (res.ok) {
        console.log(`[OPENAI-ADS] sent ${events.map((e) => e.custom_event_name ?? e.type).join(', ')}${cfg.testMode ? ' (validate_only)' : ''}`)
        return last
      }
      if (res.status !== 429 && res.status < 500) {
        console.error(`[OPENAI-ADS] rejected (${res.status}): ${detail ?? ''}`)
        return last
      }
      console.warn(`[OPENAI-ADS] attempt ${attempt} failed (${res.status})`)
    } catch (error) {
      last = { ok: false, status: null, detail: String(error).slice(0, 300) }
      console.warn(`[OPENAI-ADS] attempt ${attempt} failed: ${String(error)}`)
    }
    if (attempt === 1) await new Promise((r) => setTimeout(r, 800))
  }
  console.error('[OPENAI-ADS] giving up after 2 attempts')
  return last
}

/** Sender from the environment only (OPENAI_ADS_CAPI_KEY); null without a key. */
export function conversionsFromEnv(env: NodeJS.ProcessEnv = process.env, fetchImpl: typeof fetch = fetch): ConversionsPort | null {
  const key = env.OPENAI_ADS_CAPI_KEY?.trim()
  if (!key) return null
  const cfg: SendConfig = { apiKey: key, pixelId: env.NEXT_PUBLIC_OPENAI_PIXEL_ID || OPENAI_PIXEL_ID, testMode: env.OPENAI_ADS_VALIDATE_ONLY === '1' }
  return {
    async send(events) {
      if (events.length) await postEvents(cfg, events, fetchImpl)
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
