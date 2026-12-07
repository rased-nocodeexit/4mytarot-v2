import 'server-only'
import { randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from 'node:crypto'
import bcrypt from 'bcryptjs'

/**
 * Password hashing. New hashes: scrypt (N=2^15, r=8, p=1, 64-byte key) from Node's
 * crypto, no native addon. Users migrated from Supabase keep their bcrypt hash until
 * their first successful login, which re-hashes with scrypt.
 * Stored format: scrypt$<N>$<r>$<p>$<salt b64>$<hash b64>
 */
const N = 1 << 15
const R = 8
const P = 1
const KEYLEN = 64

function scrypt(password: string, salt: Buffer, keylen: number, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scryptCb(password, salt, keylen, options, (err, key) => (err ? reject(err) : resolve(key))),
  )
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const key = await scrypt(password, salt, KEYLEN, { N, r: R, p: P, maxmem: 128 * N * R * 2 })
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${key.toString('base64')}`
}

export type PasswordAlgo = 'scrypt' | 'bcrypt'

export async function verifyPassword(password: string, stored: string, algo: PasswordAlgo): Promise<boolean> {
  if (algo === 'bcrypt') return bcrypt.compare(password, stored)
  const [scheme, n, r, p, saltB64, hashB64] = stored.split('$')
  if (scheme !== 'scrypt' || !hashB64) return false
  const expected = Buffer.from(hashB64, 'base64')
  const key = await scrypt(password, Buffer.from(saltB64, 'base64'), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 128 * Number(n) * Number(r) * 2,
  })
  return key.length === expected.length && timingSafeEqual(key, expected)
}

/** Same rule as v1 (auth.passwordTooShort): at least 8 characters. */
export const PASSWORD_MIN = 8
