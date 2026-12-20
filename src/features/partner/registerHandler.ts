/**
 * POST handler of the partner application (v1 partner-register), shared by the website
 * (/api/partners/register, same-origin only) and the app (/api/app/v1/partner/register, no
 * Origin from native apps, a stated foreign Origin still refused). Same validation order,
 * error codes, rate limit and server function on both paths.
 */
import 'server-only'
import { z } from 'zod'
import { PartnerError, registerPartner } from '@/features/affiliate/server'
import { partnerRegisterSchema } from '@/features/partner/signup'
import { LOCALES } from '@/routes/locales'
import { noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const json = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: noStore })

/** v1 partner-register validation order and error codes. */
export function partnerValidationError(body: Record<string, unknown>): Record<string, unknown> | null {
  const fields: string[] = []
  for (const key of ['firstName', 'lastName', 'address', 'country']) if (!str(body[key])) fields.push(key)
  if (!EMAIL_RE.test(str(body.email).toLowerCase())) fields.push('email')
  if (fields.length) return { error: 'invalid_fields', fields }
  const iban = str(body.iban)
  const paypal = str(body.paypalEmail)
  if (!iban && !paypal) return { error: 'payout_method_required' }
  if (paypal && !EMAIL_RE.test(paypal)) return { error: 'invalid_paypal_email' }
  if (body.termsAccepted !== true || body.taxConfirmed !== true) return { error: 'confirmations_required' }
  return null
}

const Body = z.intersection(partnerRegisterSchema, z.object({ locale: z.enum(LOCALES).catch('de').default('de') }))

/**
 * Body: PartnerRegisterRequest (src/features/partner/signup.ts).
 * 200 { success: true } · 400 { error: 'invalid_fields', fields } | payout_method_required |
 * invalid_paypal_email | confirmations_required · 403 forbidden (origin) · 409 { error:
 * 'already_registered' } | { error: 'email_exists' } · 429 rate_limited · 500 registration_failed.
 * A 'pending' partner, no account until approval; "received" mail.
 */
export async function handlePartnerRegister(request: Request, checkOrigin: (request: Request) => void): Promise<Response> {
  try {
    checkOrigin(request)
  } catch {
    return json({ error: 'forbidden' }, 403)
  }
  try {
    const ip = await clientIpHash()
    if (!(await rateLimit(`partner-register:${ip}`, 5, 3600))) return json({ error: 'rate_limited' }, 429)
    const raw = (await readJson(request).catch(() => ({}))) as Record<string, unknown>
    const invalid = partnerValidationError(raw ?? {})
    if (invalid) return json(invalid, 400)
    const parsed = Body.safeParse(raw)
    if (!parsed.success) return json({ error: 'invalid_fields', fields: parsed.error.issues.map((i) => String(i.path[0] ?? '')) }, 400)
    await registerPartner(parsed.data, ip)
    return json({ success: true })
  } catch (error) {
    if (error instanceof PartnerError && (error.code === 'already_registered' || error.code === 'email_exists')) return json({ error: error.code }, 409)
    console.error('[PARTNER-REGISTER] error', error)
    return json({ error: 'registration_failed' }, 500)
  }
}
