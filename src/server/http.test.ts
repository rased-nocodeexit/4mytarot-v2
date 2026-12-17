import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const { assertNotCrossSite, assertSameOrigin } = await import('./http')

const TOKEN = 'a'.repeat(43)
const req = (headers: Record<string, string>) => new Request('https://4mytarot.com/api/me', { method: 'DELETE', headers: { host: '4mytarot.com', ...headers } })
const status = (fn: () => void) => {
  try {
    fn()
    return 'ok'
  } catch (error) {
    return `${(error as { status?: number }).status} ${(error as Error).message}`
  }
}

describe('assertSameOrigin', () => {
  it('accepts same-origin cookie requests and refuses foreign or missing origins', () => {
    expect(status(() => assertSameOrigin(req({ origin: 'https://4mytarot.com', cookie: '4m_session=x' })))).toBe('ok')
    expect(status(() => assertSameOrigin(req({ origin: 'https://evil.example', cookie: '4m_session=x' })))).toBe('403 cross_origin')
    expect(status(() => assertSameOrigin(req({ cookie: '4m_session=x' })))).toBe('403 origin_required')
    expect(status(() => assertSameOrigin(req({ referer: 'https://4mytarot.com/de/' })))).toBe('ok')
    expect(status(() => assertSameOrigin(req({ origin: 'null' })))).toBe('403 bad_origin')
  })

  it('lets a bearer request through without an Origin', () => {
    expect(status(() => assertSameOrigin(req({ authorization: `Bearer ${TOKEN}` })))).toBe('ok')
    // The cookie is ignored for bearer requests, so its presence changes nothing.
    expect(status(() => assertSameOrigin(req({ authorization: `Bearer ${TOKEN}`, cookie: '4m_session=x' })))).toBe('ok')
  })

  it('still refuses a stated foreign Origin, bearer or not', () => {
    expect(status(() => assertSameOrigin(req({ authorization: `Bearer ${TOKEN}`, origin: 'https://evil.example', cookie: '4m_session=x' })))).toBe('403 cross_origin')
  })

  it('does not treat other Authorization schemes as bearer', () => {
    expect(status(() => assertSameOrigin(req({ authorization: 'Basic dXNlcjpwYXNz', cookie: '4m_session=x' })))).toBe('403 origin_required')
  })
})

describe('assertNotCrossSite (app sign-in endpoints)', () => {
  it('passes native requests without Origin and refuses foreign pages', () => {
    expect(status(() => assertNotCrossSite(req({})))).toBe('ok')
    expect(status(() => assertNotCrossSite(req({ origin: 'https://4mytarot.com' })))).toBe('ok')
    expect(status(() => assertNotCrossSite(req({ origin: 'https://evil.example' })))).toBe('403 cross_origin')
  })
})
