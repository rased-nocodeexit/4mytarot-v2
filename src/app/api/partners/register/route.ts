import { handlePartnerRegister } from '@/features/partner/registerHandler'
import { assertSameOrigin } from '@/server/http'

/**
 * POST /api/partners/register: the website's partner application (same-origin only).
 * Contract and v1 rules: src/features/partner/registerHandler.ts; the app posts the same body
 * to /api/app/v1/partner/register.
 */
export function POST(request: Request) {
  return handlePartnerRegister(request, assertSameOrigin)
}
