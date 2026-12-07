/**
 * Visitor statistics of the admin "Besucher" page (new in v2). Counted without cookies and
 * without storing an IP: the server keys a visitor by an HMAC of the IP (see server.ts).
 *
 *   view     every page opened (also client-side navigations)
 *   visit    a run of views with gaps under 30 minutes
 *   visitor  one key (IP) — unique per day, week, month, year and all time
 *
 * Days are Europe/Zurich calendar days ("YYYY-MM-DD"), weeks ISO weeks ("2026-W49"), like
 * the rest of the admin. Pure and browser-safe: the admin view imports from here.
 */
import { isoWeekKey, mondayOfIsoWeek } from '@/features/personal/period'
import { LOCALES } from '@/routes/locales'

export const VISITOR_PERIODS = ['day', 'week', 'month', 'year', 'all'] as const
export type VisitorPeriod = (typeof VISITOR_PERIODS)[number]
export const DEFAULT_VISITOR_PERIOD: VisitorPeriod = 'day'

/** A new visit starts after this much inactivity (the common analytics convention). */
export const VISIT_GAP_MS = 30 * 60 * 1000
/** Views per visitor and day beyond this are not counted (reload loops, scripted traffic). */
export const MAX_VIEWS_PER_DAY = 500
/** Table rows per granularity; years show every year since the first visit. */
export const TABLE_DAYS = 30
export const TABLE_WEEKS = 12
export const TABLE_MONTHS = 12
export const TOP_LIMIT = 10

const MAX_PATH_LENGTH = 300
const PATH_RE = /^\/[A-Za-z0-9\-._~%/]*$/
/** Crawlers, link previews, monitors, headless browsers and HTTP libraries. */
const BOT_RE =
  /bot|crawl|spider|slurp|archiver|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|gtmetrix|phantom|puppeteer|playwright|selenium|curl|wget|python|httpclient|okhttp|java\/|go-http|node-fetch|undici|axios|monitor|uptime|pingdom/i

export function parseVisitorPeriod(params: Record<string, string | string[] | undefined>): VisitorPeriod {
  const raw = params.period
  const value = (Array.isArray(raw) ? raw[0] : raw) ?? ''
  return (VISITOR_PERIODS as readonly string[]).includes(value) ? (value as VisitorPeriod) : DEFAULT_VISITOR_PERIOD
}

export const visitorPeriodSearch = (period: VisitorPeriod) => (period === DEFAULT_VISITOR_PERIOD ? '' : `?period=${period}`)

// ── Day arithmetic on "YYYY-MM-DD" keys (calendar only, no time zone involved) ──

const pad = (n: number) => String(n).padStart(2, '0')
const toKey = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
const fromKey = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export function shiftDay(day: string, days: number): string {
  const d = fromKey(day)
  d.setUTCDate(d.getUTCDate() + days)
  return toKey(d)
}

/** ISO week key of a calendar day (noon UTC is the same calendar day in Zurich). */
export const weekKeyOfDay = (day: string) => isoWeekKey(new Date(`${day}T12:00:00Z`))

function lastDayOfMonth(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return toKey(new Date(Date.UTC(y, m, 0)))
}

function shiftMonth(month: string, months: number): string {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 + months, 1))
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`
}

// ── Periods ──

/** Inclusive day range. */
export interface DayRange {
  from: string
  to: string
}

/** The running period up to today; null = all time. */
export function periodRange(period: VisitorPeriod, today: string): DayRange | null {
  switch (period) {
    case 'day':
      return { from: today, to: today }
    case 'week':
      return { from: mondayOfIsoWeek(weekKeyOfDay(today)) as string, to: today }
    case 'month':
      return { from: `${today.slice(0, 7)}-01`, to: today }
    case 'year':
      return { from: `${today.slice(0, 4)}-01-01`, to: today }
    case 'all':
      return null
  }
}

/** The whole period before the running one (yesterday, last week, …); null for all time. */
export function previousRange(period: VisitorPeriod, today: string): DayRange | null {
  switch (period) {
    case 'day': {
      const day = shiftDay(today, -1)
      return { from: day, to: day }
    }
    case 'week': {
      const monday = mondayOfIsoWeek(weekKeyOfDay(today)) as string
      return { from: shiftDay(monday, -7), to: shiftDay(monday, -1) }
    }
    case 'month': {
      const month = shiftMonth(today.slice(0, 7), -1)
      return { from: `${month}-01`, to: lastDayOfMonth(month) }
    }
    case 'year': {
      const year = Number(today.slice(0, 4)) - 1
      return { from: `${year}-01-01`, to: `${year}-12-31` }
    }
    case 'all':
      return null
  }
}

/** Row size of the table and chart: the period's own unit; "all time" is listed per year. */
export type Granularity = 'day' | 'week' | 'month' | 'year'
export const granularityOf = (period: VisitorPeriod): Granularity => (period === 'all' ? 'year' : period)

/** The bucket a day falls into. Weeks are ISO weeks; their key equals visitorDays.week. */
export function bucketKeyOf(granularity: Granularity, day: string): string {
  switch (granularity) {
    case 'day':
      return day
    case 'week':
      return weekKeyOfDay(day)
    case 'month':
      return day.slice(0, 7)
    case 'year':
      return day.slice(0, 4)
  }
}

export interface Bucket extends DayRange {
  key: string
}

/**
 * Table rows, newest first: the last 30 days / 12 weeks / 12 months, or every year since the
 * first visit. Rows that end before the first recorded day are left out (no empty history).
 * The current bucket ends today.
 */
export function tableBuckets(granularity: Granularity, today: string, firstDay: string | null): Bucket[] {
  const start = firstDay && firstDay <= today ? firstDay : today
  const out: Bucket[] = []
  const push = (key: string, from: string, to: string) => {
    if (to >= start) out.push({ key, from, to: to > today ? today : to })
  }
  if (granularity === 'day') {
    for (let i = 0; i < TABLE_DAYS; i++) {
      const day = shiftDay(today, -i)
      push(day, day, day)
    }
  } else if (granularity === 'week') {
    const monday = mondayOfIsoWeek(weekKeyOfDay(today)) as string
    for (let i = 0; i < TABLE_WEEKS; i++) {
      const from = shiftDay(monday, -7 * i)
      push(weekKeyOfDay(from), from, shiftDay(from, 6))
    }
  } else if (granularity === 'month') {
    for (let i = 0; i < TABLE_MONTHS; i++) {
      const month = shiftMonth(today.slice(0, 7), -i)
      push(month, `${month}-01`, lastDayOfMonth(month))
    }
  } else {
    for (let year = Number(today.slice(0, 4)); year >= Number(start.slice(0, 4)); year--) push(String(year), `${year}-01-01`, `${year}-12-31`)
  }
  return out
}

/** Row label in the admin language, e.g. "Di., 1. Dez.", "KW 49 · 30.11.–6.12.", "Dezember 2026". */
export function bucketLabel(granularity: Granularity, bucket: Bucket, locale: string, weekLabel: (week: number, from: string, to: string) => string): string {
  const utc = (day: string) => fromKey(day)
  const fmt = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(utc(day))
  switch (granularity) {
    case 'day':
      return fmt(bucket.key, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    case 'week': {
      const monday = bucket.from
      const sunday = shiftDay(monday, 6)
      return weekLabel(
        Number(bucket.key.slice(6)),
        fmt(monday, { day: 'numeric', month: 'numeric' }),
        fmt(sunday, { day: 'numeric', month: 'numeric', year: 'numeric' }),
      )
    }
    case 'month':
      return fmt(`${bucket.key}-01`, { month: 'long', year: 'numeric' })
    case 'year':
      return bucket.key
  }
}

// ── Incoming views ──

/**
 * The page path a view reports, or null: an absolute path under one of the site languages,
 * without query or fragment, with a trailing slash like every URL of the site.
 */
export function normalizeVisitPath(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  let path = raw.split(/[?#]/, 1)[0]
  if (!path.startsWith('/') || path.length > MAX_PATH_LENGTH || path.includes('//') || !PATH_RE.test(path)) return null
  if (!path.endsWith('/')) path += '/'
  const locale = path.split('/')[1]
  return (LOCALES as readonly string[]).includes(locale) ? path : null
}

/** Where a visit came from: the referring host without "www.", or null (direct / same site). */
export function referrerSource(referrer: unknown, ownHost: string): string | null {
  if (typeof referrer !== 'string' || referrer === '') return null
  let host: string
  try {
    const url = new URL(referrer)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    host = url.hostname.toLowerCase()
  } catch {
    return null
  }
  const bare = (h: string) => h.replace(/^www\./, '')
  const own = bare(ownHost.split(':')[0].toLowerCase())
  return bare(host) === own ? null : bare(host).slice(0, 100)
}

export const isBotUserAgent = (ua: string | null | undefined) => !ua || BOT_RE.test(ua)

// ── Report shape (server → admin view) ──

export interface VisitorTotals {
  /** Unique visitors (distinct keys) in the range. */
  visitors: number
  /** Visitors whose very first view falls in the range. */
  newVisitors: number
  visits: number
  views: number
}

export const EMPTY_TOTALS: VisitorTotals = { visitors: 0, newVisitors: 0, visits: 0, views: 0 }

export interface VisitorRow extends Bucket {
  totals: VisitorTotals
}

export interface VisitorReport {
  period: VisitorPeriod
  today: string
  /** Running period; null = all time. */
  range: DayRange | null
  current: VisitorTotals
  /** The whole previous period; null for all time. */
  previous: VisitorTotals | null
  rows: VisitorRow[]
  /** All table rows together; visitors distinct over the whole table range. */
  rowsTotal: VisitorTotals
  topPages: { path: string; views: number }[]
  topSources: { source: string; visits: number }[]
  /** Visits by country (ISO code, '??' = unknown), browser language and page language; counted since 8 Dec 2026. */
  topCountries: { key: string; visits: number }[]
  topLanguages: { key: string; visits: number }[]
  topSiteLanguages: { key: string; visits: number }[]
  /** First day with a recorded view; null before the first one. */
  firstDay: string | null
}

/** Primary language of an Accept-Language header ("de-CH,de;q=0.9,en;q=0.8" → "de"); null if none. */
export function browserLanguage(header: string | null | undefined): string | null {
  const first = header?.split(',')[0]?.split(';')[0]?.trim().toLowerCase() ?? ''
  const primary = first.split('-')[0]
  return /^[a-z]{2,3}$/.test(primary) ? primary : null
}
