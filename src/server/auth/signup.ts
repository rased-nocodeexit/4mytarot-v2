import 'server-only'
import { randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import type { User } from '@/db/schemas/users'
import { SECURE, hashToken } from './session'
import type { ConsumedVerification } from './tokens'
import { usersCol } from './users'

/**
 * Binds a sign-up to the browser (or app install) that made it. The password chosen at
 * sign-up is stored with the verification token and applied only when that same client
 * verifies (code or link). Otherwise a stranger who registered someone else's address first,
 * or re-registered it while the owner waited for the mail, could choose the password of the
 * owner's account.
 *
 * Browsers keep the binding nonce in a cookie; the apps get it in the register response
 * (`signupToken`) and send it back with the code (docs/app/API.md).
 */
const SIGNUP_COOKIE = SECURE ? '__Host-4m_signup' : '4m_signup'

/** A fresh binding nonce (the app variant: returned to the app instead of set as a cookie). */
export const newSignupNonce = () => randomBytes(32).toString('base64url')

/** Sets the sign-up cookie (24 h, like the verification token) and returns its value. */
export async function startSignup(): Promise<string> {
  const nonce = newSignupNonce()
  ;(await cookies()).set(SIGNUP_COOKIE, nonce, { httpOnly: true, secure: SECURE, sameSite: 'lax', path: '/', maxAge: 24 * 3600 })
  return nonce
}

/**
 * Marks the address verified. The sign-up's password is set when `nonce` is the one of the
 * sign-up; a contested sign-up verified elsewhere keeps no password (the owner sets one with
 * "forgot password"). An account that is already verified is left as it is.
 */
export async function completeVerificationWith(v: ConsumedVerification, nonce: string | null | undefined): Promise<{ sameClient: boolean }> {
  const sameClient = Boolean(nonce && v.signupNonceHash && hashToken(nonce) === v.signupNonceHash)
  const now = new Date()
  const set: Partial<User> = { emailVerified: now, updatedAt: now }
  if (sameClient && v.pendingPasswordHash) {
    set.passwordHash = v.pendingPasswordHash
    set.passwordAlgo = 'scrypt'
  }
  await (await usersCol()).updateOne({ _id: v.userId, emailVerified: null }, { $set: set })
  return { sameClient }
}

/** The browser variant: the nonce comes from the sign-up cookie, which is used up. */
export async function completeVerification(v: ConsumedVerification): Promise<{ sameBrowser: boolean }> {
  const jar = await cookies()
  const { sameClient } = await completeVerificationWith(v, jar.get(SIGNUP_COOKIE)?.value)
  if (sameClient) jar.delete(SIGNUP_COOKIE)
  return { sameBrowser: sameClient }
}
