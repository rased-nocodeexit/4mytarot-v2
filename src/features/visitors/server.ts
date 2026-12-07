import 'server-only'
import { createHmac } from 'node:crypto'
import type { Db } from 'mongodb'
import { collection } from '@/db/collections'
import type { VisitCounter } from '@/db/schemas/visitors'
import { zurichDayKey } from '@/features/admin/email/dates'
import {
  EMPTY_TOTALS,
  MAX_VIEWS_PER_DAY,
  TOP_LIMIT,
  VISIT_GAP_MS,
  bucketKeyOf,
  granularityOf,
  periodRange,
  previousRange,
  tableBuckets,
  weekKeyOfDay,
  type DayRange,
  type Granularity,
  type VisitorPeriod,
  type VisitorReport,
  type VisitorTotals,
} from './logic'

/**
 * The visitor key: HMAC-SHA256 of the IP with the server secret, 128 bits as hex. Stable, so
 * a visitor is counted once per day, week, month, year and all time; not reversible without
 * the secret, and the IP itself is never written anywhere.
 */
export function visitorKey(ip: string, secret = process.env.RATE_LIMIT_SALT ?? '4mytarot'): string {
  return createHmac('sha256', secret).update(`visitor:${ip}`).digest('hex').slice(0, 32)
}

export interface PageView {
  key: string
  /** Normalised page path (normalizeVisitPath). */
  path: string
  /** Referring host when the view came from another site (referrerSource). */
  source: string | null
  /** ISO 3166 country code from nginx's GeoIP lookup, or null when unknown. */
  country?: string | null
  /** Primary browser language (Accept-Language), e.g. 'de'; null when absent. */
  language?: string | null
  /** Locale of the page (first path segment), e.g. 'de'. */
  siteLanguage?: string | null
  now?: Date
}

/**
 * Counts one page view. The upserts match on _id only, so MongoDB retries a concurrent
 * duplicate-key race itself (4.2+), and exactly one request sees the visitor's first view
 * of the day (`before === null`).
 */
export async function recordVisit(db: Db, view: PageView): Promise<void> {
  const now = view.now ?? new Date()
  const day = zurichDayKey(now)
  const visitStart = new Date(now.getTime() - VISIT_GAP_MS)

  const before = await collection(db, 'visitorDays').findOneAndUpdate(
    { _id: `${day}:${view.key}` },
    [
      {
        $set: {
          v: view.key,
          day,
          week: weekKeyOfDay(day),
          firstAt: { $ifNull: ['$firstAt', now] },
          lastAt: now,
          views: { $add: [{ $ifNull: ['$views', 0] }, 1] },
          visits: {
            $add: [{ $ifNull: ['$visits', 0] }, { $cond: [{ $lt: [{ $ifNull: ['$lastAt', new Date(0)] }, visitStart] }, 1, 0] }],
          },
        },
      },
    ],
    { upsert: true, returnDocument: 'before' },
  )
  if (before && before.views >= MAX_VIEWS_PER_DAY) return

  const firstViewToday = before === null
  const newVisit = firstViewToday || before.lastAt.getTime() < visitStart.getTime()
  let newVisitor = false
  if (firstViewToday) {
    const res = await collection(db, 'visitors').updateOne({ _id: view.key }, { $setOnInsert: { firstDay: day }, $max: { lastDay: day } }, { upsert: true })
    newVisitor = res.upsertedCount === 1
  }

  const counters = collection(db, 'visitCounters')
  const bump = (kind: VisitCounter['kind'], key: string, inc: Partial<Record<'views' | 'visits' | 'visitors' | 'newVisitors', number>>) =>
    counters.updateOne({ _id: `${day}:${kind}:${key}` }, { $setOnInsert: { day, kind, key }, $inc: inc }, { upsert: true })

  await Promise.all([
    bump('total', '', { views: 1, visits: newVisit ? 1 : 0, visitors: firstViewToday ? 1 : 0, newVisitors: newVisitor ? 1 : 0 }),
    bump('page', view.path, { views: 1 }),
    newVisit && view.source ? bump('source', view.source, { visits: 1 }) : null,
    newVisit ? bump('country', view.country || '??', { visits: 1 }) : null,
    newVisit ? bump('language', view.language || '??', { visits: 1 }) : null,
    newVisit && view.siteLanguage ? bump('siteLanguage', view.siteLanguage, { visits: 1 }) : null,
  ])
}

// ── Report ──

const dayMatch = (range: DayRange | null) => (range ? { day: { $gte: range.from, $lte: range.to } } : {})

/** Distinct visitors in a range (all time: every key ever seen). */
async function uniqueVisitors(db: Db, range: DayRange | null): Promise<number> {
  if (!range) return collection(db, 'visitors').countDocuments()
  const [row] = await collection(db, 'visitorDays')
    .aggregate<{ n: number }>([{ $match: dayMatch(range) }, { $group: { _id: '$v' } }, { $count: 'n' }])
    .toArray()
  return row?.n ?? 0
}

/** Distinct visitors per bucket of a range. */
async function uniqueVisitorsBy(db: Db, granularity: Granularity, range: DayRange): Promise<Map<string, number>> {
  const bucket = granularity === 'day' ? '$day' : granularity === 'week' ? '$week' : { $substrBytes: ['$day', 0, granularity === 'month' ? 7 : 4] }
  const rows = await collection(db, 'visitorDays')
    .aggregate<{ _id: string; n: number }>([
      { $match: dayMatch(range) },
      { $group: { _id: { b: bucket, v: '$v' } } },
      { $group: { _id: '$_id.b', n: { $sum: 1 } } },
    ])
    .toArray()
  return new Map(rows.map((r) => [r._id, r.n]))
}

/** The daily "total" counters of a range (one small document per day). */
function dailyTotals(db: Db, range: DayRange | null) {
  return collection(db, 'visitCounters')
    .find({ kind: 'total', ...dayMatch(range) }, { projection: { day: 1, views: 1, visits: 1, newVisitors: 1 } })
    .toArray()
}

function sumCounters(rows: VisitCounter[], visitors: number): VisitorTotals {
  const totals = { ...EMPTY_TOTALS, visitors }
  for (const r of rows) {
    totals.views += r.views ?? 0
    totals.visits += r.visits ?? 0
    totals.newVisitors += r.newVisitors ?? 0
  }
  return totals
}

async function totalsFor(db: Db, range: DayRange | null): Promise<VisitorTotals> {
  const [visitors, rows] = await Promise.all([uniqueVisitors(db, range), dailyTotals(db, range)])
  return sumCounters(rows, visitors)
}

async function topCounters(db: Db, kind: 'page' | 'source' | 'country' | 'language' | 'siteLanguage', field: 'views' | 'visits', range: DayRange | null) {
  return collection(db, 'visitCounters')
    .aggregate<{ _id: string; n: number }>([
      { $match: { kind, ...dayMatch(range) } },
      { $group: { _id: '$key', n: { $sum: `$${field}` } } },
      { $sort: { n: -1, _id: 1 } },
      { $limit: TOP_LIMIT },
    ])
    .toArray()
}

export async function loadVisitorReport(db: Db, period: VisitorPeriod, now = new Date()): Promise<VisitorReport> {
  const today = zurichDayKey(now)
  const range = periodRange(period, today)
  const previous = previousRange(period, today)
  const granularity = granularityOf(period)

  const first = await collection(db, 'visitors')
    .find({}, { projection: { firstDay: 1 } })
    .sort({ firstDay: 1 })
    .limit(1)
    .next()
  const firstDay = first?.firstDay ?? null
  const buckets = tableBuckets(granularity, today, firstDay)
  const tableRange: DayRange = { from: buckets[buckets.length - 1].from, to: today }

  const [current, previousTotals, uniqueByBucket, tableUnique, rowCounters, pages, sources, countries, languages, siteLanguages] = await Promise.all([
    totalsFor(db, range),
    previous ? totalsFor(db, previous) : null,
    uniqueVisitorsBy(db, granularity, tableRange),
    uniqueVisitors(db, tableRange),
    dailyTotals(db, tableRange),
    topCounters(db, 'page', 'views', range),
    topCounters(db, 'source', 'visits', range),
    topCounters(db, 'country', 'visits', range),
    topCounters(db, 'language', 'visits', range),
    topCounters(db, 'siteLanguage', 'visits', range),
  ])

  const countersByBucket = new Map<string, VisitCounter[]>()
  for (const row of rowCounters) {
    const key = bucketKeyOf(granularity, row.day)
    countersByBucket.set(key, [...(countersByBucket.get(key) ?? []), row])
  }

  return {
    period,
    today,
    range,
    current,
    previous: previousTotals,
    rows: buckets.map((b) => ({ ...b, totals: sumCounters(countersByBucket.get(b.key) ?? [], uniqueByBucket.get(b.key) ?? 0) })),
    rowsTotal: sumCounters(rowCounters, tableUnique),
    topPages: pages.map((p) => ({ path: p._id, views: p.n })),
    topSources: sources.map((s) => ({ source: s._id, visits: s.n })),
    topCountries: countries.map((s) => ({ key: s._id, visits: s.n })),
    topLanguages: languages.map((s) => ({ key: s._id, visits: s.n })),
    topSiteLanguages: siteLanguages.map((s) => ({ key: s._id, visits: s.n })),
    firstDay,
  }
}
