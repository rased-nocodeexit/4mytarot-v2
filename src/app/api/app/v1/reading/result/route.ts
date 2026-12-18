import { optionalAppUser } from '@/features/app/appUser'
import { ReadingResultBody } from '@/features/app/readingResult'
import { readingResultFor } from '@/features/app/readingResultServer'
import { errorResponse } from '@/server/auth/guards'
import { assertNotCrossSite, noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

/**
 * POST /api/app/v1/reading/result → the localized sections of one drawn reading
 * (src/features/app/readingResult.ts). Bearer optional: with a token the website's unlock
 * decides the paid sections (a single-reading credit is used at most once per `key`);
 * anonymous callers get the free sections and `locked`.
 * Errors: 400 invalid_input · 401 (bad token) · 403 cross_origin · 409 reading_changed /
 * unlock_pending · 429 rate_limited.
 */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    const user = await optionalAppUser(request)
    const body = ReadingResultBody.parse(await readJson(request, 16 * 1024))
    const bucket = user ? `app-reading:${user._id.toHexString()}` : `app-reading-ip:${await clientIpHash()}`
    if (!(await rateLimit(bucket, 120, 3600))) return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    return Response.json(await readingResultFor(user, body), { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
