import 'server-only'
import { adsConversionsPort } from '@/features/ads/openai/config.server'
import Stripe from 'stripe'
import { getDb } from '@/db/client'
import type { BillingDeps, StripePort } from './ports'

/**
 * The Stripe client (STRIPE_SECRET_KEY) adapted to StripePort, or null when no key is
 * configured — every caller degrades gracefully (checkout answers 503, the webhook
 * still verifies signatures with STRIPE_WEBHOOK_SECRET, sync falls back to MongoDB).
 */
let client: { key: string; stripe: Stripe } | null = null

export function stripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) return null
  if (!client || client.key !== key) {
    client = { key, stripe: new Stripe(key, { timeout: 15_000, maxNetworkRetries: 1, appInfo: { name: '4mytarot' } }) }
  }
  return client.stripe
}

/** Wraps the SDK so billing code only sees the loosely typed StripePort. */
export function portFor(stripe: Stripe): StripePort {
  // Parameters are forwarded unchanged; StripePort keeps them as plain objects.
  const p = <T>(v: T) => v as never
  return {
    customers: {
      list: (params) => stripe.customers.list(p(params)),
      retrieve: (id) => stripe.customers.retrieve(id),
      create: (params) => stripe.customers.create(p(params)),
    },
    subscriptions: {
      list: (params) => stripe.subscriptions.list(p(params)),
      retrieve: (id, params) => stripe.subscriptions.retrieve(id, p(params)),
      update: (id, params) => stripe.subscriptions.update(id, p(params)),
      cancel: (id) => stripe.subscriptions.cancel(id),
    },
    checkout: {
      sessions: {
        create: (params) => stripe.checkout.sessions.create(p(params)),
        retrieve: (id, params) => stripe.checkout.sessions.retrieve(id, p(params)),
        list: (params) => stripe.checkout.sessions.list(p(params)),
        listLineItems: (id, params) => stripe.checkout.sessions.listLineItems(id, p(params)),
        expire: (id) => stripe.checkout.sessions.expire(id),
      },
    },
    coupons: { create: (params) => stripe.coupons.create(p(params)) },
    billingPortal: { sessions: { create: (params) => stripe.billingPortal.sessions.create(p(params)) } },
    invoices: { list: (params) => stripe.invoices.list(p(params)), retrieve: (id) => stripe.invoices.retrieve(id) },
    charges: { retrieve: (id) => stripe.charges.retrieve(id) },
  }
}

export async function billingDeps(): Promise<BillingDeps> {
  const stripe = stripeClient()
  return { db: await getDb(), stripe: stripe ? portFor(stripe) : null, ads: adsConversionsPort() }
}

/** Verifies the Stripe-Signature header against the raw body (no API key needed). */
export function constructWebhookEvent(rawBody: string, signature: string, secret: string) {
  return Stripe.webhooks.constructEvent(rawBody, signature, secret)
}
