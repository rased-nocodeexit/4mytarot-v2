/**
 * XML sitemap policy and serialisation (pure: no DB, no clock, no Next APIs), so the
 * filtering rules are unit-tested.
 *
 * Parts keep the v1 file names Google already knows:
 *   /sitemap.xml               index of the four parts below
 *   /sitemap-main.xml          static pages, tarot-group hubs, guide articles
 *   /sitemap-lexikon.xml       lexicon entries
 *   /sitemap-astro.xml         sign profiles, daily/weekly/life-area horoscopes, Chinese signs
 *   /sitemap-seo-articles.xml  card × life-area articles
 *   /image-sitemap.xml         card image per lexicon entry
 *
 * Only indexable 200 URLs: private routes (account, checkout, partner portal) are left out,
 * DB documents only when `isPublished && indexable`. hreflang alternates list the
 * indexable translations + x-default (German, as in pageMetadata()), and only when a page
 * has more than one. lastmod is honest: the document's updatedAt, the CMS page's updatedAt,
 * today for the daily horoscope, the Monday of the week for weekly texts, and nothing at
 * all where the content date is unknown.
 */
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/routes/locales'
import { alternates as routeAlternates, hrefOrNull, type Route } from '@/routes/registry'

export const SITEMAP_PARTS = ['main', 'lexikon', 'astro', 'seo-articles'] as const
export type SitemapPart = (typeof SITEMAP_PARTS)[number]
export const sitemapFile = (part: SitemapPart) => `sitemap-${part}.xml`

export interface SitemapEntry {
  loc: string
  /** YYYY-MM-DD or ISO date-time; omitted when unknown. */
  lastmod?: string
  /** hreflang → absolute URL, x-default included. */
  alternates?: Record<string, string>
  images?: string[]
}

/** Routes behind a login or bound to a session (noindex in v1 and v2). */
export const PRIVATE_ROUTE_KEYS: ReadonlySet<Route['key']> = new Set<Route['key']>([
  'login',
  'profile',
  'dashboard',
  'myReadings',
  'checkoutSuccess',
  'resetPassword',
  'astroProfile',
  'partnerArea',
])

/** Static routes that are public but carry noindex (none today; add here when a page does). */
export const NOINDEX_ROUTE_KEYS: ReadonlySet<Route['key']> = new Set<Route['key']>([])

/** Route keys that belong to the astro part; every other public static route is "main". */
const ASTRO_KEYS: ReadonlySet<Route['key']> = new Set<Route['key']>([
  'westernSign',
  'dailyHoroscopeSign',
  'weeklyHoroscopeSign',
  'lifeAreaHoroscope',
  'chineseSign',
  // New in v2: the computed calendars and the ascendant calculator.
  'moonCalendar',
  'moonCalendarMonth',
  'moonCalendarYear',
  'fullMoon',
  'retrogradePlanets',
  'retrogradesYear',
  'ascendantCalculator',
  // Yearly horoscopes (all six languages, see src/routes/yearly.ts).
  'yearlyHoroscope',
  'yearlyHoroscopeSign',
  // Monthly horoscope (all six languages, year-free URLs, see src/routes/monthly.ts).
  'monthlyHoroscope',
  'monthlyHoroscopeSign',
  // Tomorrow's generated horoscope (src/features/astro/fresh): listed per language only while its text exists.
  'tomorrowHoroscope',
  'tomorrowHoroscopeSign',
])

/** Route keys whose sitemap entries depend on generated texts per language (see tomorrowEntries). */
export const TOMORROW_ROUTE_KEYS: ReadonlySet<Route['key']> = new Set<Route['key']>(['tomorrowHoroscope', 'tomorrowHoroscopeSign'])

export function isSitemapRoute(route: Route): boolean {
  return !PRIVATE_ROUTE_KEYS.has(route.key) && !NOINDEX_ROUTE_KEYS.has(route.key)
}

/**
 * One indexing rule for the calendar pages bound to a year (SEO audits 2026-12-12 and 2026-12-14):
 *   - month pages (/de/mondkalender/maerz-2031/) are indexable and in the sitemap only from last
 *     year to three years ahead (December 2026: 2025–2029);
 *   - year overviews (moon calendar /de/mondkalender/2031/, retrograde planets
 *     /de/ruecklaeufige-planeten/2031/) from last year to two years ahead (2025–2028). Retrograde
 *     year pages are ~74 % alike and the far moon years have no search demand yet, so the others
 *     would only dilute the crawl.
 * Pages outside the window still answer, stay linked (year lists, prev/next) and carry
 * `noindex, follow`. The window moves with the (Zurich) year; the pages read the same rules for
 * their robots tag.
 */
export const CALENDAR_SITEMAP_WINDOW = { before: 1, after: 3 } as const
export const CALENDAR_YEAR_WINDOW = { before: 1, after: 2 } as const

export function isCalendarMonthIndexable(year: number, currentYear: number): boolean {
  return year >= currentYear - CALENDAR_SITEMAP_WINDOW.before && year <= currentYear + CALENDAR_SITEMAP_WINDOW.after
}

export function isCalendarYearIndexable(year: number, currentYear: number): boolean {
  return year >= currentYear - CALENDAR_YEAR_WINDOW.before && year <= currentYear + CALENDAR_YEAR_WINDOW.after
}

/** Whether a route is indexable as far as the calendar windows go (every non-calendar route is). */
export function inCalendarSitemapWindow(route: Route, currentYear: number): boolean {
  if (route.key === 'moonCalendarMonth') return isCalendarMonthIndexable(route.year, currentYear)
  if (route.key === 'moonCalendarYear' || route.key === 'retrogradesYear') return isCalendarYearIndexable(route.year, currentYear)
  return true
}

/**
 * Crawl focus (since 2026-12-16): Googlebot fetches about 70 URLs a day and had never seen two
 * thirds of the sitemap, while 97 % of what it did crawl after the relaunch was indexed. So the
 * sitemap names the pages with search demand first and leaves these out for now:
 *   - life-area horoscopes (288 URLs, 151 impressions in 2026, nearly all beyond position 30);
 *   - moon-calendar months other than last month to twelve months ahead.
 * They stay indexable, linked and unchanged: this only concerns what the sitemap asks for.
 * To end it, set CRAWL_FOCUS to false once "Discovered – currently not indexed" has cleared.
 */
export const CRAWL_FOCUS: boolean = true

export function inCrawlFocus(route: Route, today: string, enabled: boolean = CRAWL_FOCUS): boolean {
  if (!enabled) return true
  if (route.key === 'lifeAreaHoroscope') return false
  if (route.key === 'moonCalendarMonth') {
    const ahead = (route.year - Number(today.slice(0, 4))) * 12 + route.month - Number(today.slice(5, 7))
    return ahead >= -1 && ahead <= 12
  }
  return true
}

export function partOfStaticRoute(route: Route): 'main' | 'astro' {
  return ASTRO_KEYS.has(route.key) ? 'astro' : 'main'
}

/** Identity of a route across locales (static routes have no slug). */
export function routeId(route: Route): string {
  return JSON.stringify(route)
}

export type AbsoluteUrl = (path: string) => string

/** hreflang map for a set of locale → path, x-default to German (else the first). Empty for a single page. */
export function hreflangMap(paths: Partial<Record<Locale, string>>, abs: AbsoluteUrl): Record<string, string> | undefined {
  const list = LOCALES.filter((l) => paths[l]).map((l) => [l, abs(paths[l] as string)] as const)
  if (list.length < 2) return undefined
  const out: Record<string, string> = Object.fromEntries(list)
  out['x-default'] = out[DEFAULT_LOCALE] ?? list[0][1]
  return out
}

/**
 * Entries for routes that exist without a DB slug (static pages, groups, signs), one per
 * locale where the route exists, cross-linked with hreflang. `lastmodFor` decides the date.
 */
export function staticRouteEntries(
  routesByLocale: Record<Locale, Route[]>,
  part: 'main' | 'astro',
  abs: AbsoluteUrl,
  lastmodFor: (route: Route, locale: Locale) => string | undefined,
): SitemapEntry[] {
  const seen = new Map<string, Route>()
  for (const locale of LOCALES) {
    for (const route of routesByLocale[locale]) {
      if (!isSitemapRoute(route) || partOfStaticRoute(route) !== part) continue
      seen.set(routeId(route), route)
    }
  }
  // A route listed for only some locales (e.g. a spread page that is still a draft elsewhere) gets
  // entries and hreflang only there.
  const listed = Object.fromEntries(LOCALES.map((l) => [l, new Set(routesByLocale[l].map(routeId))])) as Record<Locale, Set<string>>
  const entries: SitemapEntry[] = []
  for (const route of seen.values()) {
    const id = routeId(route)
    const paths = Object.fromEntries(routeAlternates(route).filter((a) => listed[a.locale].has(id)).map((a) => [a.locale, a.href])) as Partial<Record<Locale, string>>
    const alternates = hreflangMap(paths, abs)
    for (const locale of LOCALES) {
      const path = paths[locale]
      if (!path) continue
      entries.push({ loc: abs(path), lastmod: lastmodFor(route, locale), alternates })
    }
  }
  return entries
}

/** A DB document that may appear in a sitemap. */
export interface DbDoc {
  /** Groups translations of the same page (e.g. cardId, or cardId:context). */
  group: string
  locale: Locale
  path: string
  isPublished: boolean
  indexable: boolean
  updatedAt: Date | string
}

/** Entries for DB pages: published + indexable only, hreflang within each group of indexable translations. */
export function dbEntries(docs: DbDoc[], abs: AbsoluteUrl, images?: (doc: DbDoc) => string[] | undefined): SitemapEntry[] {
  const groups = new Map<string, DbDoc[]>()
  for (const doc of docs) {
    if (!doc.isPublished || !doc.indexable) continue
    const list = groups.get(doc.group) ?? []
    list.push(doc)
    groups.set(doc.group, list)
  }
  const entries: SitemapEntry[] = []
  for (const list of groups.values()) {
    const alternates = hreflangMap(Object.fromEntries(list.map((d) => [d.locale, d.path])), abs)
    for (const doc of [...list].sort((a, b) => LOCALES.indexOf(a.locale) - LOCALES.indexOf(b.locale))) {
      entries.push({ loc: abs(doc.path), lastmod: isoDate(doc.updatedAt), alternates, images: images?.(doc) })
    }
  }
  return entries
}

/** Guide articles: one German slug answered in every locale (v1), all published + indexable. */
export function guideEntries(
  guides: { slug: string; isPublished: boolean; indexable: boolean; updatedAt: Date | string }[],
  abs: AbsoluteUrl,
  /** Optional: a newer date for one language (e.g. its Markdown text was edited). */
  modifiedFor?: (locale: Locale, updatedAt: Date | string, slug: string) => Date | string,
): SitemapEntry[] {
  const docs: DbDoc[] = []
  for (const g of guides) {
    for (const locale of LOCALES) {
      const path = hrefOrNull(locale, { key: 'guideArticle', slug: g.slug })
      if (path) docs.push({ group: g.slug, locale, path, isPublished: g.isPublished, indexable: g.indexable, updatedAt: modifiedFor ? modifiedFor(locale, g.updatedAt, g.slug) : g.updatedAt })
    }
  }
  return dbEntries(docs, abs)
}

/** A blog post as the sitemap needs it. */
export interface BlogDoc {
  slug: string
  isPublished: boolean
  indexable: boolean
  updatedAt: Date | string
  translations: { lang: Locale; title: string; content: string | null }[]
}

/**
 * Blog: the index in every language that has a published post (the page 404s elsewhere),
 * then each published + indexable post in its written languages, hreflang among them.
 * A translation needs a title and a text, the same rule as the pages.
 */
export function blogEntries(posts: BlogDoc[], abs: AbsoluteUrl): SitemapEntry[] {
  const complete = (t: BlogDoc['translations'][number]) => Boolean(t.title?.trim() && t.content?.trim())
  const newest: Partial<Record<Locale, string>> = {}
  const docs: DbDoc[] = []
  for (const post of posts) {
    if (!post.isPublished) continue
    for (const tr of post.translations.filter(complete)) {
      const day = isoDate(post.updatedAt)
      if (!newest[tr.lang] || day > newest[tr.lang]!) newest[tr.lang] = day
      const path = hrefOrNull(tr.lang, { key: 'blogPost', slug: post.slug })
      if (path) docs.push({ group: post.slug, locale: tr.lang, path, isPublished: true, indexable: post.indexable, updatedAt: post.updatedAt })
    }
  }
  const indexPaths = Object.fromEntries(
    LOCALES.filter((l) => newest[l]).map((l) => [l, hrefOrNull(l, { key: 'blog' }) as string]),
  ) as Partial<Record<Locale, string>>
  const alternates = hreflangMap(indexPaths, abs)
  const index = LOCALES.filter((l) => indexPaths[l]).map((l) => ({ loc: abs(indexPaths[l]!), lastmod: newest[l], alternates }))
  return [...index, ...dbEntries(docs, abs)]
}

export function isoDate(value: Date | string): string {
  return (typeof value === 'string' ? new Date(value) : value).toISOString().slice(0, 10)
}

/** Latest lastmod of a part (for the index), or undefined. */
export function latestLastmod(entries: SitemapEntry[]): string | undefined {
  let latest: string | undefined
  for (const e of entries) if (e.lastmod && (!latest || e.lastmod > latest)) latest = e.lastmod
  return latest
}

// ---------------------------------------------------------------------------
// XML
// ---------------------------------------------------------------------------

export function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

export function urlsetXml(entries: SitemapEntry[]): string {
  const hasAlternates = entries.some((e) => e.alternates)
  const hasImages = entries.some((e) => e.images?.length)
  const ns = [
    'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    hasAlternates ? 'xmlns:xhtml="http://www.w3.org/1999/xhtml"' : '',
    hasImages ? 'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : '',
  ]
    .filter(Boolean)
    .join(' ')
  const body = entries
    .map((e) => {
      const lines = [`  <url>`, `    <loc>${escapeXml(e.loc)}</loc>`]
      if (e.lastmod) lines.push(`    <lastmod>${escapeXml(e.lastmod)}</lastmod>`)
      for (const [lang, url] of Object.entries(e.alternates ?? {})) {
        lines.push(`    <xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(url)}"/>`)
      }
      for (const img of e.images ?? []) lines.push(`    <image:image><image:loc>${escapeXml(img)}</image:loc></image:image>`)
      lines.push(`  </url>`)
      return lines.join('\n')
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${ns}>\n${body}\n</urlset>\n`
}

export function sitemapIndexXml(children: { loc: string; lastmod?: string }[]): string {
  const body = children
    .map((c) => `  <sitemap>\n    <loc>${escapeXml(c.loc)}</loc>\n${c.lastmod ? `    <lastmod>${escapeXml(c.lastmod)}</lastmod>\n` : ''}  </sitemap>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`
}

/** Response for every sitemap route. Not indexed itself (v1 sent the same header). */
export function xmlResponse(xml: string): Response {
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=900, s-maxage=3600',
      'X-Robots-Tag': 'noindex',
    },
  })
}


/**
 * Tomorrow pages: a sign's page is listed in a language only while tomorrow's text exists there
 * and the language is switched on (otherwise the page is noindex); lastmod = the day the text was
 * written. The hub is listed where at least one sign has a text, with the newest of those days.
 * hreflang links only the languages that are listed.
 */
export function tomorrowEntries(
  available: Record<Locale, Partial<Record<string, string>>>,
  pathOf: (locale: Locale, sign: string | null) => string,
  abs: AbsoluteUrl,
): SitemapEntry[] {
  const docs: DbDoc[] = []
  for (const locale of LOCALES) {
    const days = Object.entries(available[locale] ?? {}).filter((e): e is [string, string] => !!e[1])
    if (!days.length) continue
    docs.push({ group: 'hub', locale, path: pathOf(locale, null), isPublished: true, indexable: true, updatedAt: days.map((d) => d[1]).sort().at(-1)! })
    for (const [sign, day] of days) docs.push({ group: sign, locale, path: pathOf(locale, sign), isPublished: true, indexable: true, updatedAt: day })
  }
  return dbEntries(docs, abs)
}
