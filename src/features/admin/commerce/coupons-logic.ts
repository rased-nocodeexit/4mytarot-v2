/**
 * Pure helpers of the admin coupon page (port of v1 AdminCoupons.tsx): form validation,
 * the status badge, the KPI roll-up and the date conversion for the date inputs.
 * Money is integer cents; the form edits euros like v1 ("Betrag (€)").
 */
import { z } from 'zod'

export type CouponStatus = 'inactive' | 'expired' | 'exhausted' | 'active'

/** v1 getCouponStatus(): inactive → expired → exhausted → active. */
export function couponStatus(
  coupon: { isActive: boolean; validUntil: Date | string | null; maxUses: number | null; currentUses: number },
  now: Date,
): CouponStatus {
  if (!coupon.isActive) return 'inactive'
  if (coupon.validUntil && new Date(coupon.validUntil) < now) return 'expired'
  if (coupon.maxUses && coupon.currentUses >= coupon.maxUses) return 'exhausted'
  return 'active'
}

export function couponStats(coupons: { isActive: boolean; currentUses: number }[]) {
  return {
    total: coupons.length,
    active: coupons.filter((c) => c.isActive).length,
    redemptions: coupons.reduce((sum, c) => sum + (c.currentUses || 0), 0),
  }
}

/** v1 discount column: "20%", "€5", or "-". Amount in cents. */
export function formatDiscount(c: { discountPercent: number | null; discountAmountCents: number | null }): string {
  if (c.discountPercent) return `${c.discountPercent}%`
  if (c.discountAmountCents) {
    const eur = c.discountAmountCents / 100
    return `€${Number.isInteger(eur) ? eur : eur.toFixed(2)}`
  }
  return '-'
}

const ZONE = 'Europe/Zurich'

/** Offset of Europe/Zurich from UTC in minutes at `at`. */
function zurichOffsetMinutes(at: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(at)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  return Math.round((asUtc - at.getTime()) / 60000)
}

/** "2026-07-01" → that day 00:00:00.000 (start) or 23:59:59.999 (end), Zurich time. */
export function zurichDayBoundary(day: string, edge: 'start' | 'end'): Date {
  const [y, m, d] = day.split('-').map(Number)
  const local = edge === 'start' ? Date.UTC(y, m - 1, d, 0, 0, 0, 0) : Date.UTC(y, m - 1, d, 23, 59, 59, 999)
  // Two passes handle the DST switch days.
  let guess = local - zurichOffsetMinutes(new Date(local)) * 60000
  guess = local - zurichOffsetMinutes(new Date(guess)) * 60000
  return new Date(guess)
}

/** Date → "YYYY-MM-DD" in Zurich time (value of a date input). */
export function toZurichDay(value: Date | string | null | undefined): string {
  if (!value) return ''
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
}

const day = z
  .string()
  .trim()
  .regex(/^(\d{4}-\d{2}-\d{2})?$/, 'invalid_date')
  .transform((v) => (v === '' ? null : v))

/** What the client sends (strings from the inputs, like v1's formData). */
export const couponFormSchema = z
  .object({
    id: z.string().regex(/^[a-f0-9]{24}$/, 'invalid_id').optional(),
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(2, 'code_too_short')
      .max(40, 'code_too_long')
      .regex(/^\S+$/, 'code_no_spaces'),
    discountPercent: z
      .string()
      .trim()
      .transform((v, ctx) => {
        if (v === '') return null
        const n = Number(v)
        if (!Number.isInteger(n) || n < 1 || n > 100) {
          ctx.addIssue({ code: 'custom', message: 'percent_range' })
          return z.NEVER
        }
        return n
      }),
    discountAmount: z
      .string()
      .trim()
      .transform((v, ctx) => {
        if (v === '') return null
        const n = Number(v.replace(',', '.'))
        if (!Number.isFinite(n) || n <= 0 || n > 10000) {
          ctx.addIssue({ code: 'custom', message: 'amount_range' })
          return z.NEVER
        }
        return Math.round(n * 100)
      }),
    validFrom: day,
    validUntil: day,
    maxUses: z
      .string()
      .trim()
      .transform((v, ctx) => {
        if (v === '') return null
        const n = Number(v)
        if (!Number.isInteger(n) || n < 1 || n > 1_000_000) {
          ctx.addIssue({ code: 'custom', message: 'max_uses_range' })
          return z.NEVER
        }
        return n
      }),
    maxUsesPerUser: z
      .string()
      .trim()
      .optional()
      .transform((v, ctx) => {
        if (!v) return null
        const n = Number(v)
        if (!Number.isInteger(n) || n < 1 || n > 1000) {
          ctx.addIssue({ code: 'custom', message: 'max_uses_per_user_range' })
          return z.NEVER
        }
        return n
      }),
    isActive: z.boolean(),
    partnerId: z
      .string()
      .regex(/^([a-f0-9]{24})?$/, 'invalid_id')
      .transform((v) => (v === '' ? null : v)),
  })
  .superRefine((v, ctx) => {
    if ((v.discountPercent === null) === (v.discountAmount === null)) {
      ctx.addIssue({ code: 'custom', path: ['discountPercent'], message: 'percent_xor_amount' })
    }
    if (v.validFrom && v.validUntil && v.validUntil < v.validFrom) {
      ctx.addIssue({ code: 'custom', path: ['validUntil'], message: 'until_before_from' })
    }
  })

export type CouponFormInput = z.input<typeof couponFormSchema>
export type CouponForm = z.output<typeof couponFormSchema>

/** Mongo fields for a validated form (validity days as Zurich day boundaries). */
export function couponFields(form: CouponForm) {
  return {
    code: form.code,
    discountPercent: form.discountPercent,
    discountAmount: form.discountAmount === null ? null : { amount: form.discountAmount, currency: 'eur' },
    validFrom: form.validFrom ? zurichDayBoundary(form.validFrom, 'start') : null,
    validUntil: form.validUntil ? zurichDayBoundary(form.validUntil, 'end') : null,
    maxUses: form.maxUses,
    maxUsesPerUser: form.maxUsesPerUser,
    isActive: form.isActive,
  }
}
