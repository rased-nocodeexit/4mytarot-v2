import { billingDeps, constructWebhookEvent } from '@/features/billing/stripe'
import { handleStripeEvent } from '@/features/billing/webhook'
import { readText } from '@/server/http'

/**
 * POST /api/stripe-webhook — the exact v1 endpoint path registered in the Stripe Dashboard.
 * The signature is verified against the raw body with STRIPE_WEBHOOK_SECRET; events are
 * handled idempotently (src/features/billing/webhook.ts). A 5xx makes Stripe retry.
 *
 * Events to enable in Stripe: checkout.session.completed, checkout.session.async_payment_succeeded,
 * checkout.session.expired, customer.subscription.created/updated/deleted, invoice.paid,
 * invoice.payment_succeeded, charge.refunded, charge.dispute.created.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!secret) {
    console.error('[STRIPE-WEBHOOK] STRIPE_WEBHOOK_SECRET is not set')
    return Response.json({ error: 'Server misconfiguration' }, { status: 500 })
  }
  const signature = request.headers.get('stripe-signature')
  if (!signature) return Response.json({ error: 'No Stripe signature' }, { status: 400 })

  // Raw body for the signature check, capped (Stripe events are a few KB).
  let body: string
  try {
    body = await readText(request, 2 * 1024 * 1024)
  } catch {
    return Response.json({ error: 'payload_too_large' }, { status: 413 })
  }
  let event: ReturnType<typeof constructWebhookEvent>
  try {
    event = constructWebhookEvent(body, signature, secret)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`[STRIPE-WEBHOOK] Signature verification failed: ${message}`)
    return Response.json({ error: 'invalid_signature' }, { status: 400 })
  }

  try {
    const outcome = await handleStripeEvent(event as unknown as { id: string; type: string; data: { object: unknown } }, await billingDeps())
    return Response.json({ received: true, outcome })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`[STRIPE-WEBHOOK] Error processing ${event.type}: ${message}`)
    return Response.json({ error: 'processing_failed' }, { status: 500 })
  }
}
