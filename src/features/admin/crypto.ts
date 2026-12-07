/**
 * AES-256-GCM encryption for admin-stored secrets (SMTP password, TOTP secrets).
 *
 * Format (must stay identical to decryptSecret() in src/server/mailer.ts):
 *   key     = base64-decoded env SETTINGS_ENCRYPTION_KEY (32 bytes)
 *   payload = "<iv>.<tag>.<data>", each part base64 (iv 12 bytes, tag 16 bytes)
 *
 * Pure node:crypto (no server-only import) so tests can use it.
 */
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

export class MissingKeyError extends Error {
  constructor() {
    super('SETTINGS_ENCRYPTION_KEY must be a base64-encoded 32-byte key')
  }
}

function key(secret: string | undefined): Buffer {
  const buf = Buffer.from(secret ?? '', 'base64')
  if (buf.length !== 32) throw new MissingKeyError()
  return buf
}

export function hasEncryptionKey(secret = process.env.SETTINGS_ENCRYPTION_KEY): boolean {
  try {
    key(secret)
    return true
  } catch {
    return false
  }
}

export function encryptSecret(plain: string, secret = process.env.SETTINGS_ENCRYPTION_KEY): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key(secret), iv)
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return [iv, tag, data].map((b) => b.toString('base64')).join('.')
}

/** Throws on a wrong key, a tampered value or a malformed payload. */
export function decryptSecretValue(payload: string, secret = process.env.SETTINGS_ENCRYPTION_KEY): string {
  const parts = payload.split('.')
  if (parts.length !== 3) throw new Error('malformed secret')
  const [iv, tag, data] = parts.map((p) => Buffer.from(p, 'base64'))
  const decipher = createDecipheriv('aes-256-gcm', key(secret), iv, { authTagLength: 16 })
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
}
