/**
 * TOTP (RFC 6238, SHA-1, 6 digits, 30 s) with node:crypto only — compatible with
 * Google Authenticator, 1Password, Authy, Aegis … Pure module, unit-tested.
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
export const TOTP_PERIOD = 30
export const TOTP_DIGITS = 6

export function base32Encode(buf: Buffer): string {
  let bits = 0
  let value = 0
  let out = ''
  for (const byte of buf) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31]
  return out
}

export function base32Decode(input: string): Buffer {
  const clean = input.toUpperCase().replace(/[\s=-]/g, '')
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const ch of clean) {
    const idx = ALPHABET.indexOf(ch)
    if (idx === -1) throw new Error('invalid base32')
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Buffer.from(out)
}

/** 160-bit random secret, base32. */
export function generateTotpSecret(): string {
  return base32Encode(randomBytes(20))
}

export function hotp(secret: Buffer, counter: number, digits = TOTP_DIGITS): string {
  const msg = Buffer.alloc(8)
  msg.writeBigUInt64BE(BigInt(counter))
  const mac = createHmac('sha1', secret).update(msg).digest()
  const offset = mac[mac.length - 1] & 0xf
  const code = (mac.readUInt32BE(offset) & 0x7fffffff) % 10 ** digits
  return code.toString().padStart(digits, '0')
}

export function totpCounter(timeMs: number, period = TOTP_PERIOD): number {
  return Math.floor(timeMs / 1000 / period)
}

export function generateTotp(secretBase32: string, timeMs = Date.now()): string {
  return hotp(base32Decode(secretBase32), totpCounter(timeMs))
}

/**
 * Checks a code against the current step and ±`window` steps (clock drift).
 * Returns the matched counter (store it to refuse replays) or null.
 */
export function verifyTotp(secretBase32: string, code: string, timeMs = Date.now(), window = 1): number | null {
  const clean = code.replace(/\s/g, '')
  if (!/^\d{6}$/.test(clean)) return null
  const secret = base32Decode(secretBase32)
  const now = totpCounter(timeMs)
  for (let i = -window; i <= window; i++) {
    const candidate = hotp(secret, now + i)
    if (timingSafeEqual(Buffer.from(candidate), Buffer.from(clean))) return now + i
  }
  return null
}

export function otpauthUri(secretBase32: string, account: string, issuer = '4mytarot Admin'): string {
  const label = encodeURIComponent(`${issuer}:${account}`)
  const params = new URLSearchParams({
    secret: secretBase32,
    issuer,
    algorithm: 'SHA1',
    digits: String(TOTP_DIGITS),
    period: String(TOTP_PERIOD),
  })
  return `otpauth://totp/${label}?${params.toString()}`
}

/** One-time recovery codes ("xxxx-xxxx", lowercase hex). */
export function generateRecoveryCodes(count = 8): string[] {
  return Array.from({ length: count }, () => {
    const hex = randomBytes(4).toString('hex')
    return `${hex.slice(0, 4)}-${hex.slice(4)}`
  })
}
