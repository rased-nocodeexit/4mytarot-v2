/**
 * POST /api/newsletter/subscribe — sign-up for the free daily horoscope by e-mail (double
 * opt-in, src/features/newsletter). Same-origin only, 5 requests per IP and hour. Answers
 * { ok: true } for new, pending and already confirmed addresses alike, and sends the
 * confirmation mail after the response, so the endpoint cannot be used to test addresses.
 */
import { handleSubscribe } from '@/features/newsletter/subscribeHandler'
import { assertSameOrigin } from '@/server/http'

export function POST(request: Request) {
  return handleSubscribe(request, assertSameOrigin)
}
