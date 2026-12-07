import 'server-only'
import { createHash } from 'node:crypto'
import type { ObjectId } from 'mongodb'
import QRCode from 'qrcode'
import { rateLimit } from '@/server/rateLimit'
import { decryptSecretValue, encryptSecret, hasEncryptionKey } from '../crypto'
import { generateRecoveryCodes, generateTotpSecret, otpauthUri, verifyTotp } from '../totp'
import { AdminError } from './action'
import { adminCollections } from './db'
import type { AdminContext } from './guard'

/**
 * TOTP two-factor for admins. Secret AES-256-GCM encrypted in adminMfa (keyed by the
 * user id); a verified session carries `mfaVerifiedAt` on its `sessions` document.
 */
const hashCode = (code: string) => createHash('sha256').update(code.trim().toLowerCase()).digest('hex')

export async function mfaStatus(userId: ObjectId) {
  const { mfa } = await adminCollections()
  const doc = await mfa.findOne({ _id: userId })
  return {
    enrolled: Boolean(doc?.enabledAt),
    enabledAt: doc?.enabledAt ?? null,
    recoveryRemaining: doc?.recoveryCodeHashes.length ?? 0,
  }
}

async function markSessionVerified(sessionId: string) {
  const { sessions } = await adminCollections()
  await sessions.updateOne({ _id: sessionId }, { $set: { mfaVerifiedAt: new Date() } })
}

async function limit(userId: ObjectId) {
  if (!(await rateLimit(`admin-mfa:${userId.toHexString()}`, 10, 900))) throw new AdminError('rate_limited')
}

/** Starts (or restarts) enrollment: a new pending secret, its otpauth URI and QR SVG. */
export async function startEnrollment(ctx: AdminContext) {
  if (!hasEncryptionKey()) throw new AdminError('encryption_key_missing')
  const { mfa } = await adminCollections()
  const existing = await mfa.findOne({ _id: ctx.user._id })
  if (existing?.enabledAt) throw new AdminError('already_enrolled')
  const secret = generateTotpSecret()
  const now = new Date()
  await mfa.updateOne(
    { _id: ctx.user._id },
    {
      $set: { secretEncrypted: encryptSecret(secret), enabledAt: null, lastCounter: null, recoveryCodeHashes: [], updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  )
  const uri = otpauthUri(secret, ctx.user.email)
  const qrSvg = await QRCode.toString(uri, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' })
  return { secret, uri, qrSvg }
}

/** Confirms the pending secret with a first code; returns the one-time recovery codes. */
export async function confirmEnrollment(ctx: AdminContext, code: string): Promise<string[]> {
  await limit(ctx.user._id)
  const { mfa } = await adminCollections()
  const doc = await mfa.findOne({ _id: ctx.user._id })
  if (!doc || doc.enabledAt) throw new AdminError('not_found')
  const counter = verifyTotp(decryptSecretValue(doc.secretEncrypted), code)
  if (counter === null) throw new AdminError('mfa_invalid')
  const codes = generateRecoveryCodes()
  await mfa.updateOne(
    { _id: ctx.user._id },
    { $set: { enabledAt: new Date(), lastCounter: counter, recoveryCodeHashes: codes.map(hashCode), updatedAt: new Date() } },
  )
  await markSessionVerified(ctx.sessionId)
  return codes
}

/** Checks a TOTP or recovery code (recovery codes are consumed). Throws mfa_invalid. */
async function checkCode(ctx: AdminContext, input: { otp?: string; recovery?: string }) {
  await limit(ctx.user._id)
  const { mfa } = await adminCollections()
  const doc = await mfa.findOne({ _id: ctx.user._id })
  if (!doc?.enabledAt) throw new AdminError('not_found')
  if (input.recovery) {
    const hash = hashCode(input.recovery)
    const res = await mfa.updateOne(
      { _id: ctx.user._id, recoveryCodeHashes: hash },
      { $pull: { recoveryCodeHashes: hash }, $set: { updatedAt: new Date() } },
    )
    if (res.modifiedCount !== 1) throw new AdminError('mfa_invalid')
    return
  }
  const counter = verifyTotp(decryptSecretValue(doc.secretEncrypted), input.otp ?? '')
  // A code is accepted once (replay protection across the ±1 step window).
  if (counter === null || (doc.lastCounter !== null && counter <= doc.lastCounter)) throw new AdminError('mfa_invalid')
  await mfa.updateOne({ _id: ctx.user._id }, { $set: { lastCounter: counter, updatedAt: new Date() } })
}

export async function verifySession(ctx: AdminContext, input: { otp?: string; recovery?: string }) {
  await checkCode(ctx, input)
  await markSessionVerified(ctx.sessionId)
}

export async function disableMfa(ctx: AdminContext, otp: string) {
  await checkCode(ctx, { otp })
  const { mfa } = await adminCollections()
  await mfa.deleteOne({ _id: ctx.user._id })
}

export async function regenerateRecoveryCodes(ctx: AdminContext, otp: string): Promise<string[]> {
  await checkCode(ctx, { otp })
  const codes = generateRecoveryCodes()
  const { mfa } = await adminCollections()
  await mfa.updateOne({ _id: ctx.user._id }, { $set: { recoveryCodeHashes: codes.map(hashCode), updatedAt: new Date() } })
  return codes
}
