import { optionalAppUser } from '@/features/app/appUser'
import { buildCompatAnalysis, CompatAnalysisBody } from '@/features/app/compat'
import { errorResponse } from '@/server/auth/guards'
import { getEntitlements } from '@/server/entitlements'
import { assertNotCrossSite, noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

/**
 * POST /api/app/v1/compat/analysis → the East-West quiz result for two birth dates
 * (src/features/app/compat.ts). Bearer optional: premium members also get the quiz's premium
 * insights. Save it with POST /api/compatibility-analyses (body = `save`).
 * Errors: 400 invalid_input / invalid_date · 401 (bad token) · 429 rate_limited.
 */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    const user = await optionalAppUser(request)
    const body = CompatAnalysisBody.parse(await readJson(request, 4 * 1024))
    const bucket = user ? `app-compat:${user._id.toHexString()}` : `app-compat-ip:${await clientIpHash()}`
    if (!(await rateLimit(bucket, 120, 3600))) return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    const premium = user ? (await getEntitlements(user._id)).premium : false
    const result = await buildCompatAnalysis(body, premium)
    if (!result) return Response.json({ error: 'invalid_date' }, { status: 400, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
