/**
 * Browser calls of the pricing pages that src/features/session/client.ts does not cover.
 * Checkout itself goes through accountApi.startCheckout.
 *
 *   POST /api/coupons/validate  { code }   → CouponResult  (public, no auth)
 *   POST /api/billing/portal    { locale } → { url }        (signed in, Stripe customer portal)
 */
import { AFFILIATE_KEY } from '@/features/session/client'
import type { Locale } from '@/routes/locales'

export interface AppliedCoupon {
  code: string
  discountType: 'percent' | 'amount'
  discountValue: number
  couponId: string
}

export type CouponResult = ({ valid: true } & AppliedCoupon) | { valid: false; message?: string }

export class NetworkError extends Error {}

export async function validateCoupon(code: string): Promise<CouponResult | null> {
  let res: Response
  try {
    res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    })
  } catch {
    throw new NetworkError('network')
  }
  const data = (await res.json().catch(() => null)) as CouponResult | null
  if (!data) return null
  return data
}

export async function openCustomerPortal(locale: Locale): Promise<string | null> {
  try {
    const res = await fetch('/api/billing/portal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ locale }),
    })
    if (!res.ok) return null
    const data = (await res.json()) as { url?: string }
    return data.url ?? null
  } catch {
    return null
  }
}

/** Remembers a validated affiliate code under the v1 key (read with readAffiliateCode()). */
export function storeAffiliateCode(code: string) {
  try {
    localStorage.setItem(AFFILIATE_KEY, code)
  } catch {
    /* storage blocked */
  }
}
