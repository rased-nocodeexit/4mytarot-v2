import { z } from 'zod'
import { partnerErrorResponse } from '@/features/affiliate/http'
import { after } from 'next/server'
import { payoutChangedEmail } from '@/features/affiliate/emails'
import { revealPayout } from '@/features/affiliate/payout'
import { getPartnerByUserId, getPartnerPortalData, updatePartnerProfile } from '@/features/affiliate/server'
import { requireRole } from '@/server/auth/guards'
import { verifyPassword } from '@/server/auth/password'
import { sendMail } from '@/server/mailer'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateCount, rateLimit } from '@/server/rateLimit'

/** GET /api/partners/portal → PartnerPortalData of the signed-in partner (amounts in cents). */
export async function GET() {
  try {
    const user = await requireRole('partner')
    return Response.json(await getPartnerPortalData(user._id), { headers: noStore })
  } catch (error) {
    return partnerErrorResponse(error)
  }
}

const field = (max: number) => z.string().max(max).nullish()
const Patch = z.object({
  firstName: z.string().trim().min(1).max(80).optional(),
  lastName: z.string().trim().min(1).max(80).optional(),
  company: field(120),
  address: z.string().trim().min(1).max(300).optional(),
  country: z.string().trim().min(1).max(80).optional(),
  iban: field(40),
  paypalEmail: z.union([z.literal(''), z.email().max(200)]).nullish(),
  socialMediaLink: field(300),
  /** Required when the IBAN or PayPal address changes. */
  currentPassword: z.string().max(200).optional(),
})

/**
 * PATCH /api/partners/portal { firstName?, lastName?, company?, address?, country?, iban?, paypalEmail?, socialMediaLink? }
 * → { partner } (v1 partner-portal update_profile; rejected partners get 403 not_active).
 */
export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireRole('partner')
    if (!(await rateLimit(`partner-profile:${user._id.toHexString()}`, 20, 600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const { currentPassword, ...patch } = Patch.parse(await readJson(request))

    // Payout target: changing it needs the password, and the partner is told by e-mail, so a
    // stolen session cannot quietly redirect the next payout.
    const current = await getPartnerByUserId(user._id)
    const norm = (v: string | null | undefined) => (v ?? '').replace(/\s+/g, '').toLowerCase()
    const payoutChanged =
      current !== null &&
      ((patch.iban !== undefined && norm(patch.iban) !== norm(revealPayout(current.iban))) ||
        (patch.paypalEmail !== undefined && norm(patch.paypalEmail) !== norm(revealPayout(current.paypalEmail))))
    if (payoutChanged) {
      if (!currentPassword) return Response.json({ error: 'password_required' }, { status: 403, headers: noStore })
      const failKey = `partner-payout-pw:${user._id.toHexString()}`
      if ((await rateCount(failKey, 900)) >= 5) return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
      const ok = user.passwordHash && user.passwordAlgo ? await verifyPassword(currentPassword, user.passwordHash, user.passwordAlgo) : false
      if (!ok) {
        await rateLimit(failKey, 5, 900)
        return Response.json({ error: 'wrong_password' }, { status: 403, headers: noStore })
      }
    }

    const partner = await updatePartnerProfile(user._id, { ...patch, paypalEmail: patch.paypalEmail || null })
    if (payoutChanged && current) {
      after(async () => {
        const mail = payoutChangedEmail(current.preferredLanguage, current.firstName)
        await sendMail({ type: 'partner_payout_changed', to: current.email, userId: user._id, subject: mail.subject, html: mail.html }).catch((error) =>
          console.error('[PARTNER] payout-change mail failed', String(error)),
        )
      })
    }
    return Response.json({ partner }, { headers: noStore })
  } catch (error) {
    return partnerErrorResponse(error)
  }
}
