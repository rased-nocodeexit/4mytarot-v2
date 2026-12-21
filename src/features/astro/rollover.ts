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
 * The dated pages after an event that changes them: the Zurich day change, or new generated
 * texts. Two jobs, run one after the other by cron (deploy/cron.d-4mytarot):
 *
 *   day-rollover       marks DAY_TAG stale at midnight, so every horoscope, calendar and
 *                      Chinese-year page is rebuilt for the new day;
 *   check-dated-pages  opens every dated horoscope page (6 languages × 86 pages) on this
 *                      server twice (the first request has the stale page rebuilt, the second
 *                      reads the result) and compares the date shown with the date it must
 *                      show. It also runs after the nightly text job.
 *
 * Two jobs, because a tag marked inside a request only takes effect when that request has
 * ended. After them the cron line empties nginx's page cache, so no copy from before is left.
 *
 * Why "stale" ('max') and never "expired at once" ({ expire: 0 }): for a prerendered page with
 * a dynamic segment (/heute/stier/), Next answers the first request after an at-once expiry with
 * the HTML file of the last build plus a streamed re-render (header x-nextjs-postponed). That
 * HTML carries the day of the last deploy. The nightly text job used { expire: 0 } until
 * 21 Dec 2026; on that morning "Stier heute" showed 20 December (the deploy day) to the first
 * visitor, nginx kept that copy and gave it to the second. A stale page is instead answered
 * from the cache once more while it is rebuilt, and this file's check is that one request.
 */

export function markDayStale(now: Date = new Date()): { day: string; tag: string } {
  revalidateTag(DAY_TAG, 'max')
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

/** The sitemap that lists the dated pages (lastmod of the day, tomorrow pages by language): rebuilt along with them. */
export const DATED_SITEMAP = '/sitemap-astro.xml'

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

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Opens every dated page twice and compares the date of the second answer: the first request
 * makes the app rebuild a stale page (about 20 s for all, see spacingMs), the second reads what
 * it built. Pages that are still
 * wrong are asked again (up to `retries` rounds, `pauseMs` apart, a rebuild may still be
 * running). The astro sitemap is asked for twice as well. Throws when pages stay wrong, so the
 * run is logged as failed with their paths.
 */
export async function checkDatedPages(
  opts: { now?: Date; fetchPage?: PageFetch; concurrency?: number; retries?: number; pauseMs?: number; spacingMs?: number } = {},
): Promise<DayCheckReport> {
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
  const inBatches = async (list: DatedPage[], spacingMs = 0) => {
    const out: Awaited<ReturnType<typeof look>>[] = []
    let next = 0
    await Promise.all(
      Array.from({ length: opts.concurrency ?? 6 }, async () => {
        while (next < list.length) {
          out.push(await look(list[next++]))
          if (spacingMs > 0) await pause(spacingMs)
        }
      }),
    )
    return out
  }
  const isWrong = (r: { status: number; shown: string | null; expect: string }) => r.status !== 200 || r.shown !== r.expect
  const again = (list: { path: string; expect: string }[]) => inBatches(list.map(({ path, expect }) => ({ path, expect })))
  // Spaced out: a stale page is answered at once and rebuilt behind the answer, so without a
  // pause all rebuilds would start within a second on the one Node process.
  await inBatches(pages, opts.spacingMs ?? 250)
  // The sitemap is stale with the pages; ask for it here and once more at the end, so the next
  // reader (Google) gets the rebuilt one. Its content is not compared.
  await fetchPage(DATED_SITEMAP).catch(() => undefined)
  let wrong = (await inBatches(pages)).filter(isWrong)
  for (let round = 0; wrong.length > 0 && round < (opts.retries ?? 4); round++) {
    await pause(opts.pauseMs ?? 1500)
    wrong = (await again(wrong)).filter(isWrong)
  }
  await fetchPage(DATED_SITEMAP).catch(() => undefined)
  const report: DayCheckReport = { day, checked: pages.length, wrong: wrong.map(({ path, expect, shown, status }) => ({ path, expect, shown, status })) }
  if (wrong.length) {
    const sample = wrong.slice(0, 8).map((w) => `${w.path} shows ${w.shown ?? `HTTP ${w.status}`}, expected ${w.expect}`)
    throw new Error(`check-dated-pages: ${wrong.length} of ${pages.length} pages show the wrong day (${day}): ${sample.join('; ')}`)
  }
  return report
}
