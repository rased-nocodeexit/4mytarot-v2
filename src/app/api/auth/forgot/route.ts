import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { errorResponse } from '@/server/auth/guards'
import { requestPasswordReset } from '@/server/auth/passwordReset'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

const Body = z.object({ email: z.email().max(254), locale: z.enum(LOCALES) })

/** Password reset request (v1 send-password-reset). Always ok; throttled per IP and email. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    await requestPasswordReset(body.email, body.locale)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
