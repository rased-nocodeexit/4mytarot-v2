'use server'

import { z } from 'zod'
import { adminAction } from '../server/action'
import { confirmEnrollment, disableMfa, regenerateRecoveryCodes, startEnrollment, verifySession } from '../server/mfa'

const Otp = z.string().trim().regex(/^\d{6}$/, 'mfa_invalid')

export const startMfaEnrollment = adminAction('mfa.startEnrollment', z.object({}), async (_input, ctx) => {
  ctx.audit(`user:${ctx.user._id.toHexString()}`, null)
  return startEnrollment(ctx)
}, { allowUnenrolled: true })

export const confirmMfaEnrollment = adminAction('mfa.enable', z.object({ otp: Otp }), async ({ otp }, ctx) => {
  ctx.audit(`user:${ctx.user._id.toHexString()}`, null)
  return { recoveryCodes: await confirmEnrollment(ctx, otp) }
}, { allowUnenrolled: true })

/** The verification step after login — the only action allowed before MFA is verified. */
export const verifyMfa = adminAction(
  'mfa.verify',
  z.union([z.object({ otp: Otp }), z.object({ recovery: z.string().trim().min(8).max(20) })]),
  async (input, ctx) => {
    ctx.audit(`user:${ctx.user._id.toHexString()}`, { method: 'otp' in input ? 'totp' : 'recovery' })
    await verifySession(ctx, input)
    return { verified: true }
  },
  { allowUnverifiedMfa: true },
)

export const disableMfaAction = adminAction('mfa.disable', z.object({ otp: Otp }), async ({ otp }, ctx) => {
  ctx.audit(`user:${ctx.user._id.toHexString()}`, null)
  await disableMfa(ctx, otp)
  return { disabled: true }
})

export const regenerateMfaRecovery = adminAction('mfa.regenerateRecovery', z.object({ otp: Otp }), async ({ otp }, ctx) => {
  ctx.audit(`user:${ctx.user._id.toHexString()}`, null)
  return { recoveryCodes: await regenerateRecoveryCodes(ctx, otp) }
})
