import { z } from 'zod'
import { appError, appSignedIn } from '@/server/auth/appAuth'
import { errorResponse } from '@/server/auth/guards'
import { completeVerificationWith } from '@/server/auth/signup'
import { usersCol } from '@/server/auth/users'
import { checkVerificationCode } from '@/server/auth/verifyCode'
import { assertNotCrossSite, readJson } from '@/server/http'

const Body = z.object({
  email: z.email().max(254),
  code: z.string().regex(/^\d{6}$/),
  /** From the register answer. Without it the address is verified but no password is set. */
  signupToken: z.string().max(128).optional(),
})

/** POST /api/app/v1/auth/verify-code { email, code, signupToken? } → { token, user }. */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    const body = Body.parse(await readJson(request))
    const result = await checkVerificationCode(body.email, body.code)
    if (!result.ok) return appError(result.status, result.error)
    await completeVerificationWith(result.verification, body.signupToken)
    const user = await (await usersCol()).findOne({ _id: result.user._id })
    if (!user || user.isBlocked) return appError(403, 'blocked')
    return appSignedIn(user)
  } catch (error) {
    return errorResponse(error)
  }
}
