import { z } from 'zod'
import { errorResponse } from '@/server/auth/guards'
import { createSession } from '@/server/auth/session'
import { completeVerification } from '@/server/auth/signup'
import { checkVerificationCode } from '@/server/auth/verifyCode'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

const Body = z.object({ email: z.email().max(254), code: z.string().regex(/^\d{6}$/) })

/** The 6-digit code from the verification mail (v1 verifyOtp flow). */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    const result = await checkVerificationCode(body.email, body.code)
    if (!result.ok) return Response.json({ error: result.error }, { status: result.status, headers: noStore })
    await completeVerification(result.verification)
    await createSession(result.user._id)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
