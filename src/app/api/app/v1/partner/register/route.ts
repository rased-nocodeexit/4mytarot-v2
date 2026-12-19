import { handlePartnerRegister } from '@/features/partner/registerHandler'
import { assertNotCrossSite } from '@/server/http'

/**
 * POST /api/app/v1/partner/register: the website's partner application (/api/partners/register)
 * for app requests, which carry no Origin and no session (applicants have no account yet):
 * same body, validation, error codes, rate limit and mails; a stated foreign Origin is refused.
 */
export function POST(request: Request) {
  return handlePartnerRegister(request, assertNotCrossSite)
}
