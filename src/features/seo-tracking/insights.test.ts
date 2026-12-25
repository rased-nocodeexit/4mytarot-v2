import { describe, expect, it } from 'vitest'
import type { SeoIndexRow, SeoSnapshot, SeoTotals } from '@/db/schemas/seo'
import { LOCALES } from '@/routes/locales'
import { addTotals, backlinksDue, countTrend, coverageKey, dominantWeek, fourWeeksBefore, localeShares, missingUrls, placeTrend, priorityGroups, recentQueries, resultsPage, versionState } from './insights'

const totals = (impressions: number, clicks = 0, position = 0): SeoTotals => ({ impressions, clicks, ctr: impressions ? clicks / impressions : 0, position })
const row = (over: Partial<SeoIndexRow>): SeoIndexRow => ({
  url: 'https://4mytarot.com/de/x/',
  locale: 'de',
  page: 'yesNo',
  coverage: 'Submitted and indexed',
  verdict: 'PASS',
  indexed: true,
  lastCrawl: null,
  otherCanonical: null,
  search28: totals(0),
  ...over,
})
const snap = (weekStart: string, over: Partial<SeoSnapshot> = {}): SeoSnapshot => ({
  _id: weekStart,
  weekStart,
  weekEnd: weekStart,
  backfilled: false,
  week: totals(0),
  last28: totals(0),
  byLocale: Object.fromEntries(LOCALES.map((l) => [l, totals(0)])) as SeoSnapshot['byLocale'],
  buckets: { top10: 0, top20: 0, top50: 0, all: 0 },
  buckets28: { top10: 0, top20: 0, top50: 0, all: 0 },
  pagesWithImpressions28: 0,
  topQueries: [],
  keywords: [],
  index: [],
  sitemaps: [],
  createdAt: new Date(0),
  updatedAt: new Date(0),
  ...over,
})

describe('trends', () => {
  it('calls small changes of small numbers the same', () => {
    expect(countTrend(72, 59)).toBe('same')
    expect(countTrend(6, 3)).toBe('same')
    expect(countTrend(0, 0)).toBe('same')
  })
  it('sees clear changes in both directions', () => {
    expect(countTrend(200, 72)).toBe('up')
    expect(countTrend(72, 200)).toBe('down')
    expect(countTrend(72, null)).toBe('none')
  })
  it('treats a smaller place as better and ignores weeks without a place', () => {
    expect(placeTrend(30, 42)).toBe('up')
    expect(placeTrend(42, 30)).toBe('down')
    expect(placeTrend(39, 41)).toBe('same')
    expect(placeTrend(39, 0)).toBe('none')
    expect(placeTrend(0, 39)).toBe('none')
  })
  it('turns a place into a page of the results', () => {
    expect([1, 10, 10.4, 11, 38.9, 101].map(resultsPage)).toEqual([1, 1, 1, 2, 4, 11])
  })
})

describe('four weeks', () => {
  it('compares with the snapshot exactly four weeks earlier', () => {
    const snaps = ['2026-11-16', '2026-11-23', '2026-12-14'].map((d) => snap(d))
    expect(fourWeeksBefore(snaps, snaps[2])?.weekStart).toBe('2026-11-16')
    expect(fourWeeksBefore(snaps.slice(1), snaps[2])).toBeNull()
  })
  it('weights the place by impressions', () => {
    expect(addTotals([totals(10, 1, 10), totals(30, 1, 50)])).toEqual({ clicks: 2, impressions: 40, ctr: 0.05, position: 40 })
    expect(addTotals([])).toEqual(totals(0))
  })
  it('merges the search terms of the last four weeks only', () => {
    const week = (d: string, n: number) => snap(d, { topQueries: [{ query: 'tarot', ...totals(n, 1, 20) }] })
    const snaps = [week('2026-11-16', 100), week('2026-11-23', 1), week('2026-11-30', 2), week('2026-12-07', 3), week('2026-12-14', 4)]
    expect(recentQueries(snaps)).toEqual([expect.objectContaining({ query: 'tarot', impressions: 10, clicks: 4, position: 20 })])
  })
  it('gives the share of every language, also without any impressions', () => {
    const byLocale = { ...snap('2026-12-14').byLocale, tr: totals(30), de: totals(10) }
    const shares = localeShares([snap('2026-12-14', { byLocale })])
    expect(shares).toHaveLength(LOCALES.length)
    expect(shares.slice(0, 2)).toEqual([
      { locale: 'tr', share: 0.75 },
      { locale: 'de', share: 0.25 },
    ])
    expect(localeShares([snap('2026-12-14')]).every((l) => l.share === 0)).toBe(true)
  })
  it('names a week that brought a large part of the four', () => {
    const weeks = (counts: number[]) => ['2026-10-26', '2026-11-02', '2026-11-09', '2026-11-16'].map((d, i) => snap(d, { week: totals(counts[i]), last28: totals(counts.reduce((a, b) => a + b)) }))
    const spike = weeks([58, 14, 31, 15])
    expect(dominantWeek(spike, spike[3])?.weekStart).toBe('2026-10-26')
    const even = weeks([20, 14, 31, 25])
    expect(dominantWeek(even, even[3])).toBeNull()
    const none = weeks([0, 0, 0, 0])
    expect(dominantWeek(none, none[3])).toBeNull()
  })
})

describe('priority pages', () => {
  it('names the state of a language version', () => {
    expect(versionState(row({ indexed: false }))).toBe('missing')
    expect(versionState(row({}))).toBe('listed')
    expect(versionState(row({ search28: totals(3, 0, 12) }))).toBe('shown')
    expect(versionState(row({ indexed: false, error: 'quota' }))).toBe('unknown')
  })
  it('groups versions by page in language order with the earlier keyword place', () => {
    const keyword = { locale: 'de' as const, page: 'yesNo', keyword: 'ja nein tarot', bestPage: null }
    const latest = snap('2026-12-14', { index: [row({ locale: 'en', indexed: false }), row({})], keywords: [{ ...keyword, ...totals(5, 0, 40) }] })
    const [group, ...rest] = priorityGroups(latest, snap('2026-12-07', { keywords: [{ ...keyword, ...totals(5, 0, 55) }] }))
    expect(rest).toEqual([])
    expect(group).toMatchObject({ page: 'yesNo', indexed: 1 })
    expect(group.versions.map((v) => v.row.locale)).toEqual(['de', 'en'])
    expect(group.versions[0]).toMatchObject({ keyword: { position: 40 }, keywordBefore: 55 })
    expect(group.versions[1]).toMatchObject({ keyword: null, keywordBefore: 0 })
  })
  it('lists missing pages German first and leaves failed checks out', () => {
    const latest = snap('2026-12-14', {
      index: [row({ url: 'en', locale: 'en', indexed: false }), row({ url: 'de', indexed: false }), row({ url: 'ok' }), row({ url: 'failed', indexed: false, error: 'quota' })],
    })
    expect(missingUrls(latest)).toEqual(['de', 'en'])
  })
  it('explains the coverage texts of Search Console', () => {
    expect(coverageKey('Submitted and indexed')).toBe('indexed')
    expect(coverageKey('Discovered - currently not indexed')).toBe('discovered')
    expect(coverageKey('Crawled - currently not indexed')).toBe('crawled')
    expect(coverageKey('URL is unknown to Google')).toBe('unknown')
    expect(coverageKey('Duplicate, Google chose different canonical than user')).toBe('duplicate')
    expect(coverageKey('Page with redirect')).toBeNull()
    expect(coverageKey(null)).toBeNull()
  })
})

describe('backlinksDue', () => {
  it('asks again after a week and when nothing was entered', () => {
    expect(backlinksDue(null, '2026-12-26')).toBe(true)
    expect(backlinksDue('2026-12-18', '2026-12-26')).toBe(true)
    expect(backlinksDue('2026-12-19', '2026-12-26')).toBe(false)
  })
})
