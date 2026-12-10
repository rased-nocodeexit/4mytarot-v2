/**
 * The slice of the Stripe API the billing, affiliate and job code calls. The real SDK is
 * adapted to it in ./stripe.ts; tests pass a fake, so no network is ever needed.
 * Responses are `unknown` and read through ./shapes.ts (payload shapes differ per API
 * version), which keeps this code independent of the SDK's pinned types.
 */
import type { Db } from 'mongodb'
import type { ConversionsPort } from '@/features/ads/openai/conversions'
import type { Obj } from './shapes'

export interface StripeList {
  data: unknown[]
  has_more?: boolean
}

export interface StripePort {
  customers: {
    list(params: Obj): Promise<StripeList>
    retrieve(id: string): Promise<unknown>
    create(params: Obj): Promise<unknown>
  }
  subscriptions: {
    list(params: Obj): Promise<StripeList>
    retrieve(id: string, params?: Obj): Promise<unknown>
    update(id: string, params: Obj): Promise<unknown>
    cancel(id: string): Promise<unknown>
  }
  checkout: {
    sessions: {
      create(params: Obj): Promise<unknown>
      retrieve(id: string, params?: Obj): Promise<unknown>
      list(params: Obj): Promise<StripeList>
      listLineItems(id: string, params?: Obj): Promise<StripeList>
      expire(id: string): Promise<unknown>
    }
  }
  coupons: { create(params: Obj): Promise<unknown> }
  billingPortal: { sessions: { create(params: Obj): Promise<unknown> } }
  invoices: { list(params: Obj): Promise<StripeList>; retrieve(id: string): Promise<unknown> }
  charges: { retrieve(id: string): Promise<unknown> }
}

/** Everything a billing operation needs; `stripe` is null when STRIPE_SECRET_KEY is unset. */
export interface BillingDeps {
  db: Db
  stripe: StripePort | null
  now?: () => Date
  /** OpenAI Conversions API (ChatGPT Ads); null/absent when OPENAI_ADS_CAPI_KEY is unset. */
  ads?: ConversionsPort | null
}

export const nowOf = (deps: { now?: () => Date }) => (deps.now ? deps.now() : new Date())

export class StripeUnavailableError extends Error {
  constructor() {
    super('stripe_not_configured')
    this.name = 'StripeUnavailableError'
  }
}

export function requireStripePort(deps: BillingDeps): StripePort {
  if (!deps.stripe) throw new StripeUnavailableError()
  return deps.stripe
}

/** Stripe "No such …" errors (deleted subscription / customer). */
export function isResourceMissing(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error)
  const code = (error as { code?: string } | null)?.code
  return code === 'resource_missing' || msg.includes('No such') || msg.includes('resource_missing')
}
