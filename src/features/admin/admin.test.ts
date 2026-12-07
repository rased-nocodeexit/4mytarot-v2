import { createDecipheriv, randomBytes } from 'node:crypto'
import { ObjectId } from 'mongodb'
import { describe, expect, it } from 'vitest'
import { decryptSecretValue, encryptSecret, hasEncryptionKey } from './crypto'
import { conversionRate, lastTwelveMonths, periodStarts, revenueSeries, revenueTrend, subscriptionKind, subscriptionTier, zonedMidnight } from './dashboard/logic'
import { activeNavId, ADMIN_NAV } from './nav'
import { sanitizeDetails, serialize } from './sanitize'
import { buildUrlExport, localeOfUrl } from './site/urlExport'
import { base32Decode, base32Encode, generateTotp, hotp, otpauthUri, verifyTotp } from './totp'

describe('TOTP (RFC 6238 / 4226)', () => {
  // RFC 4226 appendix D: secret "12345678901234567890".
  const rfcSecret = Buffer.from('12345678901234567890')
  it('matches the RFC 4226 HOTP vectors', () => {
    expect([0, 1, 2, 3, 9].map((c) => hotp(rfcSecret, c))).toEqual(['755224', '287082', '359152', '969429', '520489'])
  })
  it('matches the RFC 6238 SHA-1 vectors (8 → 6 digits)', () => {
    const b32 = base32Encode(rfcSecret)
    expect(generateTotp(b32, 59_000)).toBe('287082')
    expect(generateTotp(b32, 1_111_111_109_000)).toBe('081804')
  })
  it('round-trips base32', () => {
    const buf = randomBytes(20)
    expect(base32Decode(base32Encode(buf)).equals(buf)).toBe(true)
    expect(base32Decode('gezd gnbv-gy3t')).toEqual(base32Decode('GEZDGNBVGY3T'))
  })
  it('accepts ±1 step and rejects others', () => {
    const b32 = base32Encode(rfcSecret)
    const t = 1_700_000_000_000
    const code = generateTotp(b32, t)
    expect(verifyTotp(b32, code, t)).toBe(Math.floor(t / 30_000))
    expect(verifyTotp(b32, code, t + 30_000)).not.toBeNull()
    expect(verifyTotp(b32, code, t + 90_000)).toBeNull()
    expect(verifyTotp(b32, 'abc', t)).toBeNull()
  })
  it('builds an otpauth URI', () => {
    expect(otpauthUri('ABC', 'a@b.ch')).toMatch(/^otpauth:\/\/totp\/4mytarot%20Admin%3Aa%40b\.ch\?secret=ABC&issuer=4mytarot\+Admin/)
  })
})

describe('secret encryption', () => {
  const key = randomBytes(32).toString('base64')
  it('round-trips', () => {
    expect(decryptSecretValue(encryptSecret('pässwörd', key), key)).toBe('pässwörd')
  })
  it('is readable by the mailer decryptSecret algorithm (iv.tag.data, base64 key)', () => {
    const payload = encryptSecret('smtp-pass', key)
    // Same steps as decryptSecret() in src/server/mailer.ts.
    const [iv, tag, data] = payload.split('.').map((p) => Buffer.from(p, 'base64'))
    const d = createDecipheriv('aes-256-gcm', Buffer.from(key, 'base64'), iv)
    d.setAuthTag(tag)
    expect(Buffer.concat([d.update(data), d.final()]).toString('utf8')).toBe('smtp-pass')
  })
  it('rejects a wrong key and a missing key', () => {
    const payload = encryptSecret('x', key)
    expect(() => decryptSecretValue(payload, randomBytes(32).toString('base64'))).toThrow()
    expect(hasEncryptionKey('')).toBe(false)
    expect(() => encryptSecret('x', 'short')).toThrow()
  })
})

describe('audit sanitising and serialising', () => {
  it('redacts secrets and truncates long strings', () => {
    const out = sanitizeDetails({ password: 'x', otp: '123456', code: 'SUMMER', content: 'a'.repeat(300) }) as Record<string, string>
    expect(out.password).toBe('[redacted]')
    expect(out.otp).toBe('[redacted]')
    expect(out.code).toBe('SUMMER')
    expect(out.content.length).toBeLessThan(220)
  })
  it('serialises ObjectIds and _id', () => {
    const id = new ObjectId()
    const date = new Date()
    expect(serialize({ _id: id, nested: [{ ref: id }], at: date })).toEqual({ id: id.toHexString(), nested: [{ ref: id.toHexString() }], at: date })
  })
})

describe('admin nav', () => {
  it('finds the active item by longest prefix', () => {
    expect(activeNavId('/admin/')).toBe('dashboard')
    expect(activeNavId('/admin/blog/abc/')).toBe('blog')
    expect(activeNavId('/admin/tarot-variants/')).toBe('tarot-variants')
    expect(activeNavId('/admin/email-log')).toBe('email-log')
  })
  it('keeps the v1 slugs', () => {
    const ids = ADMIN_NAV.flatMap((g) => g.items.map((i) => i.id))
    for (const v1 of ['pages', 'blog', 'media', 'lexikon', 'users', 'coupons', 'partners', 'email-test', 'email-preview', 'email-log', 'tarot-matrix', 'variants', 'tarot-debug', 'seo-articles', 'sitemap', 'social-links', 'ad-tags', 'languages', 'url-export']) {
      expect(ids).toContain(v1)
    }
  })
})

describe('dashboard logic', () => {
  it('computes Zurich period starts (CET and CEST)', () => {
    expect(zonedMidnight(2026, 1, 15).toISOString()).toBe('2026-01-14T23:00:00.000Z')
    expect(zonedMidnight(2026, 7, 1).toISOString()).toBe('2026-06-30T22:00:00.000Z')
    const s = periodStarts(new Date('2026-11-29T23:30:00Z')) // already Nov 30 in Zurich
    expect(s.today.toISOString()).toBe('2026-11-29T23:00:00.000Z')
    expect(s.month.toISOString()).toBe('2026-10-31T23:00:00.000Z')
    expect(s.year.toISOString()).toBe('2025-12-31T23:00:00.000Z')
    expect(s.twelveMonths.toISOString()).toBe('2025-11-30T23:00:00.000Z')
  })
  it('builds the 12-month series and trend', () => {
    const months = lastTwelveMonths(new Date('2026-03-10T12:00:00Z'))
    expect(months).toHaveLength(12)
    expect(months[0].month).toBe('2025-04')
    expect(months[11].month).toBe('2026-03')
    const series = revenueSeries(months, { '2026-02': 1000, '2026-03': 1500 })
    expect(series[11].revenue).toBe(15)
    expect(revenueTrend(series)).toBe(50)
    expect(revenueTrend([{ revenue: 0 }, { revenue: 5 }])).toBeUndefined()
  })
  it('classifies subscriptions like v1', () => {
    expect(subscriptionTier({ stripePriceId: 'manual_grant_yearly', stripeProductId: 'x' })).toBe('yearly')
    expect(subscriptionTier({ stripeProductId: 'prod_TuUs7HW5h3N3b0' })).toBe('monthly')
    expect(subscriptionTier({ stripeProductId: 'unknown' })).toBeNull()
    expect(subscriptionKind({ subscriptionType: 'monthly', stripeSubscriptionId: 'manual_grant_1' })).toBe('manual_grant')
    expect(subscriptionKind({ subscriptionType: 'trial', stripeSubscriptionId: 'sub_1' })).toBe('trial')
    expect(conversionRate(1, 3)).toEqual({ pool: 4, rate: 25 })
    expect(conversionRate(0, 0)).toEqual({ pool: 0, rate: 0 })
  })
})

describe('URL export', () => {
  it('formats sections and filters by language', () => {
    const groups = {
      main: [
        { url: 'https://4mytarot.com/de/', lastmod: null },
        { url: 'https://4mytarot.com/en/', lastmod: '2026-01-02T10:00:00Z' },
      ],
      lexicon: [{ url: 'https://4mytarot.com/de/lexikon/der-narr/', lastmod: '2026-02-03', noindex: true }],
      articles: [],
    }
    const all = buildUrlExport(groups, 'all', new Date('2026-11-30T08:00:00Z'))
    expect(all.count).toBe(3)
    expect(all.text).toContain('https://4mytarot.com/de/ 2026-11-30')
    expect(all.text).toContain('https://4mytarot.com/de/lexikon/der-narr/ 2026-02-03 # noindex')
    expect(all.text.startsWith('# MAIN\n')).toBe(true)
    expect(buildUrlExport(groups, 'en', new Date()).count).toBe(1)
    expect(localeOfUrl('https://4mytarot.com/tr/x/')).toBe('tr')
  })
})
