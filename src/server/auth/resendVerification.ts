import 'server-only'
import { after } from 'next/server'
import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { sendVerificationEmail } from '@/server/auth/emails'
import { errorResponse } from '@/server/auth/guards'
import { issueToken } from '@/server/auth/tokens'
import { findUserByEmail } from '@/server/auth/users'
import { noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

const Body = z.object({ email: z.email().max(254), locale: z.enum(LOCALES) })

/**
 * Resends the verification mail (always ok, no account enumeration); `checkOrigin` as for the other handlers.
 */
export async function handleResendVerification(request: Request, checkOrigin: (request: Request) => void): Promise<Response> {
  try {
    checkOrigin(request)
    const body = Body.parse(await readJson(request))
    const user = await findUserByEmail(body.email)
    if (user && !user.emailVerified && (await rateLimit(`resend:${user.email}`, 3, 3600))) {
      // Sent after the answer, so the timing does not tell whether the address has an account.
      after(async () => {
        try {
          const { token, code } = await issueToken(user._id, 'verify_email')
          await sendVerificationEmail(user, body.locale, token, code)
        } catch (error) {
          console.error('[auth:resend] verification mail failed', error)
        }
      })
    }
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
