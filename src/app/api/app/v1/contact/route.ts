import { handleContact } from '@/features/contact/handler'
import { assertNotCrossSite } from '@/server/http'

/**
 * POST /api/app/v1/contact: the website's contact form (/api/contact) for app requests, which
 * carry no Origin: same body, validation, honeypot, rate limits and mail; a stated foreign
 * Origin is still refused.
 */
export function POST(request: Request) {
  return handleContact(request, assertNotCrossSite)
}
