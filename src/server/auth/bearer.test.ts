import { describe, expect, it, vi } from 'vitest'
import { hasBearer, parseBearer, pickCredential } from './bearer'

const TOKEN = 'A'.repeat(20) + '_-' + 'b'.repeat(21) // 43 base64url characters, like ours

describe('bearer credentials', () => {
  it('parses the Bearer scheme', () => {
    expect(parseBearer(`Bearer ${TOKEN}`)).toBe(TOKEN)
    expect(parseBearer(`bearer   ${TOKEN}  `)).toBe(TOKEN)
    expect(parseBearer(null)).toBeUndefined()
    expect(parseBearer('')).toBeUndefined()
    expect(parseBearer(`Basic ${TOKEN}`)).toBeUndefined()
    expect(parseBearer(`Bearer${TOKEN}`)).toBeUndefined()
  })

  it('treats a malformed bearer token as a bearer request without a token', () => {
    expect(parseBearer('Bearer')).toBeNull()
    expect(parseBearer('Bearer short')).toBeNull()
    expect(parseBearer('Bearer has spaces in it but is long enough')).toBeNull()
    expect(parseBearer(`Bearer ${'x'.repeat(200)}`)).toBeNull()
    expect(parseBearer('Bearer abc.def.ghi-jkl-mno-pqr-stu')).toBeNull()
  })

  it('ignores the cookie entirely when a Bearer header is present', () => {
    const cookie = vi.fn(() => 'cookie-token')
    expect(pickCredential(`Bearer ${TOKEN}`, cookie)).toEqual({ kind: 'bearer', token: TOKEN })
    expect(pickCredential('Bearer nonsense', cookie)).toEqual({ kind: 'bearer', token: null })
    expect(cookie).not.toHaveBeenCalled()
  })

  it('falls back to the cookie without a Bearer header', () => {
    expect(pickCredential(null, () => 'cookie-token')).toEqual({ kind: 'cookie', token: 'cookie-token' })
    expect(pickCredential('Basic abc', () => undefined)).toEqual({ kind: 'cookie', token: null })
  })

  it('tells bearer requests apart', () => {
    expect(hasBearer(new Headers({ authorization: `Bearer ${TOKEN}` }))).toBe(true)
    expect(hasBearer(new Headers({ authorization: 'Bearer x' }))).toBe(true)
    expect(hasBearer(new Headers({ cookie: `4m_session=${TOKEN}` }))).toBe(false)
  })
})
