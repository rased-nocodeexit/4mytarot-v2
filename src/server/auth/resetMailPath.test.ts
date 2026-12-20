import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const { passwordLinkPath, resetMailPath } = await import('./linkToken')
const { claimedPatterns } = await import('@/features/app/universalLinks')

describe('reset mail link', () => {
  it('points at the reset page of the language (claimed by the app), the token in the query', () => {
    expect(resetMailPath('tok_en-123', 'de')).toBe('/de/passwort-zuruecksetzen/?token=tok_en-123')
    expect(resetMailPath('a b', 'tr')).toBe('/tr/sifre-sifirla/?token=a%20b')
    for (const locale of ['de', 'en', 'es', 'fr', 'it', 'tr'] as const) {
      expect(claimedPatterns()).toContain(resetMailPath('x', locale).split('?')[0])
    }
  })

  it('leaves partner links on /api/auth/link/ (never claimed by the app)', () => {
    expect(passwordLinkPath('partner', 'tok', 'en')).toBe('/api/auth/link/?to=partner&token=tok&lang=en')
    expect(claimedPatterns().some((p) => p.startsWith('/api/'))).toBe(false)
  })
})
