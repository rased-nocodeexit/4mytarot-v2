import { describe, expect, it } from 'vitest'
import {
  browserLanguage,
  TABLE_DAYS,
  bucketKeyOf,
  bucketLabel,
  isBotUserAgent,
  normalizeVisitPath,
  parseVisitorPeriod,
  periodRange,
  previousRange,
  referrerSource,
  shiftDay,
  tableBuckets,
  visitorPeriodSearch,
  weekKeyOfDay,
} from './logic'

describe('periods', () => {
  it('reads ?period= and falls back to daily', () => {
    expect(parseVisitorPeriod({ period: 'month' })).toBe('month')
    expect(parseVisitorPeriod({ period: ['year', 'day'] })).toBe('year')
    expect(parseVisitorPeriod({ period: 'decade' })).toBe('day')
    expect(parseVisitorPeriod({})).toBe('day')
    expect(visitorPeriodSearch('day')).toBe('')
    expect(visitorPeriodSearch('all')).toBe('?period=all')
  })

  it('running ranges end today', () => {
    const today = '2026-12-03' // Thursday
    expect(periodRange('day', today)).toEqual({ from: today, to: today })
    expect(periodRange('week', today)).toEqual({ from: '2026-11-30', to: today })
    expect(periodRange('month', today)).toEqual({ from: '2026-12-01', to: today })
    expect(periodRange('year', today)).toEqual({ from: '2026-01-01', to: today })
    expect(periodRange('all', today)).toBeNull()
  })

  it('previous ranges are the whole period before', () => {
    expect(previousRange('day', '2026-03-01')).toEqual({ from: '2026-02-28', to: '2026-02-28' })
    expect(previousRange('week', '2026-12-03')).toEqual({ from: '2026-11-23', to: '2026-11-29' })
    expect(previousRange('month', '2026-03-31')).toEqual({ from: '2026-02-01', to: '2026-02-28' })
    expect(previousRange('month', '2026-01-15')).toEqual({ from: '2025-12-01', to: '2025-12-31' })
    expect(previousRange('year', '2026-06-01')).toEqual({ from: '2025-01-01', to: '2025-12-31' })
    expect(previousRange('all', '2026-06-01')).toBeNull()
  })

  it('uses ISO weeks across the turn of the year', () => {
    expect(weekKeyOfDay('2026-01-01')).toBe('2026-W01')
    expect(weekKeyOfDay('2025-12-29')).toBe('2026-W01')
    expect(weekKeyOfDay('2027-01-03')).toBe('2026-W53')
    expect(periodRange('week', '2026-01-01')).toEqual({ from: '2025-12-29', to: '2026-01-01' })
    expect(bucketKeyOf('week', '2025-12-31')).toBe('2026-W01')
    expect(bucketKeyOf('month', '2025-12-31')).toBe('2025-12')
    expect(bucketKeyOf('year', '2025-12-31')).toBe('2025')
    expect(shiftDay('2024-02-28', 1)).toBe('2024-02-29')
  })
})

describe('table buckets', () => {
  it('lists the last 30 days newest first', () => {
    const rows = tableBuckets('day', '2026-12-01', '2026-01-01')
    expect(rows).toHaveLength(TABLE_DAYS)
    expect(rows[0]).toEqual({ key: '2026-12-01', from: '2026-12-01', to: '2026-12-01' })
    expect(rows.at(-1)?.key).toBe('2026-11-02')
  })

  it('leaves out rows before the first recorded day', () => {
    expect(tableBuckets('day', '2026-12-01', '2026-11-29').map((b) => b.key)).toEqual(['2026-12-01', '2026-11-30', '2026-11-29'])
    expect(tableBuckets('day', '2026-12-01', null).map((b) => b.key)).toEqual(['2026-12-01'])
  })

  it('weeks run Monday to Sunday, the current one ends today', () => {
    const rows = tableBuckets('week', '2026-12-03', '2026-11-20')
    expect(rows).toEqual([
      { key: '2026-W49', from: '2026-11-30', to: '2026-12-03' },
      { key: '2026-W48', from: '2026-11-23', to: '2026-11-29' },
      { key: '2026-W47', from: '2026-11-16', to: '2026-11-22' },
    ])
  })

  it('months and years', () => {
    expect(tableBuckets('month', '2026-03-10', '2025-12-15')).toEqual([
      { key: '2026-03', from: '2026-03-01', to: '2026-03-10' },
      { key: '2026-02', from: '2026-02-01', to: '2026-02-28' },
      { key: '2026-01', from: '2026-01-01', to: '2026-01-31' },
      { key: '2025-12', from: '2025-12-01', to: '2025-12-31' },
    ])
    expect(tableBuckets('year', '2026-03-10', '2024-07-01').map((b) => b.key)).toEqual(['2026', '2025', '2024'])
  })

  it('labels rows in the admin language', () => {
    const week = (w: number, from: string, to: string) => `KW ${w} · ${from} – ${to}`
    expect(bucketLabel('week', { key: '2026-W49', from: '2026-11-30', to: '2026-12-03' }, 'de', week)).toBe('KW 49 · 30.11. – 6.12.2026')
    expect(bucketLabel('month', { key: '2026-12', from: '2026-12-01', to: '2026-12-31' }, 'de', week)).toBe('Dezember 2026')
    expect(bucketLabel('year', { key: '2026', from: '2026-01-01', to: '2026-12-31' }, 'en', week)).toBe('2026')
    expect(bucketLabel('day', { key: '2026-12-01', from: '2026-12-01', to: '2026-12-01' }, 'en', week)).toBe('Tue, Dec 1, 2026')
  })
})

describe('incoming views', () => {
  it('accepts only site paths and normalises the trailing slash', () => {
    expect(normalizeVisitPath('/de/mondkalender')).toBe('/de/mondkalender/')
    expect(normalizeVisitPath('/en/reading/?q=1#top')).toBe('/en/reading/')
    expect(normalizeVisitPath('/de/')).toBe('/de/')
    expect(normalizeVisitPath('/admin/')).toBeNull()
    expect(normalizeVisitPath('/api/visit/')).toBeNull()
    expect(normalizeVisitPath('/xx/page/')).toBeNull()
    expect(normalizeVisitPath('https://evil.example/de/')).toBeNull()
    expect(normalizeVisitPath('//evil.example/de/')).toBeNull()
    expect(normalizeVisitPath('/de/<script>/')).toBeNull()
    expect(normalizeVisitPath(`/de/${'a'.repeat(400)}/`)).toBeNull()
    expect(normalizeVisitPath(42)).toBeNull()
  })

  it('names the referring site, not the own one', () => {
    expect(referrerSource('https://www.google.com/search?q=tarot', '4mytarot.com')).toBe('google.com')
    expect(referrerSource('https://4mytarot.com/de/', '4mytarot.com')).toBeNull()
    expect(referrerSource('https://www.4mytarot.com/de/', '4mytarot.com')).toBeNull()
    expect(referrerSource('http://localhost:3000/de/', 'localhost:3000')).toBeNull()
    expect(referrerSource('android-app://com.google.android.gm/', '4mytarot.com')).toBeNull()
    expect(referrerSource('not a url', '4mytarot.com')).toBeNull()
    expect(referrerSource('', '4mytarot.com')).toBeNull()
    expect(referrerSource(undefined, '4mytarot.com')).toBeNull()
  })

  it('recognises crawlers, previews and automated browsers', () => {
    const chrome = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
    expect(isBotUserAgent(chrome)).toBe(false)
    expect(isBotUserAgent(iphone)).toBe(false)
    for (const ua of [
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 (compatible; bingbot/2.0)',
      'facebookexternalhit/1.1',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 Chrome-Lighthouse',
      'curl/8.5.0',
      'python-requests/2.32',
      '',
      null,
    ]) {
      expect(isBotUserAgent(ua)).toBe(true)
    }
  })
})

describe('browserLanguage', () => {
  it('takes the primary subtag of the first entry', () => {
    expect(browserLanguage('de-CH,de;q=0.9,en;q=0.8')).toBe('de')
    expect(browserLanguage('EN-us')).toBe('en')
    expect(browserLanguage('tr')).toBe('tr')
  })
  it('returns null for a missing or odd header', () => {
    expect(browserLanguage(null)).toBeNull()
    expect(browserLanguage('')).toBeNull()
    expect(browserLanguage('*')).toBeNull()
  })
})
