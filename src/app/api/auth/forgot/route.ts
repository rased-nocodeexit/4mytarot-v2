import { after } from 'next/server'
import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { sendPasswordResetEmail } from '@/server/auth/emails'
import { errorResponse } from '@/server/auth/guards'
import { issueToken } from '@/server/auth/tokens'
import { findUserByEmail } from '@/server/auth/users'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

const Body = z.object({ email: z.email().max(254), locale: z.enum(LOCALES) })

/** Password reset request (v1 send-password-reset). Always ok; throttled per IP and email. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    const okIp = await rateLimit(`forgot-ip:${await clientIpHash()}`, 10, 3600)
    const okMail = await rateLimit(`forgot:${body.email.toLowerCase()}`, 3, 3600)
    const user = okIp && okMail ? await findUserByEmail(body.email) : null
    if (user && !user.isBlocked) {
      // Sent after the answer: a known address must not take longer to answer than an unknown one.
      after(async () => {
        try {
          const { token } = await issueToken(user._id, 'reset_password')
          await sendPasswordResetEmail(user, body.locale, token)
        } catch (error) {
          console.error('[auth:forgot] reset mail failed', error)
        }
      })
    }
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
