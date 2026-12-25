import 'server-only'
import type { Db } from 'mongodb'
import { getDb } from '@/db/client'
import type { SeoBacklinkEntry, SeoSnapshot } from '@/db/schemas/seo'
import { googleToken } from '@/features/jobs/search'
import { LOCALES } from '@/routes/locales'
import { hrefOrNull } from '@/routes/registry'
import { SITE_URL } from '@/seo/site'
import { BACKFILL_WEEKS, PRIORITY_PAGES } from './config'
import { buildSnapshot, isoWeekId, latestCompleteWeek, weekBefore, type GscClient, type GscQuery, type PriorityUrl } from './snapshot'

/**
 * Job `seo-weekly-snapshot` and the admin page "SEO-Erfolgskontrolle": one Search Console
 * snapshot per week in `seoSnapshots`, the first run also reconstructs the weeks before
 * (BACKFILL_WEEKS). Needs GSC_CREDENTIALS (service-account JSON key, a user of the property)
 * and GSC_SITE (sc-domain:4mytarot.com) in the server environment.
 */

const API = 'https://www.googleapis.com/webmasters/v3'

function siteId(): string {
  const site = process.env.GSC_SITE?.trim()
  if (!site) throw new Error('GSC_SITE is not set (e.g. sc-domain:4mytarot.com)')
  return site
}

/** Search Console client with the service account; retries rate limits and server errors. */
export async function searchConsoleClient(): Promise<GscClient> {
  const site = siteId()
  let token = await googleToken()
  let tokenAt = Date.now()
  const auth = async () => {
    if (Date.now() - tokenAt > 45 * 60_000) {
      token = await googleToken()
      tokenAt = Date.now()
    }
    return token.token
  }
  const call = async <T,>(url: string, body?: unknown): Promise<T> => {
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(url, {
        method: body ? 'POST' : 'GET',
        headers: { Authorization: `Bearer ${await auth()}`, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(45_000),
      })
      if ((res.status === 429 || res.status >= 500) && attempt < 4) {
        await new Promise((ok) => setTimeout(ok, 4_000 * (attempt + 1)))
        continue
      }
      const json = (await res.json().catch(() => ({}))) as T
      if (res.status === 403) throw new Error(`Search Console refused the request (403). Add ${token.email} as a user of ${site}.`)
      if (!res.ok) throw new Error(`Search Console ${res.status}: ${JSON.stringify(json).slice(0, 300)}`)
      return json
    }
  }
  const enc = encodeURIComponent(site)
  return {
    async query(q: GscQuery) {
      const body = {
        startDate: q.startDate,
        endDate: q.endDate,
        type: 'web',
        dataState: 'all',
        ...(q.dimensions ? { dimensions: q.dimensions } : {}),
        ...(q.filters?.length ? { dimensionFilterGroups: [{ filters: q.filters }] } : {}),
        rowLimit: q.rowLimit ?? 1000,
      }
      const json = await call<{ rows?: import('./snapshot').GscRow[] }>(`${API}/sites/${enc}/searchAnalytics/query`, body)
      return json.rows ?? []
    },
    async inspect(url: string) {
      const json = await call<{ inspectionResult?: { indexStatusResult?: Record<string, string> } }>('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: url, siteUrl: site })
      return json.inspectionResult?.indexStatusResult ?? {}
    },
    async sitemaps() {
      const json = await call<{ sitemap?: import('./snapshot').GscSitemap[] }>(`${API}/sites/${enc}/sitemaps`)
      return json.sitemap ?? []
    },
  }
}

/** The 36 priority URLs (6 pages × 6 languages) that exist. */
export function priorityUrls(): PriorityUrl[] {
  const out: PriorityUrl[] = []
  for (const page of PRIORITY_PAGES) {
    for (const locale of LOCALES) {
      const path = hrefOrNull(locale, page.route)
      if (path) out.push({ page: page.id, locale, url: `${SITE_URL}${path}`, keyword: page.keywords[locale] })
    }
  }
  return out
}

async function store(db: Db, snap: SeoSnapshot) {
  const { createdAt, ...rest } = snap
  await db.collection<SeoSnapshot>('seoSnapshots').updateOne({ _id: snap._id }, { $set: rest, $setOnInsert: { createdAt } }, { upsert: true })
}

export interface SeoSnapshotReport {
  week: string
  impressions: number
  clicks: number
  position: number
  indexed: number
  priorityUrls: number
  backfilled: string[]
}

/** The latest complete week (replaced when it exists), then every missing week of the backfill range. */
export async function runSeoSnapshot(opts: { now?: Date } = {}): Promise<SeoSnapshotReport> {
  const now = opts.now ?? new Date()
  const client = await searchConsoleClient()
  const db = await getDb()
  const week = latestCompleteWeek(now)
  const snap = await buildSnapshot({ client, week, origin: SITE_URL, priority: priorityUrls(), now })
  await store(db, snap)

  const have = new Set((await db.collection<SeoSnapshot>('seoSnapshots').find({}, { projection: { _id: 1 } }).toArray()).map((d) => d._id))
  const backfilled: string[] = []
  for (let n = 1; n <= BACKFILL_WEEKS; n++) {
    const w = weekBefore(week, n)
    if (have.has(isoWeekId(w.start))) continue
    await store(db, await buildSnapshot({ client, week: w, origin: SITE_URL, priority: [], backfill: true, now }))
    backfilled.push(isoWeekId(w.start))
  }
  return {
    week: snap._id,
    impressions: snap.week.impressions,
    clicks: snap.week.clicks,
    position: Math.round(snap.week.position * 10) / 10,
    indexed: snap.index.filter((r) => r.indexed).length,
    priorityUrls: snap.index.length,
    backfilled,
  }
}

export interface SeoTrackingData {
  /** Oldest first. */
  snapshots: SeoSnapshot[]
  /** Newest first. */
  backlinks: (Omit<SeoBacklinkEntry, '_id'> & { id: string })[]
  configured: boolean
  /** Search Console property, for links into it. */
  property: string | null
  /** YYYY-MM-DD in Switzerland. */
  today: string
}

export async function loadSeoTracking(db: Db): Promise<SeoTrackingData> {
  const [snapshots, backlinks] = await Promise.all([
    db.collection<SeoSnapshot>('seoSnapshots').find({}).sort({ weekStart: 1 }).toArray(),
    db.collection<SeoBacklinkEntry>('seoBacklinks').find({}).sort({ day: -1, createdAt: -1 }).limit(100).toArray(),
  ])
  return {
    snapshots,
    backlinks: backlinks.map(({ _id, ...rest }) => ({ id: String(_id), ...rest })),
    configured: !!process.env.GSC_CREDENTIALS && !!process.env.GSC_SITE,
    property: process.env.GSC_SITE?.trim() || null,
    today: new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(new Date()),
  }
}
