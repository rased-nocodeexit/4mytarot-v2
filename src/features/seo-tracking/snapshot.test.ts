import { describe, expect, it } from 'vitest'
import { bucketsOf, buildSnapshot, isoWeekId, latestCompleteWeek, sumRows, weekBefore, type GscClient, type GscQuery, type GscRow, type PriorityUrl } from './snapshot'

const row = (keys: string[] | undefined, clicks: number, impressions: number, position: number): GscRow => ({ keys, clicks, impressions, ctr: impressions ? clicks / impressions : 0, position })

/** Fake Search Console: answers by the shape of the query and records every call. */
function fakeClient(): GscClient & { calls: GscQuery[]; inspected: string[] } {
  const calls: GscQuery[] = []
  const inspected: string[] = []
  return {
    calls,
    inspected,
    async query(q) {
      calls.push(q)
      const dims = q.dimensions?.join(',') ?? ''
      const filter = q.filters?.[0]
      if (!dims && !filter) return [row(undefined, 4, q.endDate === '2026-12-20' && q.startDate === '2026-12-14' ? 30 : 73, 40.8)]
      if (!dims && filter?.dimension === 'page' && filter.operator === 'contains') return filter.expression.endsWith('/de/') ? [row(undefined, 3, 20, 35)] : []
      if (!dims && filter?.dimension === 'page') return [row(undefined, 1, 5, 12)]
      if (dims === 'query') return [row(['a'], 1, 9, 4), row(['b'], 0, 3, 15), row(['c'], 0, 12, 48), row(['d'], 0, 1, 80)]
      if (dims === 'page' && filter?.dimension === 'query') return filter.expression === 'ja nein tarot' ? [row(['https://x.test/de/ja-nein-tarot/'], 1, 6, 18), row(['https://x.test/de/'], 0, 2, 30)] : []
      if (dims === 'page') return [row(['https://x.test/de/'], 1, 5, 9), row(['https://x.test/en/'], 0, 0, 0)]
      return []
    },
    async inspect(url) {
      inspected.push(url)
      return url.includes('/en/') ? { verdict: 'NEUTRAL', coverageState: 'URL is unknown to Google' } : { verdict: 'PASS', coverageState: 'Submitted and indexed', lastCrawlTime: '2026-12-22T10:00:00Z', googleCanonical: url }
    },
    async sitemaps() {
      return [{ path: 'https://x.test/sitemap.xml', lastDownloaded: '2026-12-23T01:00:00Z', errors: '0', warnings: '1', contents: [{ submitted: '2074' }] }]
    },
  }
}

const priority: PriorityUrl[] = [
  { page: 'yesNo', locale: 'de', url: 'https://x.test/de/ja-nein-tarot/', keyword: 'ja nein tarot' },
  { page: 'yesNo', locale: 'en', url: 'https://x.test/en/yes-no-tarot/', keyword: 'yes or no tarot' },
]

describe('weeks', () => {
  it('takes the last Monday–Sunday week with data (three days of delay, Pacific time)', () => {
    // Wednesday 24 Dec 2026, 05:30 UTC = Tuesday 23 Dec in California → cutoff 20 Dec (Sunday).
    expect(latestCompleteWeek(new Date('2026-12-24T05:30:00Z'))).toEqual({ start: '2026-12-14', end: '2026-12-20' })
    // Thursday 31 Dec: cutoff Monday 28 Dec → the week ending 27 Dec.
    expect(latestCompleteWeek(new Date('2026-12-31T18:00:00Z'))).toEqual({ start: '2026-12-21', end: '2026-12-27' })
    expect(weekBefore({ start: '2026-12-14', end: '2026-12-20' }, 2)).toEqual({ start: '2026-11-30', end: '2026-12-06' })
  })

  it('names weeks by ISO week, also across the new year', () => {
    expect(isoWeekId('2026-12-14')).toBe('2026-W51')
    expect(isoWeekId('2026-12-28')).toBe('2026-W53')
    expect(isoWeekId('2027-01-04')).toBe('2027-W01')
  })
})

describe('aggregation', () => {
  it('weights the position by impressions and counts the top 10/20/50', () => {
    expect(sumRows([row(['x'], 1, 6, 18), row(['y'], 0, 2, 30)])).toEqual({ clicks: 1, impressions: 8, ctr: 1 / 8, position: 21 })
    expect(sumRows([])).toEqual({ clicks: 0, impressions: 0, ctr: 0, position: 0 })
    expect(bucketsOf([row(['a'], 0, 1, 4), row(['b'], 0, 1, 15), row(['c'], 0, 1, 48), row(['d'], 0, 1, 80)])).toEqual({ top10: 1, top20: 2, top50: 3, all: 4 })
  })
})

describe('buildSnapshot', () => {
  const week = { start: '2026-12-14', end: '2026-12-20' }
  const now = new Date('2026-12-24T05:30:00Z')

  it('reports property totals, languages, keywords, index status and sitemaps', async () => {
    const client = fakeClient()
    const s = await buildSnapshot({ client, week, origin: 'https://x.test', priority, now })
    expect(s._id).toBe('2026-W51')
    expect(s.week).toMatchObject({ impressions: 30, clicks: 4 })
    // 28 days ending with the week.
    expect(client.calls.find((c) => !c.dimensions && !c.filters && c.startDate === '2026-11-23')).toBeTruthy()
    expect(s.last28.impressions).toBe(73)
    expect(s.byLocale.de).toMatchObject({ impressions: 20, clicks: 3 })
    expect(s.byLocale.fr).toEqual({ clicks: 0, impressions: 0, ctr: 0, position: 0 })
    expect(s.buckets).toEqual({ top10: 1, top20: 2, top50: 3, all: 4 })
    expect(s.pagesWithImpressions28).toBe(1)
    expect(s.topQueries[0]).toMatchObject({ query: 'c', impressions: 12 })

    expect(s.keywords).toEqual([
      expect.objectContaining({ page: 'yesNo', locale: 'de', keyword: 'ja nein tarot', impressions: 8, position: 21, bestPage: 'https://x.test/de/ja-nein-tarot/' }),
      expect.objectContaining({ locale: 'en', impressions: 0, position: 0, bestPage: null }),
    ])
    expect(s.index[0]).toMatchObject({ indexed: true, coverage: 'Submitted and indexed', lastCrawl: '2026-12-22T10:00:00Z', otherCanonical: null, search28: { impressions: 5 } })
    expect(s.index[1]).toMatchObject({ indexed: false, coverage: 'URL is unknown to Google' })
    expect(s.sitemaps).toEqual([{ path: 'https://x.test/sitemap.xml', lastDownloaded: '2026-12-23T01:00:00Z', submitted: 2074, errors: 0, warnings: 1 }])
  })

  it('reconstructs a past week without keywords, inspections or sitemaps', async () => {
    const client = fakeClient()
    const s = await buildSnapshot({ client, week: weekBefore(week, 3), origin: 'https://x.test', priority, backfill: true, now })
    expect(s).toMatchObject({ _id: '2026-W48', backfilled: true, keywords: [], index: [], sitemaps: [] })
    expect(client.inspected).toEqual([])
  })

  it('keeps an inspection error on its row instead of failing the snapshot', async () => {
    const client = fakeClient()
    client.inspect = async () => {
      throw new Error('quota')
    }
    const s = await buildSnapshot({ client, week, origin: 'https://x.test', priority, now })
    expect(s.index[0]).toMatchObject({ indexed: false, error: expect.stringContaining('quota') })
  })
})
