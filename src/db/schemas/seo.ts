/**
 * Weekly Search Console snapshots (admin "SEO-Erfolgskontrolle", src/features/seo-tracking).
 * Written only by the server (job seo-weekly-snapshot and the admin "update now" button), so
 * plain types instead of zod schemas.
 */
import type { Locale } from '@/routes/locales'

/** Clicks, impressions, CTR (0..1) and average position as Search Console reports them. */
export interface SeoTotals {
  clicks: number
  impressions: number
  ctr: number
  /** 0 when there were no impressions. */
  position: number
}

/** Distinct search queries whose average position was in the top 10 / 20 / 50 (and all with impressions). */
export interface SeoBuckets {
  top10: number
  top20: number
  top50: number
  all: number
}

export interface SeoQueryRow extends SeoTotals {
  query: string
}

/** One tracked main keyword of a priority page (src/features/seo-tracking/config.ts). */
export interface SeoKeywordRow extends SeoTotals {
  locale: Locale
  page: string
  keyword: string
  /** Our URL that ranked best for the keyword in the window (may differ from `page`). */
  bestPage: string | null
}

/** URL Inspection result of one priority page version. */
export interface SeoIndexRow {
  url: string
  locale: Locale
  page: string
  /** e.g. "Submitted and indexed", "Discovered - currently not indexed", "URL is unknown to Google". */
  coverage: string | null
  verdict: string | null
  indexed: boolean
  lastCrawl: string | null
  /** Google's canonical when it differs from our URL. */
  otherCanonical: string | null
  /** This URL in search over the 28 days (all queries). */
  search28: SeoTotals
  error?: string
}

export interface SeoSitemapRow {
  path: string
  lastDownloaded: string | null
  submitted: number
  errors: number
  warnings: number
}

/**
 * One week (Monday–Sunday, dates of Search Console = Pacific time). _id = ISO week "2026-W51".
 * `backfilled` snapshots were reconstructed from history on the first run: totals, languages,
 * buckets and queries only (Search Console keeps no history of index status or sitemaps).
 */
export interface SeoSnapshot {
  _id: string
  weekStart: string
  weekEnd: string
  backfilled: boolean
  week: SeoTotals
  /** The 28 days ending with weekEnd (steadier than one week on a young site). */
  last28: SeoTotals
  byLocale: Record<Locale, SeoTotals>
  buckets: SeoBuckets
  buckets28: SeoBuckets
  /** Pages with at least one impression in the 28 days. */
  pagesWithImpressions28: number
  topQueries: SeoQueryRow[]
  keywords: SeoKeywordRow[]
  index: SeoIndexRow[]
  sitemaps: SeoSitemapRow[]
  createdAt: Date
  updatedAt: Date
}

/** External links as read by hand from Search Console → Links (the API does not report them). */
export interface SeoBacklinkEntry {
  _id: import('mongodb').ObjectId
  /** "YYYY-MM-DD" the numbers were read. */
  day: string
  externalLinks: number
  linkingSites: number
  note: string
  createdAt: Date
}
