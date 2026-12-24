/**
 * Builds one weekly SEO snapshot from Search Console (Search Analytics, URL Inspection,
 * Sitemaps). No 'server-only' and no I/O of its own: the Search Console client is injected,
 * so the tests run it against a fake.
 *
 * Numbers follow the Search Console UI defaults the client compares with: domain property,
 * search type Web, no filters, fresh data included (dataState 'all'). Property totals come
 * from a query without dimensions; a per-page sum would count a search once per page shown.
 */
import type { SeoBuckets, SeoIndexRow, SeoKeywordRow, SeoQueryRow, SeoSitemapRow, SeoSnapshot, SeoTotals } from '@/db/schemas/seo'
import { LOCALES, type Locale } from '@/routes/locales'
import { TOP_QUERIES, type PriorityPage } from './config'

export interface GscRow {
  keys?: string[]
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export interface GscFilter {
  dimension: 'query' | 'page' | 'country' | 'device'
  operator: 'equals' | 'contains'
  expression: string
}

export interface GscQuery {
  startDate: string
  endDate: string
  dimensions?: ('query' | 'page' | 'date')[]
  filters?: GscFilter[]
  rowLimit?: number
}

export interface GscInspection {
  coverageState?: string
  verdict?: string
  lastCrawlTime?: string
  googleCanonical?: string
}

export interface GscSitemap {
  path: string
  lastDownloaded?: string
  errors?: string | number
  warnings?: string | number
  contents?: { submitted?: string | number }[]
}

export interface GscClient {
  query(q: GscQuery): Promise<GscRow[]>
  inspect(url: string): Promise<GscInspection>
  sitemaps(): Promise<GscSitemap[]>
}

/** A priority page version: the public URL of one route in one language. */
export interface PriorityUrl {
  page: PriorityPage['id']
  locale: Locale
  url: string
  keyword: string
}

const EMPTY: SeoTotals = { clicks: 0, impressions: 0, ctr: 0, position: 0 }

// ── Dates ────────────────────────────────────────────────────────────────────

const day = (d: Date) => d.toISOString().slice(0, 10)
const addDays = (iso: string, n: number) => day(new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5))

/** Today in Pacific time (Search Console's day boundary). */
export function pacificToday(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(now)
}

/**
 * The latest Monday–Sunday week whose data Search Console has (about three days of delay):
 * the week ending on the last Sunday at least three days before today. Run on a Wednesday,
 * that is the week just ended.
 */
export function latestCompleteWeek(now: Date): { start: string; end: string } {
  const cutoff = addDays(pacificToday(now), -3)
  const dow = new Date(`${cutoff}T12:00:00Z`).getUTCDay()
  const end = addDays(cutoff, -dow)
  return { start: addDays(end, -6), end }
}

export function weekBefore(week: { start: string; end: string }, n = 1): { start: string; end: string } {
  return { start: addDays(week.start, -7 * n), end: addDays(week.end, -7 * n) }
}

/** ISO week id of a Monday, e.g. "2026-W51". */
export function isoWeekId(monday: string): string {
  const d = new Date(`${monday}T12:00:00Z`)
  const thursday = new Date(d.getTime() + 3 * 864e5)
  const year = thursday.getUTCFullYear()
  const jan4 = new Date(Date.UTC(year, 0, 4, 12))
  const week1Monday = new Date(jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * 864e5)
  const week = Math.round((d.getTime() - week1Monday.getTime()) / (7 * 864e5)) + 1
  return `${year}-W${String(week).padStart(2, '0')}`
}

// ── Aggregation ──────────────────────────────────────────────────────────────

const totalsOf = (row: GscRow | undefined): SeoTotals =>
  row ? { clicks: row.clicks, impressions: row.impressions, ctr: row.ctr, position: row.impressions ? row.position : 0 } : { ...EMPTY }

/** Impression-weighted sum of rows (the rows of one dimension). */
export function sumRows(rows: GscRow[]): SeoTotals {
  const clicks = rows.reduce((a, r) => a + r.clicks, 0)
  const impressions = rows.reduce((a, r) => a + r.impressions, 0)
  if (!impressions) return { clicks, impressions: 0, ctr: 0, position: 0 }
  const position = rows.reduce((a, r) => a + r.position * r.impressions, 0) / impressions
  return { clicks, impressions, ctr: clicks / impressions, position }
}

export function bucketsOf(queryRows: GscRow[]): SeoBuckets {
  return {
    top10: queryRows.filter((r) => r.position <= 10).length,
    top20: queryRows.filter((r) => r.position <= 20).length,
    top50: queryRows.filter((r) => r.position <= 50).length,
    all: queryRows.length,
  }
}

/** Runs fn over items, `limit` at a time, keeping the order. */
async function pool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++
        out[i] = await fn(items[i])
      }
    }),
  )
  return out
}

// ── Snapshot ─────────────────────────────────────────────────────────────────

export interface SnapshotOptions {
  client: GscClient
  week: { start: string; end: string }
  /** Origin of the site, e.g. https://4mytarot.com (language filter: "<origin>/de/"). */
  origin: string
  /** Priority URLs; empty for a backfilled week. */
  priority: PriorityUrl[]
  /** Reconstructing history: no keywords, index status or sitemaps (Search Console keeps none). */
  backfill?: boolean
  now: Date
  concurrency?: number
}

export async function buildSnapshot(opts: SnapshotOptions): Promise<SeoSnapshot> {
  const { client, week, origin } = opts
  const c = opts.concurrency ?? 4
  const w28 = { startDate: addDays(week.end, -27), endDate: week.end }
  const w7 = { startDate: week.start, endDate: week.end }

  const [weekRows, rows28, queries7, queries28, pages28] = await Promise.all([
    client.query({ ...w7 }),
    client.query({ ...w28 }),
    client.query({ ...w7, dimensions: ['query'], rowLimit: 25000 }),
    client.query({ ...w28, dimensions: ['query'], rowLimit: 25000 }),
    client.query({ ...w28, dimensions: ['page'], rowLimit: 25000 }),
  ])

  const localeTotals = await pool([...LOCALES], c, async (locale) => totalsOf((await client.query({ ...w7, filters: [{ dimension: 'page', operator: 'contains', expression: `${origin}/${locale}/` }] }))[0]))
  const byLocale = Object.fromEntries(LOCALES.map((l, i) => [l, localeTotals[i]])) as Record<Locale, SeoTotals>

  const topQueries: SeoQueryRow[] = [...queries7]
    .sort((a, b) => b.impressions - a.impressions || a.position - b.position)
    .slice(0, TOP_QUERIES)
    .map((r) => ({ query: r.keys?.[0] ?? '', ...totalsOf(r) }))

  let keywords: SeoKeywordRow[] = []
  let index: SeoIndexRow[] = []
  let sitemaps: SeoSitemapRow[] = []
  if (!opts.backfill) {
    keywords = await pool(opts.priority, c, async (p): Promise<SeoKeywordRow> => {
      const rows = await client.query({ ...w28, dimensions: ['page'], filters: [{ dimension: 'query', operator: 'equals', expression: p.keyword }] })
      const best = [...rows].sort((a, b) => a.position - b.position)[0]
      return { locale: p.locale, page: p.page, keyword: p.keyword, bestPage: best?.keys?.[0] ?? null, ...sumRows(rows) }
    })
    index = await pool(opts.priority, c, async (p): Promise<SeoIndexRow> => {
      const search28 = totalsOf((await client.query({ ...w28, filters: [{ dimension: 'page', operator: 'equals', expression: p.url }] }))[0])
      try {
        const r = await client.inspect(p.url)
        const coverage = r.coverageState ?? null
        return {
          url: p.url,
          locale: p.locale,
          page: p.page,
          coverage,
          verdict: r.verdict ?? null,
          indexed: r.verdict === 'PASS',
          lastCrawl: r.lastCrawlTime ?? null,
          otherCanonical: r.googleCanonical && r.googleCanonical !== p.url ? r.googleCanonical : null,
          search28,
        }
      } catch (error) {
        return { url: p.url, locale: p.locale, page: p.page, coverage: null, verdict: null, indexed: false, lastCrawl: null, otherCanonical: null, search28, error: String(error).slice(0, 200) }
      }
    })
    sitemaps = (await client.sitemaps()).map((s) => ({
      path: s.path,
      lastDownloaded: s.lastDownloaded ?? null,
      submitted: (s.contents ?? []).reduce((a, x) => a + Number(x.submitted ?? 0), 0),
      errors: Number(s.errors ?? 0),
      warnings: Number(s.warnings ?? 0),
    }))
  }

  return {
    _id: isoWeekId(week.start),
    weekStart: week.start,
    weekEnd: week.end,
    backfilled: !!opts.backfill,
    week: totalsOf(weekRows[0]),
    last28: totalsOf(rows28[0]),
    byLocale,
    buckets: bucketsOf(queries7),
    buckets28: bucketsOf(queries28),
    pagesWithImpressions28: pages28.filter((r) => r.impressions > 0).length,
    topQueries,
    keywords,
    index,
    sitemaps,
    createdAt: opts.now,
    updatedAt: opts.now,
  }
}
