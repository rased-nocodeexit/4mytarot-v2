import { interpretReading } from '@/features/reading/interpretation'
import { InterpretationBody, type InterpretationResponse } from '@/features/reading/interpretationRules'
import { errorResponse } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

/**
 * POST InterpretationInput → InterpretationResponse: the personal AI interpretation of one
 * drawn reading (per card text + reflection question, synthesis, closing question), from the
 * cache when it exists. Anonymous allowed. Every failure of the AI answers 200 with
 * { status: 'fallback' }: the reading then shows its static texts.
 * Errors: 400 bad input · 403 cross-origin · 429 too many requests.
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = InterpretationBody.parse(await readJson(request, 16 * 1024))
    // Request flood guard only; the daily AI limits are counted per new text in interpretReading.
    if (!(await rateLimit(`reading-ai-req:${await clientIpHash()}`, 120, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const result: InterpretationResponse = await interpretReading(body)
    return Response.json(result, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
