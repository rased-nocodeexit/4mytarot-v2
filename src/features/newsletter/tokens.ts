/**
 * Tokens of the daily horoscope mail. Pure functions (node:crypto only), unit-tested.
 *
 * - Confirmation token: 32 random bytes (base64url) in the link; only its SHA-256 is stored.
 * - Subscriber unsubscribe token: 32 random bytes, stored as is (every daily mail carries it).
 * - Member unsubscribe token: "m.<userId>.<HMAC>", so a member can unsubscribe in one click
 *   (RFC 8058) without a stored token; the HMAC key derives from a server secret.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/
const MEMBER_TOKEN_RE = /^m\.([0-9a-f]{24})\.([A-Za-z0-9_-]{43})$/

export const newToken = () => randomBytes(32).toString('base64url')

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export const isToken = (v: unknown): v is string => typeof v === 'string' && TOKEN_RE.test(v)

/** Server secret for member tokens; null when none is configured (then links go to the settings page). */
export function memberTokenSecret(env: Record<string, string | undefined> = process.env): string | null {
  const secret = env.SETTINGS_ENCRYPTION_KEY?.trim() || env.CRON_SECRET?.trim() || ''
  return secret.length >= 16 ? secret : null
}

const memberMac = (userId: string, secret: string) => createHmac('sha256', secret).update(`daily-horoscope-unsubscribe:${userId}`).digest('base64url')

export function memberToken(userId: string, secret: string): string {
  return `m.${userId}.${memberMac(userId, secret)}`
}

/** The user id (hex) of a valid member token, else null. */
export function verifyMemberToken(token: string, secret: string | null): string | null {
  if (!secret) return null
  const m = MEMBER_TOKEN_RE.exec(token)
  if (!m) return null
  const expected = Buffer.from(memberMac(m[1], secret))
  const given = Buffer.from(m[2])
  return expected.length === given.length && timingSafeEqual(expected, given) ? m[1] : null
}

export const isMemberToken = (v: unknown): v is string => typeof v === 'string' && MEMBER_TOKEN_RE.test(v)
