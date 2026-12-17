import { interpretReading } from '@/features/reading/interpretation'
import { InterpretationBody, type InterpretationResponse } from '@/features/reading/interpretationRules'
import { errorResponse } from '@/server/auth/guards'
import { assertNotCrossSite, noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

/**
 * POST /api/app/v1/reading/interpretation: the website's /api/readings/interpretation for app
 * requests without a token (they carry no Origin, which the website route requires from
 * anonymous callers). Same body, answer, AI limits and cache; anonymous allowed.
 */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    const body = InterpretationBody.parse(await readJson(request, 16 * 1024))
    if (!(await rateLimit(`reading-ai-req:${await clientIpHash()}`, 120, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const result: InterpretationResponse = await interpretReading(body)
    return Response.json(result, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
