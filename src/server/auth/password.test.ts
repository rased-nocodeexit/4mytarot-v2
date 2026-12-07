import bcrypt from 'bcryptjs'
import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const { hashPassword, verifyPassword } = await import('./password')

describe('passwords', () => {
  it('hashes with scrypt and verifies', async () => {
    const hash = await hashPassword('Mond-und-Sterne-2026')
    expect(hash.startsWith('scrypt$32768$8$1$')).toBe(true)
    expect(await verifyPassword('Mond-und-Sterne-2026', hash, 'scrypt')).toBe(true)
    expect(await verifyPassword('mond-und-sterne-2026', hash, 'scrypt')).toBe(false)
  })

  it('uses a fresh salt per hash', async () => {
    expect(await hashPassword('same')).not.toBe(await hashPassword('same'))
  })

  it('accepts bcrypt hashes migrated from Supabase GoTrue', async () => {
    const gotrue = await bcrypt.hash('altes-passwort', 10)
    expect(await verifyPassword('altes-passwort', gotrue, 'bcrypt')).toBe(true)
    expect(await verifyPassword('falsch', gotrue, 'bcrypt')).toBe(false)
  })

  it('rejects malformed stored hashes', async () => {
    expect(await verifyPassword('x', 'garbage', 'scrypt')).toBe(false)
  })
})
