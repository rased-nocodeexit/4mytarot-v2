import 'server-only'
import { randomBytes, randomInt } from 'node:crypto'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import { hashToken } from './session'

/**
 * One-time tokens for email verification and password reset. Only hashes are stored.
 * Verification mails carry both a link and a 6-digit code (v1 asked for the code).
 */
export type TokenType = 'verify_email' | 'reset_password'

interface TokenDoc {
  _id: string
  userId: ObjectId
  type: TokenType
  codeHash: string | null
  attempts: number
  createdAt: Date
  expiresAt: Date
  /** verify_email: the password chosen at sign-up, applied when the same browser verifies. */
  pendingPasswordHash?: string | null
  /** verify_email: hash of the sign-up cookie of the browser that chose that password. */
  signupNonceHash?: string | null
}

/** Password and browser of a sign-up, kept with its verification token. */
export interface PendingSignup {
  passwordHash: string
  nonce: string
}

/** A consumed verification: whose, and the sign-up it belongs to. */
export interface ConsumedVerification {
  userId: ObjectId
  pendingPasswordHash: string | null
  signupNonceHash: string | null
}

const TTL: Record<TokenType, number> = { verify_email: 24 * 3600, reset_password: 3600 }

async function col() {
  return (await getDb()).collection<TokenDoc>('authTokens')
}

export async function issueToken(userId: ObjectId, type: TokenType, pending?: PendingSignup): Promise<{ token: string; code: string }> {
  const token = randomBytes(32).toString('base64url')
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  const tokens = await col()
  // A new verification mail keeps the sign-up it belongs to (resend), unless a new sign-up replaces it.
  let signup: Pick<TokenDoc, 'pendingPasswordHash' | 'signupNonceHash'> = {}
  if (type === 'verify_email') {
    if (pending) signup = { pendingPasswordHash: pending.passwordHash, signupNonceHash: hashToken(pending.nonce) }
    else {
      const prev = await tokens.findOne({ userId, type })
      signup = { pendingPasswordHash: prev?.pendingPasswordHash ?? null, signupNonceHash: prev?.signupNonceHash ?? null }
    }
  }
  await tokens.deleteMany({ userId, type })
  await tokens.insertOne({
    _id: hashToken(token),
    userId,
    type,
    codeHash: type === 'verify_email' ? hashToken(`${userId.toHexString()}:${code}`) : null,
    attempts: 0,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + TTL[type] * 1000),
    ...signup,
  })
  return { token, code }
}

/** Consumes a link token; returns the user id or null. */
export async function consumeToken(token: string, type: TokenType): Promise<ObjectId | null> {
  const doc = await (await col()).findOneAndDelete({ _id: hashToken(token), type, expiresAt: { $gt: new Date() } })
  return doc?.userId ?? null
}

const consumed = (doc: TokenDoc): ConsumedVerification => ({
  userId: doc.userId,
  pendingPasswordHash: doc.pendingPasswordHash ?? null,
  signupNonceHash: doc.signupNonceHash ?? null,
})

/** Consumes the link token of a verification mail. */
export async function consumeVerifyLink(token: string): Promise<ConsumedVerification | null> {
  const doc = await (await col()).findOneAndDelete({ _id: hashToken(token), type: 'verify_email', expiresAt: { $gt: new Date() } })
  return doc ? consumed(doc) : null
}

/** Consumes a 6-digit verification code (max 5 attempts per issued code). */
export async function consumeCode(userId: ObjectId, code: string): Promise<ConsumedVerification | null> {
  const tokens = await col()
  const doc = await tokens.findOne({ userId, type: 'verify_email', expiresAt: { $gt: new Date() } })
  if (!doc || doc.attempts >= 5) return null
  if (doc.codeHash !== hashToken(`${userId.toHexString()}:${code.trim()}`)) {
    await tokens.updateOne({ _id: doc._id }, { $inc: { attempts: 1 } })
    return null
  }
  // Atomic: two parallel requests with the right code cannot both succeed.
  const taken = await tokens.findOneAndDelete({ _id: doc._id })
  return taken ? consumed(taken) : null
}

