import 'server-only'
import { errorResponse } from '@/server/auth/guards'
import { noStore } from '@/server/http'
import { SITE_URL } from '@/seo/site'
import { CheckoutError } from './checkout'
import { StripeUnavailableError } from './ports'

/** Cookie remembering the last checkout session (v1 kept it in localStorage zl_last_checkout_session_id). */
export const LAST_CHECKOUT_COOKIE = '4m_last_checkout'

/** Billing errors → JSON responses (Stripe not configured = 503, checkout rules = 4xx). */
export function billingErrorResponse(error: unknown): Response {
  if (error instanceof CheckoutError) {
    return Response.json({ error: error.code, message: error.userMessage }, { status: error.status, headers: noStore })
  }
  if (error instanceof StripeUnavailableError) {
    return Response.json({ error: 'stripe_not_configured' }, { status: 503, headers: noStore })
  }
  return errorResponse(error)
}

/**
 * Origin for Stripe return URLs: the configured SITE_URL whenever it is set (production), so
 * no request header can point Stripe's success/cancel links elsewhere; else (local runs
 * without SITE_URL) the already same-origin-checked request origin.
 */
export function requestOrigin(request: Request): string {
  if (process.env.SITE_URL) return SITE_URL
  const origin = request.headers.get('origin')
  if (origin && /^https?:\/\/[^/]+$/.test(origin)) return origin
  return SITE_URL
}
