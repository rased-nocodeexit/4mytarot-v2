/**
 * What the admin page "SEO-Erfolgskontrolle" says about the stored snapshots: is it getting
 * better, which priority pages does Google have, what is left to do. Everything is based on
 * four weeks, because a single week of a young site is too small to read. Pure module.
 */
import type { SeoIndexRow, SeoKeywordRow, SeoQueryRow, SeoSnapshot, SeoTotals } from '@/db/schemas/seo'
import { LOCALES, type Locale } from '@/routes/locales'
import { PRIORITY_PAGES, type PriorityPage } from './config'

export type Trend = 'up' | 'down' | 'same' | 'none'

/** Places on one page of Google results. */
const PAGE_SIZE = 10
/** Smaller moves of the average place are noise on a young site. */
const MIN_PLACE_CHANGE = 3
const WEEKS = 4
/** Links are read by hand once a week; one day of slack. */
const BACKLINKS_DUE_DAYS = 8

const DAY_MS = 864e5
const dayNumber = (iso: string) => Date.parse(`${iso}T12:00:00Z`) / DAY_MS

/** Counts: a change only when it is larger than chance (two standard deviations of the difference). */
export function countTrend(now: number, before: number | null): Trend {
  if (before === null) return 'none'
  const change = now - before
  if (Math.abs(change) <= 2 * Math.sqrt(now + before)) return 'same'
  return change > 0 ? 'up' : 'down'
}

/** Average place: a smaller number is better, so "up" means nearer to place 1. 0 = not shown. */
export function placeTrend(now: number, before: number | null): Trend {
  if (!now || !before) return 'none'
  const gained = before - now
  if (Math.abs(gained) < MIN_PLACE_CHANGE) return 'same'
  return gained > 0 ? 'up' : 'down'
}

/** Page of the Google results a place is on (place 11 = page 2). */
export function resultsPage(place: number): number {
  return Math.max(1, Math.ceil(Math.round(place) / PAGE_SIZE))
}

/** The snapshot whose 28 days end right before those of `latest`. */
export function fourWeeksBefore(snapshots: SeoSnapshot[], latest: SeoSnapshot): SeoSnapshot | null {
  return snapshots.find((s) => dayNumber(latest.weekStart) - dayNumber(s.weekStart) === WEEKS * 7) ?? null
}

/** A week with at least this share of the four is named, because it decides the comparison. */
const DOMINANT_SHARE = 0.4

/** The one week that brought a large part of the four weeks ending with `end`, if there is one. */
export function dominantWeek(snapshots: SeoSnapshot[], end: SeoSnapshot): SeoSnapshot | null {
  const age = (s: SeoSnapshot) => dayNumber(end.weekStart) - dayNumber(s.weekStart)
  const weeks = snapshots.filter((s) => age(s) >= 0 && age(s) < WEEKS * 7)
  const best = [...weeks].sort((a, b) => b.week.impressions - a.week.impressions)[0]
  return best && end.last28.impressions > 0 && best.week.impressions / end.last28.impressions >= DOMINANT_SHARE ? best : null
}

/** Adds rows of several weeks; the place is weighted by how often we were shown. */
export function addTotals(rows: SeoTotals[]): SeoTotals {
  const clicks = rows.reduce((sum, r) => sum + r.clicks, 0)
  const impressions = rows.reduce((sum, r) => sum + r.impressions, 0)
  if (!impressions) return { clicks, impressions: 0, ctr: 0, position: 0 }
  return { clicks, impressions, ctr: clicks / impressions, position: rows.reduce((sum, r) => sum + r.position * r.impressions, 0) / impressions }
}

/** Search terms of the last four stored weeks as one list, most shown first. */
export function recentQueries(snapshots: SeoSnapshot[]): SeoQueryRow[] {
  const byQuery = new Map<string, SeoTotals[]>()
  for (const { query, ...totals } of snapshots.slice(-WEEKS).flatMap((s) => s.topQueries)) {
    byQuery.set(query, [...(byQuery.get(query) ?? []), totals])
  }
  return [...byQuery]
    .map(([query, rows]) => ({ query, ...addTotals(rows) }))
    .sort((a, b) => b.impressions - a.impressions || a.position - b.position)
}

/**
 * Share (0..1) of each language in what Google showed over the last four stored weeks, largest
 * first. Shares, not counts: Search Console counts every shown page per language but a search
 * only once in the totals, so the counts would not add up to the number at the top of the page.
 */
export function localeShares(snapshots: SeoSnapshot[]): { locale: Locale; share: number }[] {
  const recent = snapshots.slice(-WEEKS)
  const counts = LOCALES.map((locale) => ({ locale, count: recent.reduce((sum, s) => sum + s.byLocale[locale].impressions, 0) }))
  const total = counts.reduce((sum, c) => sum + c.count, 0)
  return counts.map(({ locale, count }) => ({ locale, share: total ? count / total : 0 })).sort((a, b) => b.share - a.share)
}

/** missing: Google does not have the page · listed: it does, not shown in the 28 days · shown: it has a place. */
export type VersionState = 'missing' | 'listed' | 'shown' | 'unknown'

export function versionState(row: SeoIndexRow): VersionState {
  if (row.error) return 'unknown'
  if (!row.indexed) return 'missing'
  return row.search28.impressions > 0 ? 'shown' : 'listed'
}

/** Search Console's (English) coverage text → key of our plain explanation, null = show it as it is. */
export function coverageKey(coverage: string | null): string | null {
  if (!coverage) return null
  if (/unknown to google/i.test(coverage)) return 'unknown'
  if (/^discovered/i.test(coverage)) return 'discovered'
  if (/^crawled/i.test(coverage)) return 'crawled'
  if (/duplicate|alternate page/i.test(coverage)) return 'duplicate'
  if (/indexed/i.test(coverage) && !/not indexed/i.test(coverage)) return 'indexed'
  return null
}

export interface PriorityVersion {
  row: SeoIndexRow
  state: VersionState
  keyword: SeoKeywordRow | null
  /** Place of the main keyword one stored week earlier, 0 = not shown. */
  keywordBefore: number
}

export interface PriorityGroup {
  page: PriorityPage['id']
  versions: PriorityVersion[]
  /** Versions Google has. */
  indexed: number
}

/** The priority pages with their language versions, in the order of config.ts and LOCALES. */
export function priorityGroups(latest: SeoSnapshot, previous: SeoSnapshot | null): PriorityGroup[] {
  const keywordOf = (s: SeoSnapshot | null, row: SeoIndexRow) => s?.keywords.find((k) => k.page === row.page && k.locale === row.locale) ?? null
  return PRIORITY_PAGES.map(({ id }) => {
    const versions = LOCALES.flatMap((locale) => latest.index.filter((r) => r.page === id && r.locale === locale)).map((row) => ({
      row,
      state: versionState(row),
      keyword: keywordOf(latest, row),
      keywordBefore: keywordOf(previous, row)?.position ?? 0,
    }))
    return { page: id, versions, indexed: versions.filter((v) => v.row.indexed).length }
  }).filter((g) => g.versions.length > 0)
}

/** Pages to submit by hand in Search Console, language by language (German first). */
export function missingUrls(latest: SeoSnapshot): string[] {
  return LOCALES.flatMap((locale) => latest.index.filter((r) => r.locale === locale && versionState(r) === 'missing').map((r) => r.url))
}

/** Whether the external links should be read again. `lastDay` and `today` are YYYY-MM-DD. */
export function backlinksDue(lastDay: string | null, today: string): boolean {
  return !lastDay || dayNumber(today) - dayNumber(lastDay) >= BACKLINKS_DUE_DAYS
}
