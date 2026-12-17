import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { errorResponse } from '@/server/auth/guards'
import { requestPasswordReset } from '@/server/auth/passwordReset'
import { assertNotCrossSite, noStore, readJson } from '@/server/http'

const Body = z.object({ email: z.email().max(254), locale: z.enum(LOCALES) })

/**
 * POST /api/app/v1/auth/forgot { email, locale } → { ok: true }, always. The web reset mail;
 * the new password is set on the website, then the app signs in with it.
 */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    const body = Body.parse(await readJson(request))
    await requestPasswordReset(body.email, body.locale)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
