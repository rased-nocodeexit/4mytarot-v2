import { handleSubscribe } from '@/features/newsletter/subscribeHandler'
import { assertNotCrossSite } from '@/server/http'

/**
 * POST /api/app/v1/newsletter: the website's daily-horoscope newsletter sign-up
 * (/api/newsletter/subscribe) for app requests without Origin: same body, double opt-in mail,
 * honeypot and rate limits. Always { ok: true } for valid input.
 */
export function POST(request: Request) {
  return handleSubscribe(request, assertNotCrossSite)
}
