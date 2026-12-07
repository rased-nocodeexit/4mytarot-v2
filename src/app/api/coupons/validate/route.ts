import { type NextRequest } from 'next/server'
import { COUPON_MESSAGES, checkCouponCode, couponResponse } from '@/features/billing/coupons'
import { getDb } from '@/db/client'
import { clientIpHash, rateLimit } from '@/server/rateLimit'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

/**
 * Public coupon check (v1 validate-coupon), rate-limited per IP.
 *   GET  /api/coupons/validate?code=CODE&product=trial|monthly|yearly|single
 *   POST /api/coupons/validate { code }          (used by src/features/pricing/api.ts)
 * → { valid: true, code, discountType, discountValue, couponId, message }
 *   | { valid: false, reason, message }
 * Coupons apply to every product (v1 had no product restriction); `product` is accepted
 * for forward compatibility.
 */
async function validate(code: unknown): Promise<Response> {
  try {
    if (!(await rateLimit(`coupon:${await clientIpHash()}`, 30, 300))) {
      return Response.json({ valid: false, reason: 'rate_limited', message: COUPON_MESSAGES.error }, { status: 429, headers: noStore })
    }
    const check = await checkCouponCode(await getDb(), typeof code === 'string' ? code.slice(0, 60) : null)
    return Response.json(couponResponse(check), { headers: noStore })
  } catch (error) {
    console.error('[VALIDATE-COUPON]', String(error))
    return Response.json({ valid: false, message: COUPON_MESSAGES.error }, { status: 500, headers: noStore })
  }
}

export async function GET(request: NextRequest) {
  return validate(request.nextUrl.searchParams.get('code'))
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
  } catch {
    return Response.json({ valid: false, message: COUPON_MESSAGES.error }, { status: 403, headers: noStore })
  }
  const body = (await readJson(request).catch(() => ({}))) as { code?: unknown }
  return validate(body?.code)
}
