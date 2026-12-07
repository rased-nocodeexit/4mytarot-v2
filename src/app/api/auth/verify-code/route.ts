import { z } from 'zod'
import { errorResponse } from '@/server/auth/guards'
import { createSession } from '@/server/auth/session'
import { completeVerification } from '@/server/auth/signup'
import { consumeCode } from '@/server/auth/tokens'
import { findUserByEmail } from '@/server/auth/users'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

const Body = z.object({ email: z.email().max(254), code: z.string().regex(/^\d{6}$/) })

/** The 6-digit code from the verification mail (v1 verifyOtp flow). */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    // Each code allows 5 tries; this also caps one IP across many addresses.
    if (!(await rateLimit(`verify-code:${await clientIpHash()}`, 30, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const user = await findUserByEmail(body.email)
    const verified = user ? await consumeCode(user._id, body.code) : null
    if (!user || !verified) return Response.json({ error: 'invalid_code' }, { status: 400, headers: noStore })
    await completeVerification(verified)
    await createSession(user._id)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
