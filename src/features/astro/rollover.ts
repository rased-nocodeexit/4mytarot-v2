import 'server-only'
import http from 'node:http'
import { revalidateTag } from 'next/cache'
import { dayKey } from '@core/lib/astroDay'
import { LIFE_AREAS, WESTERN_SIGNS } from '@/routes/astro'
import { LOCALES } from '@/routes/locales'
import { href, type Route } from '@/routes/registry'
import { SITE_URL } from '@/seo/site'
import { addDays, mondayKeyOf } from './fresh/sky'
import { DAY_TAG, zurichNoon } from './shared'

/**
 * The Zurich day change of the dated pages, as two jobs run one after the other at midnight
 * (deploy/cron.d-4mytarot):
 *
 *   day-rollover        expires DAY_TAG, so the next request for a horoscope, calendar or
 *                       Chinese-year page is rendered for the new day instead of being
 *                       answered once more from yesterday's copy;
 *   day-rollover-check  opens every dated horoscope page (6 languages × 86 pages) on this
 *                       server and compares the date it shows with the date it must show.
 *
 * Two jobs, because a tag expired inside a request only takes effect when that request has
 * ended. Between them the cron line empties nginx's page cache, which would otherwise hand
 * out its last copy of yesterday's page once more.
 */

export function expireDay(now: Date = new Date()): { day: string; tag: string } {
  revalidateTag(DAY_TAG, { expire: 0 })
  return { day: dayKey(zurichNoon(now)), tag: DAY_TAG }
}

export interface DatedPage {
  path: string
  /** The date of the page's first <time> element (YYYY-MM-DD). */
  expect: string
}

/** Every horoscope page that names a day, with the day it must show when `today` is the Zurich day. */
export function datedPages(today: string): DatedPage[] {
  const tomorrow = addDays(today, 1)
  const monday = mondayKeyOf(today)
  const pages: DatedPage[] = []
  for (const locale of LOCALES) {
    const add = (route: Route, expect: string) => pages.push({ path: href(locale, route), expect })
    add({ key: 'horoscopesOverview' }, today)
    add({ key: 'tomorrowHoroscope' }, tomorrow)
    for (const sign of WESTERN_SIGNS) {
      add({ key: 'dailyHoroscopeSign', sign }, today)
      add({ key: 'tomorrowHoroscopeSign', sign }, tomorrow)
      add({ key: 'weeklyHoroscopeSign', sign }, monday)
      for (const area of LIFE_AREAS) add({ key: 'lifeAreaHoroscope', area, sign }, today)
    }
  }
  return pages
}

/** The date a page shows: its first <time dateTime="YYYY-MM-DD">, or null. */
export function shownDay(html: string): string | null {
  return /<time\b[^>]*\bdatetime="(\d{4}-\d{2}-\d{2})"/i.exec(html)?.[1] ?? null
}

export type PageFetch = (path: string) => Promise<{ status: number; html: string }>

/** The page as the app itself renders it (not through nginx), asked for the way nginx asks. */
const localFetch: PageFetch = (path) =>
  new Promise((resolve, reject) => {
    const host = new URL(SITE_URL).host
    const request = http.get(
      {
        host: '127.0.0.1',
        port: Number(process.env.PORT) || 3000,
        path,
        headers: { Host: host, 'X-Forwarded-Host': host, 'X-Forwarded-Proto': 'https', 'User-Agent': '4mytarot-day-rollover/1.0' },
        timeout: 30_000,
      },
      (response) => {
        const chunks: Buffer[] = []
        response.on('data', (chunk: Buffer) => chunks.push(chunk))
        response.on('end', () => resolve({ status: response.statusCode ?? 0, html: Buffer.concat(chunks).toString('utf8') }))
        response.on('error', reject)
      },
    )
    request.on('timeout', () => request.destroy(new Error('timeout')))
    request.on('error', reject)
  })

export interface DayCheckReport {
  day: string
  checked: number
  wrong: { path: string; expect: string; shown: string | null; status: number }[]
}

/**
 * Renders every dated page and compares its date. A page that is wrong is asked for a second
 * time before it counts (the first answer may still be the copy being replaced). Throws when
 * pages stay wrong, so the run is logged as failed with their paths.
 */
export async function checkDay(opts: { now?: Date; fetchPage?: PageFetch; concurrency?: number } = {}): Promise<DayCheckReport> {
  const fetchPage = opts.fetchPage ?? localFetch
  const day = dayKey(zurichNoon(opts.now ?? new Date()))
  const pages = datedPages(day)
  const look = async (page: DatedPage) => {
    try {
      const { status, html } = await fetchPage(page.path)
      return { ...page, shown: shownDay(html), status }
    } catch {
      return { ...page, shown: null, status: 0 }
    }
  }
  const inBatches = async (list: DatedPage[]) => {
    const out: Awaited<ReturnType<typeof look>>[] = []
    let next = 0
    await Promise.all(
      Array.from({ length: opts.concurrency ?? 6 }, async () => {
        while (next < list.length) out.push(await look(list[next++]))
      }),
    )
    return out
  }
  const isWrong = (r: { status: number; shown: string | null; expect: string }) => r.status !== 200 || r.shown !== r.expect
  const first = (await inBatches(pages)).filter(isWrong)
  const wrong = first.length ? (await inBatches(first.map(({ path, expect }) => ({ path, expect })))).filter(isWrong) : []
  const report: DayCheckReport = { day, checked: pages.length, wrong: wrong.map(({ path, expect, shown, status }) => ({ path, expect, shown, status })) }
  if (wrong.length) {
    const sample = wrong.slice(0, 8).map((w) => `${w.path} shows ${w.shown ?? `HTTP ${w.status}`}, expected ${w.expect}`)
    throw new Error(`day-rollover-check: ${wrong.length} of ${pages.length} pages show the wrong day (${day}): ${sample.join('; ')}`)
  }
  return report
}
