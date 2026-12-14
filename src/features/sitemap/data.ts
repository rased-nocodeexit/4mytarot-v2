import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { getCardImage } from '@core/data/tarotCardImages'
import { monthlyIssueAt, monthlyIssueShownModified } from '@core/data/monthlyHoroscope'
import { yearlyTextsModified } from '@core/data/yearlyHoroscopeContent'
import { getDb } from '@/db/client'
import type { BlogPost, CardArticle, Guide, LexiconEntry, PageContent } from '@/db/schemas/content'
import { astroToday } from '@/features/astro/horoscope/server'
import { FRESH_TAGS, todayIndex, tomorrowIndex } from '@/features/astro/fresh/server'
import { addDays } from '@/features/astro/fresh/sky'
import type { WesternSign } from '@/routes/astro'
import { chineseHoroscope2027 } from '@core/data/chineseHoroscope2027'
import { DAILY_CACHE_LIFE, SIGN_PROFILES_MODIFIED } from '@/features/astro/shared'
import { LOCALES, type Locale } from '@/routes/locales'
import { href, type Route } from '@/routes/registry'
import { isIndexableArticle } from '@/features/tarot-content/articleOverrides'
import { TAGS, articleFixDates } from '@/server/content'
import { absoluteUrl } from '@/seo/site'
import { LONGFORM_MODIFIED, articlePageModified, codeContentModified, guidePageModified, lexiconPageModified, newestDate } from './contentDates'
import {
  blogEntries,
  dbEntries,
  guideEntries,
  inCalendarSitemapWindow,
  isoDate,
  latestLastmod,
  SITEMAP_PARTS,
  sitemapFile,
  staticRouteEntries,
  TOMORROW_ROUTE_KEYS,
  tomorrowEntries,
  type SitemapEntry,
  type SitemapPart,
} from './policy'
import { publishedStaticRoutes } from './routes'

/**
 * Sitemap data, read from MongoDB inside 'use cache' functions (tagged like the pages, so
 * an admin edit refreshes the sitemap with the page). The astro part reads the Zurich day,
 * so it has the short horoscope cacheLife.
 */

// Spread pages that are drafts in a language are left out there (./routes).
const ROUTES_BY_LOCALE = Object.fromEntries(LOCALES.map((l) => [l, publishedStaticRoutes(l)])) as Record<Locale, Route[]>

/** Static pages whose text lives in the CMS (pageContents.pageKey): their lastmod is the CMS edit date. */
const CMS_PAGE_KEY: Partial<Record<Route['key'], string>> = {
  home: 'home',
  about: 'about',
  imprint: 'imprint',
  privacy: 'privacy',
  terms: 'terms',
  disclaimer: 'disclaimer',
  prices: 'prices',
}

async function cmsDates(): Promise<Record<string, string>> {
  const db = await getDb()
  const rows = await db
    .collection<PageContent>('pageContents')
    .aggregate<{ _id: { pageKey: string; lang: string }; updatedAt: Date }>([
      { $match: { isPublished: true } },
      { $group: { _id: { pageKey: '$pageKey', lang: '$lang' }, updatedAt: { $max: '$updatedAt' } } },
    ])
    .toArray()
  return Object.fromEntries(rows.map((r) => [`${r._id.pageKey}:${r._id.lang}`, isoDate(r.updatedAt)]))
}

async function mainPart(): Promise<SitemapEntry[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.pages, TAGS.guides, TAGS.blogPosts)
  const db = await getDb()
  const [dates, guides, posts] = await Promise.all([
    cmsDates(),
    db.collection<Guide>('guides').find({}, { projection: { slug: 1, isPublished: 1, indexable: 1, updatedAt: 1 } }).sort({ sortOrder: 1 }).toArray(),
    db
      .collection<BlogPost>('blogPosts')
      .find({ isPublished: true }, { projection: { slug: 1, isPublished: 1, indexable: 1, updatedAt: 1, 'translations.lang': 1, 'translations.title': 1, 'translations.content': 1 } })
      .sort({ publishedAt: -1 })
      .toArray(),
  ])
  // CMS edit date or the last content release in the code, whichever is newer (./contentDates).
  const statics = staticRouteEntries(ROUTES_BY_LOCALE, 'main', absoluteUrl, (route, locale) => {
    const pageKey = CMS_PAGE_KEY[route.key]
    return newestDate(pageKey ? dates[`${pageKey}:${locale}`] : undefined, codeContentModified(route, locale))
  })
  const guideDate = (locale: Locale, updatedAt: Date | string, slug: string) =>
    newestDate(isoDate(updatedAt), LONGFORM_MODIFIED.guides[locale], guidePageModified(locale, slug))!
  return [...statics, ...guideEntries(guides, absoluteUrl, guideDate), ...blogEntries(posts, absoluteUrl)]
}

async function lexiconPart(): Promise<SitemapEntry[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.lexicon)
  const db = await getDb()
  const docs = await db
    .collection<LexiconEntry>('lexiconEntries')
    .find({}, { projection: { cardId: 1, lang: 1, slug: 1, isPublished: 1, indexable: 1, updatedAt: 1 } })
    .sort({ cardId: 1 })
    .toArray()
  return dbEntries(
    docs.map((d) => ({
      group: String(d.cardId),
      locale: d.lang,
      path: href(d.lang, { key: 'lexiconEntry', slug: d.slug }),
      isPublished: d.isPublished,
      indexable: d.indexable,
      // The page also shows the card's Markdown deep dive (content/cards): its edits count too.
      // Single entries changed through the code (card name, deep dive): SUIT_NAME_PAGES.
      updatedAt: newestDate(isoDate(d.updatedAt), LONGFORM_MODIFIED.cards[d.lang], lexiconPageModified(d.lang, d.cardId))!,
    })),
    absoluteUrl,
  )
}

async function articlesPart(): Promise<SitemapEntry[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.cardArticles)
  const db = await getDb()
  const docs = await db
    .collection<CardArticle>('cardArticles')
    .find({}, { projection: { cardId: 1, context: 1, lang: 1, slug: 1, isPublished: 1, indexable: 1, updatedAt: 1 } })
    .sort({ cardId: 1, context: 1 })
    .toArray()
  const fixDates = Object.fromEntries(await Promise.all(LOCALES.map(async (l) => [l, await articleFixDates(l)] as const))) as Record<Locale, Record<string, string>>
  return dbEntries(
    docs.map((d) => ({
      group: `${d.cardId}:${d.context}`,
      locale: d.lang,
      path: href(d.lang, { key: 'cardArticle', slug: d.slug }),
      isPublished: d.isPublished,
      // The repo's indexing decisions and reviewed rewrites (src/features/tarot-content/articleOverrides.ts).
      indexable: isIndexableArticle(d.lang, d.slug, d.indexable),
      // Card name changed through the code or the read-time suit-name normalisation: SUIT_NAME_PAGES.
      updatedAt: newestDate(isoDate(d.updatedAt), fixDates[d.lang]?.[d.slug], articlePageModified(d.lang, d.cardId))!,
    })),
    absoluteUrl,
  )
}

async function astroPart(): Promise<SitemapEntry[]> {
  'use cache'
  cacheLife(DAILY_CACHE_LIFE)
  cacheTag(FRESH_TAGS.texts, FRESH_TAGS.settings)
  const { day, monday, year } = await astroToday()
  const tomorrow = addDays(day, 1)
  const [tomorrowTexts, todayTexts] = await Promise.all([tomorrowIndex(tomorrow), todayIndex(day)])
  const routes = Object.fromEntries(
    LOCALES.map((l) => [l, ROUTES_BY_LOCALE[l].filter((r) => inCalendarSitemapWindow(r, year) && !TOMORROW_ROUTE_KEYS.has(r.key))]),
  ) as Record<Locale, Route[]>
  // Sign profiles are static texts dated by SIGN_PROFILES_MODIFIED; daily pages change every day,
  // weekly and life-area texts with the week (v1 sitemap function); yearly and monthly horoscopes
  // carry the edit date of their texts.
  // Life-area pages show today's generated text where it exists, so they change with the day there.
  const statics = staticRouteEntries(routes, 'astro', absoluteUrl, (route, locale) =>
    route.key === 'lifeAreaHoroscope' && todayTexts[locale].has(route.sign) ? day : astroLastmod(route, locale, day, monday, year),
  )
  const tomorrowPages = tomorrowEntries(
    tomorrowTexts,
    (locale, sign) => href(locale, sign ? { key: 'tomorrowHoroscopeSign', sign: sign as WesternSign } : { key: 'tomorrowHoroscope' }),
    absoluteUrl,
  )
  return [...statics, ...tomorrowPages]
}

/** Dated pages keep their own rhythm; everything else gets its last content release (./contentDates). */
function astroLastmod(route: Route, locale: Locale, day: string, monday: string, year: number): string | undefined {
  if (route.key === 'dailyHoroscopeSign') return day
  if (route.key === 'weeklyHoroscopeSign' || route.key === 'lifeAreaHoroscope') return monday
  if (route.key === 'yearlyHoroscope' || route.key === 'yearlyHoroscopeSign') {
    const modified = yearlyTextsModified(locale, route.year)
    return modified ? isoDate(modified) : undefined
  }
  if (route.key === 'monthlyHoroscope' || route.key === 'monthlyHoroscopeSign') {
    // The issue shown today (year-free URL): its last editorial change, or the day it went live.
    const issue = monthlyIssueAt(locale, new Date(`${day}T12:00:00Z`))
    return issue ? isoDate(monthlyIssueShownModified(locale, issue)) : undefined
  }
  const code = codeContentModified(route, locale)
  if (route.key === 'chineseSign') {
    // The animal pages carry the 2027 texts (Year of the Fire Goat) from November 2026, dated per language.
    const chinese2027 = year <= 2027 ? chineseHoroscope2027(locale)?.modified : undefined
    return newestDate(isoDate(SIGN_PROFILES_MODIFIED), chinese2027 ? isoDate(chinese2027) : undefined, code)
  }
  if (route.key === 'westernSign') return newestDate(isoDate(SIGN_PROFILES_MODIFIED), code)
  return code
}

export function sitemapPart(part: SitemapPart): Promise<SitemapEntry[]> {
  switch (part) {
    case 'main':
      return mainPart()
    case 'lexikon':
      return lexiconPart()
    case 'astro':
      return astroPart()
    case 'seo-articles':
      return articlesPart()
  }
}

/** The index: one child per part, lastmod = the newest lastmod inside it. */
export async function sitemapIndex(): Promise<{ loc: string; lastmod?: string }[]> {
  const parts = await Promise.all(SITEMAP_PARTS.map(async (part) => ({ part, entries: await sitemapPart(part) })))
  return parts.map(({ part, entries }) => ({ loc: absoluteUrl(`/${sitemapFile(part)}`), lastmod: latestLastmod(entries) }))
}

/** Image sitemap: every indexable lexicon page with its card image (v1 dist/image-sitemap.xml). */
export async function imageSitemap(): Promise<SitemapEntry[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.lexicon)
  const db = await getDb()
  const docs = await db
    .collection<LexiconEntry>('lexiconEntries')
    .find({ isPublished: true, indexable: true }, { projection: { cardId: 1, lang: 1, slug: 1 } })
    .sort({ lang: 1, cardId: 1 })
    .toArray()
  return docs.map((d) => ({
    loc: absoluteUrl(href(d.lang, { key: 'lexiconEntry', slug: d.slug })),
    images: [getCardImage(d.cardId)].filter((src): src is string => !!src).map(absoluteUrl),
  }))
}
