import { handleResendVerification } from '@/server/auth/resendVerification'
import { assertSameOrigin } from '@/server/http'

export function POST(request: Request) {
  return handleResendVerification(request, assertSameOrigin)
}
