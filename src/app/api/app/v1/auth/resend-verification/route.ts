import { handleResendVerification } from '@/server/auth/resendVerification'
import { assertNotCrossSite } from '@/server/http'

/**
 * POST /api/app/v1/auth/resend-verification { email, locale }: the website's resend
 * (/api/auth/resend-verification) for app requests without Origin. Always { ok: true }; a pending
 * sign-up's signupToken stays valid (the new code keeps the chosen password binding).
 */
export function POST(request: Request) {
  return handleResendVerification(request, assertNotCrossSite)
}
