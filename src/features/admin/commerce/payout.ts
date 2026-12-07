/**
 * Partner payout details (IBAN / PayPal) are encrypted at rest with the admin secret
 * format of ../crypto.ts ("<iv>.<tag>.<data>", AES-256-GCM, SETTINGS_ENCRYPTION_KEY).
 * Rows migrated from v1 are still plaintext; they are shown as stored and encrypted the
 * next time an admin saves them. Pure (node:crypto only), unit-tested.
 */
import { decryptSecretValue, encryptSecret, hasEncryptionKey } from '../crypto'

const B64 = /^[A-Za-z0-9+/]+={0,2}$/
/** An early v2 draft prefixed payloads with "enc:"; still accepted when reading. */
const LEGACY_PREFIX = 'enc:'
const unprefixed = (value: string) => (value.startsWith(LEGACY_PREFIX) ? value.slice(LEGACY_PREFIX.length) : value)

/** True for a value in the encrypted payload format (never true for an IBAN or e-mail). */
export function isSealed(value: string | null | undefined): boolean {
  if (!value) return false
  const parts = unprefixed(value).split('.')
  if (parts.length !== 3 || !parts.every((p) => p.length > 0 && B64.test(p))) return false
  return Buffer.from(parts[0], 'base64').length === 12 && Buffer.from(parts[1], 'base64').length === 16
}

export type Revealed = { value: string | null; error: 'key_missing' | 'unreadable' | null }

/** Decrypts a stored payout value; plaintext legacy values pass through. */
export function revealPayout(stored: string | null | undefined, secret = process.env.SETTINGS_ENCRYPTION_KEY): Revealed {
  if (!stored) return { value: null, error: null }
  if (!isSealed(stored)) return { value: stored, error: null }
  if (!hasEncryptionKey(secret)) return { value: null, error: 'key_missing' }
  try {
    return { value: decryptSecretValue(unprefixed(stored), secret), error: null }
  } catch {
    return { value: null, error: 'unreadable' }
  }
}

export class PayoutKeyMissingError extends Error {
  constructor() {
    super('encryption_key_missing')
  }
}

/** Encrypts a payout value for storage (null / empty → null). Throws without a key. */
export function sealPayout(plain: string | null | undefined, secret = process.env.SETTINGS_ENCRYPTION_KEY): string | null {
  const v = plain?.trim() ?? ''
  if (!v) return null
  if (!hasEncryptionKey(secret)) throw new PayoutKeyMissingError()
  return encryptSecret(v, secret)
}

/** IBAN as entered → stored form (spaces removed like the public signup does, upper case). */
export const normaliseIban = (v: string) => v.replace(/\s+/g, '').toUpperCase()
