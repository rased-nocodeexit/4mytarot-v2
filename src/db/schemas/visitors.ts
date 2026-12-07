/**
 * Visitor statistics (admin "Besucher" page, src/features/visitors). No IP and no cookie is
 * stored: `v` is an HMAC-SHA256 of the IP with a server secret (32 hex chars), the same
 * visitor always gets the same key, and the key cannot be turned back into the IP.
 * Written only by the server (POST /api/visit/), so plain types instead of zod schemas.
 */

/** One visitor on one Zurich day. _id = `${day}:${v}`. Source of the unique counts. */
export interface VisitorDay {
  _id: string
  v: string
  /** "YYYY-MM-DD", Europe/Zurich. */
  day: string
  /** ISO week of `day`, "2026-W49". */
  week: string
  views: number
  visits: number
  firstAt: Date
  lastAt: Date
}

/** Every visitor key ever seen, with its first and last day (all-time and new visitors). */
export interface Visitor {
  _id: string
  firstDay: string
  lastDay: string
}

export const VISIT_COUNTER_KINDS = ['total', 'page', 'source', 'country', 'language', 'siteLanguage'] as const
export type VisitCounterKind = (typeof VISIT_COUNTER_KINDS)[number]

/**
 * Daily counters, _id = `${day}:${kind}:${key}`:
 *   total   key ''          views, visits, visitors (unique that day), newVisitors
 *   page    key = path      views
 *   source  key = host      visits that started from that referrer
 *   country       key = ISO code (nginx GeoIP, DB-IP Lite) or '??'   visits
 *   language      key = browser language (Accept-Language, e.g. 'de')  visits
 *   siteLanguage  key = locale of the page the visit started on        visits
 * Fields a kind does not count stay absent ($inc creates them).
 */
export interface VisitCounter {
  _id: string
  day: string
  kind: VisitCounterKind
  key: string
  views?: number
  visits?: number
  visitors?: number
  newVisitors?: number
}
