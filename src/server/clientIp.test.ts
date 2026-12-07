import { describe, expect, it } from 'vitest'
import { pickClientIp } from './clientIp'

const from = (headers: Record<string, string>) => (name: string) => headers[name] ?? null

describe('client IP behind one reverse proxy (no Cloudflare)', () => {
  it('uses the address the proxy wrote', () => {
    expect(pickClientIp(from({ 'x-forwarded-for': '203.0.113.7' }), '')).toBe('203.0.113.7')
  })
  it('ignores entries a client put in front of it (nginx appends)', () => {
    expect(pickClientIp(from({ 'x-forwarded-for': '1.1.1.1, 9.9.9.9 , 203.0.113.7' }), '')).toBe('203.0.113.7')
  })
  it('never reads cf-connecting-ip unless pinned: without Cloudflare it is client input', () => {
    expect(pickClientIp(from({ 'cf-connecting-ip': '1.2.3.4', 'x-forwarded-for': '203.0.113.7' }), '')).toBe('203.0.113.7')
    expect(pickClientIp(from({ 'cf-connecting-ip': '1.2.3.4' }), '')).toBeNull()
  })
  it('falls back to x-real-ip, then to none', () => {
    expect(pickClientIp(from({ 'x-real-ip': '203.0.113.9' }), '')).toBe('203.0.113.9')
    expect(pickClientIp(from({}), '')).toBeNull()
    expect(pickClientIp(from({ 'x-forwarded-for': ' , ' }), '')).toBeNull()
  })
  it('reads only the pinned header when TRUSTED_IP_HEADER is set', () => {
    const headers = from({ 'cf-connecting-ip': '198.51.100.4', 'x-forwarded-for': '203.0.113.7', 'x-real-ip': '203.0.113.9' })
    expect(pickClientIp(headers, 'CF-Connecting-IP')).toBe('198.51.100.4')
    expect(pickClientIp(headers, ' x-real-ip ')).toBe('203.0.113.9')
    expect(pickClientIp(from({ 'x-forwarded-for': '203.0.113.7' }), 'x-real-ip')).toBeNull()
  })
})
