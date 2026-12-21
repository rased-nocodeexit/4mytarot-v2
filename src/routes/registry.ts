/**
 * The route registry: the single source for every public URL of the site.
 *
 *   href(locale, route)      route → public URL ("/de/sternzeichen/loewe/")
 *   resolvePath(pathname)    public URL → route, a 301 target, or not-found
 *   internalPath(...)        the app/ folder path the proxy rewrites a route to
 *   alternates(route)        hreflang set
 *
 * Links, canonicals, hreflang, sitemaps, breadcrumbs and redirects all go through
 * this module, so the five duplicated route/redirect tables of v1 become one.
 *
 * URL rules carried over from v1: locale prefix, trailing slash, lowercase,
 * localised slugs, signs addressed by their localised name.
 */
import {
  CHINESE_SIGNS,
  LIFE_AREAS,
  LIFE_AREA_SLUGS,
  WESTERN_SIGNS,
  chineseSignSlug,
  resolveChineseSign,
  resolveLifeArea,
  resolveWesternSign,
  westernSignSlug,
  type ChineseSign,
  type LifeArea,
  type WesternSign,
} from './astro'
import { SPREADS, SPREAD_SLUGS, calendarYears, isCalendarYear, monthSlug, parseMonthSlug, spreadFromSlug, type Spread } from './calendar'
import { COMBINATION_GROUPS, TAROT_GROUPS, TAROT_GROUP_SLUGS, groupFromSlug, isCombinationGroup, type CombinationGroup, type TarotGroup } from './groups'
import { PRE_I18N_REDIRECTS } from './legacy'
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from './locales'
import { ROUTE_PATHS, type StaticRouteKey } from './paths'
import { MONTHLY_INTERNAL_SEGMENT, monthlyHoroscopeSegment } from './monthly'
import { YEARLY_INTERNAL_SEGMENT, isYearlyHoroscopeYear, yearlyHoroscopeYears } from './yearly'

export const PARTNER_SECTIONS = [
  'dashboard',
  'dashboard/referrals',
  'dashboard/commissions',
  'dashboard/statements',
  'dashboard/promote',
  'dashboard/account',
  'set-password',
] as const
export type PartnerSection = (typeof PARTNER_SECTIONS)[number]

/**
 * The public blog (v1 had the admin editor but no public route). The segment is "blog" in
 * every language; a post keeps one slug across its translations. Not a ROUTE_PATHS key, so
 * it never enters the static sitemap: the blog index exists only in languages with posts.
 */
export const BLOG_SEGMENT = 'blog'

/**
 * Routes with an app/ folder of their own and a public slug per locale, outside ROUTE_PATHS:
 * pages that exist only in some locales (a locale without a slug has no page) and pages added
 * later with slugs chosen per market. Everything else exists in all six via ROUTE_PATHS.
 */
const LOCALE_ONLY_PATHS = {
  rauhnaechte: { folder: 'rauhnaechte', paths: { de: 'rauhnaechte' } },
  /**
   * New in v2 (keyword research 2026-12, idea 8): the life path number calculator, German first
   * (2026-12-09), the other five on 2026-12-12 with each market's search term.
   */
  lifePathNumber: {
    folder: 'life-path-number-calculator',
    paths: {
      de: 'lebenszahl-berechnen',
      en: 'life-path-number-calculator',
      es: 'calcular-numero-de-vida',
      it: 'calcolo-numero-del-destino',
      fr: 'calcul-chemin-de-vie',
      tr: 'yasam-yolu-sayisi-hesaplama',
    },
  },
} as const satisfies Record<string, { folder: string; paths: Partial<Record<Locale, string>> }>
type LocaleOnlyKey = keyof typeof LOCALE_ONLY_PATHS
const LOCALE_ONLY_KEYS = Object.keys(LOCALE_ONLY_PATHS) as LocaleOnlyKey[]
const localeOnlyPath = (key: LocaleOnlyKey, locale: Locale): string | undefined =>
  (LOCALE_ONLY_PATHS[key].paths as Partial<Record<Locale, string>>)[locale]

/**
 * Keys in ROUTE_PATHS that are only URL prefixes
 * (/de/horoskope/heute/<sign>/, /de/tarotkarten/<group>/); they have no page of their own.
 */
const PREFIX_ONLY_KEYS = ['dailyHoroscope', 'weeklyHoroscope', 'tarotSuits'] as const
type PageKey = Exclude<StaticRouteKey, (typeof PREFIX_ONLY_KEYS)[number]>
const PAGE_KEYS = (Object.keys(ROUTE_PATHS.de) as StaticRouteKey[]).filter((key): key is PageKey => !(PREFIX_ONLY_KEYS as readonly string[]).includes(key))

export type Route =
  | { key: PageKey }
  | { key: LocaleOnlyKey }
  | { key: 'lexiconEntry'; slug: string }
  | { key: 'guideArticle'; slug: string }
  | { key: 'blog' }
  | { key: 'blogPost'; slug: string }
  | { key: 'cardArticle'; slug: string }
  | { key: 'tarotGroup'; group: TarotGroup }
  /** Card combinations of one group (/de/ratgeber/kombinationen/kelche/), split from the hub (page weight). */
  | { key: 'guideCombinationsGroup'; group: CombinationGroup }
  | { key: 'westernSign'; sign: WesternSign }
  | { key: 'dailyHoroscopeSign'; sign: WesternSign }
  | { key: 'weeklyHoroscopeSign'; sign: WesternSign }
  /** New in v2: /de/horoskope/morgen/widder/ (tomorrow's generated daily horoscope; the hub is the static key tomorrowHoroscope). */
  | { key: 'tomorrowHoroscopeSign'; sign: WesternSign }
  | { key: 'lifeAreaHoroscope'; area: LifeArea; sign: WesternSign }
  | { key: 'chineseSign'; sign: ChineseSign }
  | { key: 'partnerArea'; section: PartnerSection }
  | { key: 'sharedAstroChart'; shareId: string }
  | { key: 'sharedCompatibility'; shareId: string }
  /** New in v2: /de/mondkalender/dezember-2026/ */
  | { key: 'moonCalendarMonth'; year: number; month: number }
  /**
   * New in v2: /de/mondkalender/2027/. Its app folder is the month page's dynamic segment
   * (moon-calendar/[month]/), which renders the year when the segment is a year.
   */
  | { key: 'moonCalendarYear'; year: number }
  /** New in v2: /de/ruecklaeufige-planeten/2027/ */
  | { key: 'retrogradesYear'; year: number }
  /** New in v2: /de/legesysteme/keltisches-kreuz/ */
  | { key: 'spread'; spread: Spread }
  /** New in v2: /de/horoskope/2027/ (only years with written texts, see ./yearly) */
  | { key: 'yearlyHoroscope'; year: number }
  /** New in v2: /de/horoskope/2027/widder/ */
  | { key: 'yearlyHoroscopeSign'; year: number; sign: WesternSign }
  /** New in v2: /de/horoskope/monat/ (year-free; shows the current issue, see ./monthly) */
  | { key: 'monthlyHoroscope' }
  /** New in v2: /de/horoskope/monat/widder/ */
  | { key: 'monthlyHoroscopeSign'; sign: WesternSign }

export type Resolution = { kind: 'route'; locale: Locale; route: Route } | { kind: 'redirect'; location: string } | { kind: 'not-found'; locale: Locale | null }

/**
 * Public share ids (src/features/share): 96 random bits as lowercase hex. Shared analyses live
 * under their tool's page: /de/astro-profil/<id>/, /de/kompatibilitaet-analyse/<id>/ (noindex).
 */
export const SHARE_ID_RE = /^[0-9a-f]{24}$/

/** DB slugs: lowercase ASCII words joined by single hyphens. */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const join = (...parts: string[]) => parts.filter(Boolean).join('/')

/**
 * Builds the path of `route` for `locale`, taking the localised path segments from
 * `structure`. Public URLs use structure = locale; internal app paths use 'en', so
 * the app/ folders have stable English names while DB slugs pass through unchanged.
 */
function buildPath(locale: Locale, structure: Locale, route: Route, internal = false): string | null {
  const p = ROUTE_PATHS[structure]
  let rest: string
  switch (route.key) {
    case 'rauhnaechte':
    case 'lifePathNumber': {
      const own = localeOnlyPath(route.key, locale)
      if (!own) return null
      // The app folder for the rewrite (also in English, where slug and folder differ).
      rest = internal ? LOCALE_ONLY_PATHS[route.key].folder : own
      break
    }
    case 'lexiconEntry':
      rest = join(p.lexicon, route.slug)
      break
    case 'guideArticle':
      rest = join(p.guide, route.slug)
      break
    case 'cardArticle':
      rest = join(p.guideCards, route.slug)
      break
    case 'blog':
      rest = BLOG_SEGMENT
      break
    case 'blogPost':
      rest = join(BLOG_SEGMENT, route.slug)
      break
    case 'tarotGroup':
      rest = join(p.tarotSuits, TAROT_GROUP_SLUGS[structure][route.group])
      break
    case 'guideCombinationsGroup':
      rest = join(p.guideCombinations, TAROT_GROUP_SLUGS[structure][route.group])
      break
    case 'westernSign':
      rest = join(p.westernSigns, westernSignSlug(structure, route.sign))
      break
    case 'dailyHoroscopeSign':
      rest = join(p.dailyHoroscope, westernSignSlug(structure, route.sign))
      break
    case 'weeklyHoroscopeSign':
      rest = join(p.weeklyHoroscope, westernSignSlug(structure, route.sign))
      break
    case 'tomorrowHoroscopeSign':
      rest = join(p.tomorrowHoroscope, westernSignSlug(structure, route.sign))
      break
    case 'lifeAreaHoroscope':
      rest = join(p.horoscopesOverview, LIFE_AREA_SLUGS[structure][route.area], westernSignSlug(structure, route.sign))
      break
    case 'chineseSign':
      rest = join(p.chineseSigns, chineseSignSlug(structure, route.sign))
      break
    case 'partnerArea':
      rest = join(p.partner, route.section)
      break
    case 'sharedAstroChart':
      rest = join(p.astroProfile, route.shareId)
      break
    case 'sharedCompatibility':
      rest = join(p.combinedCompatibility, route.shareId)
      break
    case 'moonCalendarMonth':
      if (!isCalendarYear(route.year) || route.month < 1 || route.month > 12) return null
      rest = join(p.moonCalendar, monthSlug(structure, route.year, route.month))
      break
    case 'moonCalendarYear':
      if (!isCalendarYear(route.year)) return null
      rest = join(p.moonCalendar, String(route.year))
      break
    case 'retrogradesYear':
      if (!isCalendarYear(route.year)) return null
      rest = join(p.retrogradePlanets, String(route.year))
      break
    case 'spread':
      rest = join(p.tarotSpreads, SPREAD_SLUGS[structure][route.spread])
      break
    case 'yearlyHoroscope':
    case 'yearlyHoroscopeSign':
      if (!isYearlyHoroscopeYear(locale, route.year)) return null
      rest = join(
        p.horoscopesOverview,
        internal ? YEARLY_INTERNAL_SEGMENT : '',
        String(route.year),
        route.key === 'yearlyHoroscopeSign' ? westernSignSlug(structure, route.sign) : '',
      )
      break
    case 'monthlyHoroscope':
    case 'monthlyHoroscopeSign': {
      const segment = monthlyHoroscopeSegment(locale)
      if (!segment) return null
      rest = join(
        p.horoscopesOverview,
        internal ? MONTHLY_INTERNAL_SEGMENT : segment,
        route.key === 'monthlyHoroscopeSign' ? westernSignSlug(structure, route.sign) : '',
      )
      break
    }
    default:
      rest = p[route.key]
  }
  return `/${join(locale, rest)}/`
}

/** Public URL of a route, or null when the route does not exist in that locale. */
export function hrefOrNull(locale: Locale, route: Route): string | null {
  return buildPath(locale, locale, route)
}

/** Public URL of a route. Throws for a route that does not exist in that locale. */
export function href(locale: Locale, route: Route): string {
  const url = hrefOrNull(locale, route)
  if (!url) throw new Error(`Route ${route.key} does not exist in locale ${locale}`)
  return url
}

/** The app/ path the proxy rewrites a public URL to (English folder names). */
export function internalPath(locale: Locale, route: Route): string {
  const path = buildPath(locale, 'en', route, true)
  if (!path) throw new Error(`Route ${route.key} does not exist in locale ${locale}`)
  return path
}

/**
 * hreflang alternates. Routes addressed by a DB slug differ per locale, so the
 * caller passes the slug each locale uses; locales without one are left out.
 */
export function alternates(route: Route, slugsByLocale?: Partial<Record<Locale, string>>): { locale: Locale; href: string }[] {
  const out: { locale: Locale; href: string }[] = []
  for (const locale of LOCALES) {
    let localized: Route | null = route
    if ('slug' in route) {
      const slug = slugsByLocale?.[locale]
      localized = slug ? { ...route, slug } : null
    }
    const url = localized && hrefOrNull(locale, localized)
    if (url) out.push({ locale, href: url })
  }
  return out
}

// ---------------------------------------------------------------------------
// Resolving
// ---------------------------------------------------------------------------

/** "legung" → reading, per locale, for exact static matches. */
const STATIC_LOOKUP: Record<Locale, Map<string, PageKey>> = Object.fromEntries(
  LOCALES.map((locale) => {
    const map = new Map<string, PageKey>()
    for (const key of PAGE_KEYS) map.set(ROUTE_PATHS[locale][key], key)
    return [locale, map]
  }),
) as Record<Locale, Map<string, PageKey>>

function stripPrefix(rest: string, prefix: string): string[] | null {
  if (!rest.startsWith(`${prefix}/`)) return null
  return rest.slice(prefix.length + 1).split('/')
}

/** Route for the path after the locale (no slashes at either end), else a redirect or null. */
function resolveRest(locale: Locale, rest: string): Resolution | null {
  const p = ROUTE_PATHS[locale]
  const found = (route: Route): Resolution => ({ kind: 'route', locale, route })
  /** A known sign under a non-canonical spelling moves to today's URL. */
  const canonical = (route: Route, requested: string): Resolution => {
    const want = href(locale, route)
    return want === `/${locale}/${requested}/` ? found(route) : { kind: 'redirect', location: want }
  }

  const staticKey = STATIC_LOOKUP[locale].get(rest)
  if (staticKey) return found({ key: staticKey })

  const localeOnly = LOCALE_ONLY_KEYS.find((key) => localeOnlyPath(key, locale) === rest)
  if (localeOnly) return found({ key: localeOnly })

  // v1 had the admin under every locale; v2 has one /admin/.
  if (rest === 'admin' || rest.startsWith('admin/')) {
    return { kind: 'redirect', location: rest === 'admin' ? '/admin/' : `/${rest}/` }
  }

  // Parent levels without a page of their own (breadcrumbs, or a visitor who shortens the
  // URL): the daily and weekly horoscope folders go to the horoscope hub, the suits folder
  // to the lexicon, instead of a 404.
  if (rest === p.dailyHoroscope || rest === p.weeklyHoroscope) {
    return { kind: 'redirect', location: href(locale, { key: 'horoscopesOverview' }) }
  }
  if (rest === p.tarotSuits) return { kind: 'redirect', location: href(locale, { key: 'lexicon' }) }

  let seg: string[] | null

  if ((seg = stripPrefix(rest, p.dailyHoroscope)) && seg.length === 1) {
    const sign = resolveWesternSign(locale, seg[0])
    return sign ? canonical({ key: 'dailyHoroscopeSign', sign }, rest) : null
  }
  if ((seg = stripPrefix(rest, p.weeklyHoroscope)) && seg.length === 1) {
    const sign = resolveWesternSign(locale, seg[0])
    return sign ? canonical({ key: 'weeklyHoroscopeSign', sign }, rest) : null
  }
  // Before the life areas: 'morgen/widder' has the same shape as '<area>/<sign>'.
  if ((seg = stripPrefix(rest, p.tomorrowHoroscope)) && seg.length === 1) {
    const sign = resolveWesternSign(locale, seg[0])
    return sign ? canonical({ key: 'tomorrowHoroscopeSign', sign }, rest) : null
  }
  if ((seg = stripPrefix(rest, p.horoscopesOverview)) && seg.length <= 2 && /^\d{4}$/.test(seg[0])) {
    const year = Number(seg[0])
    if (!isYearlyHoroscopeYear(locale, year)) return null
    if (seg.length === 1) return found({ key: 'yearlyHoroscope', year })
    const sign = resolveWesternSign(locale, seg[1])
    return sign ? canonical({ key: 'yearlyHoroscopeSign', year, sign }, rest) : null
  }
  const monthly = monthlyHoroscopeSegment(locale)
  if (monthly && (seg = stripPrefix(rest, p.horoscopesOverview)) && seg[0] === monthly && seg.length <= 2) {
    if (seg.length === 1) return found({ key: 'monthlyHoroscope' })
    const sign = resolveWesternSign(locale, seg[1])
    return sign ? canonical({ key: 'monthlyHoroscopeSign', sign }, rest) : null
  }
  // A life-area folder without a sign ("/de/horoskope/karriere/") has no page either: the hub.
  if ((seg = stripPrefix(rest, p.horoscopesOverview)) && seg.length === 1 && resolveLifeArea(locale, seg[0])) {
    return { kind: 'redirect', location: href(locale, { key: 'horoscopesOverview' }) }
  }
  if ((seg = stripPrefix(rest, p.horoscopesOverview)) && seg.length === 2) {
    const area = resolveLifeArea(locale, seg[0])
    const sign = resolveWesternSign(locale, seg[1])
    return area && sign ? canonical({ key: 'lifeAreaHoroscope', area, sign }, rest) : null
  }
  if ((seg = stripPrefix(rest, p.westernSigns)) && seg.length === 1) {
    const sign = resolveWesternSign(locale, seg[0])
    return sign ? canonical({ key: 'westernSign', sign }, rest) : null
  }
  if ((seg = stripPrefix(rest, p.chineseSigns)) && seg.length === 1) {
    const sign = resolveChineseSign(locale, seg[0])
    return sign ? canonical({ key: 'chineseSign', sign }, rest) : null
  }
  if ((seg = stripPrefix(rest, p.tarotSuits)) && seg.length === 1) {
    const group = groupFromSlug(locale, seg[0])
    return group ? found({ key: 'tarotGroup', group }) : null
  }
  if ((seg = stripPrefix(rest, p.guideCombinations)) && seg.length === 1) {
    const group = groupFromSlug(locale, seg[0])
    return group && isCombinationGroup(group) ? found({ key: 'guideCombinationsGroup', group }) : null
  }
  if ((seg = stripPrefix(rest, p.guideCards)) && seg.length === 1 && SLUG_RE.test(seg[0])) {
    return found({ key: 'cardArticle', slug: seg[0] })
  }
  if ((seg = stripPrefix(rest, p.guide)) && seg.length === 1 && SLUG_RE.test(seg[0])) {
    return found({ key: 'guideArticle', slug: seg[0] })
  }
  if (rest === BLOG_SEGMENT) return found({ key: 'blog' })
  if ((seg = stripPrefix(rest, BLOG_SEGMENT)) && seg.length === 1 && SLUG_RE.test(seg[0])) {
    return found({ key: 'blogPost', slug: seg[0] })
  }
  if ((seg = stripPrefix(rest, p.lexicon)) && seg.length === 1 && SLUG_RE.test(seg[0])) {
    return found({ key: 'lexiconEntry', slug: seg[0] })
  }
  if ((seg = stripPrefix(rest, p.astroProfile)) && seg.length === 1 && SHARE_ID_RE.test(seg[0])) {
    return found({ key: 'sharedAstroChart', shareId: seg[0] })
  }
  if ((seg = stripPrefix(rest, p.combinedCompatibility)) && seg.length === 1 && SHARE_ID_RE.test(seg[0])) {
    return found({ key: 'sharedCompatibility', shareId: seg[0] })
  }
  if ((seg = stripPrefix(rest, p.moonCalendar)) && seg.length === 1 && /^\d{4}$/.test(seg[0])) {
    const year = Number(seg[0])
    return isCalendarYear(year) ? found({ key: 'moonCalendarYear', year }) : null
  }
  if ((seg = stripPrefix(rest, p.moonCalendar)) && seg.length === 1) {
    const parsed = parseMonthSlug(locale, seg[0])
    return parsed ? found({ key: 'moonCalendarMonth', ...parsed }) : null
  }
  if ((seg = stripPrefix(rest, p.retrogradePlanets)) && seg.length === 1 && /^\d{4}$/.test(seg[0]) && isCalendarYear(Number(seg[0]))) {
    return found({ key: 'retrogradesYear', year: Number(seg[0]) })
  }
  if ((seg = stripPrefix(rest, p.tarotSpreads)) && seg.length === 1) {
    const spread = spreadFromSlug(locale, seg[0])
    return spread ? found({ key: 'spread', spread }) : null
  }
  if ((seg = stripPrefix(rest, p.partner))) {
    const section = seg.join('/') as PartnerSection
    return PARTNER_SECTIONS.includes(section) ? found({ key: 'partnerArea', section }) : null
  }
  return null
}

/**
 * Resolves a request pathname. Redirects are permanent (301). A route whose slug
 * comes from the database (lexicon, articles, guides) is matched by shape only;
 * the page itself answers 404 when the slug is unknown.
 */
export function resolvePath(pathname: string): Resolution {
  // Collapse duplicate slashes and force lowercase: one URL per page.
  const normalised = pathname.replace(/\/{2,}/g, '/').toLowerCase()
  const withSlash = normalised.endsWith('/') ? normalised : `${normalised}/`
  if (withSlash !== pathname) {
    const again = resolvePath(withSlash)
    // One hop: a malformed URL goes straight to its final target, and an unknown one is a 404.
    return again.kind === 'route' ? { kind: 'redirect', location: withSlash } : again
  }

  if (pathname === '/') return { kind: 'redirect', location: `/${DEFAULT_LOCALE}/` }

  const bare = pathname.slice(0, -1)
  const legacy = PRE_I18N_REDIRECTS[bare]
  if (legacy) return { kind: 'redirect', location: legacy }

  const [, first, ...restParts] = bare.split('/')
  if (!first || !isLocale(first)) return { kind: 'not-found', locale: null }
  const rest = restParts.join('/')
  if (rest === '') return { kind: 'route', locale: first, route: { key: 'home' } }

  return resolveRest(first, rest) ?? { kind: 'not-found', locale: first }
}

/** Every route that does not depend on database slugs, for sitemaps and tests. */
export function enumerateStaticRoutes(locale: Locale): Route[] {
  const routes: Route[] = []
  for (const key of PAGE_KEYS) routes.push({ key })
  for (const key of LOCALE_ONLY_KEYS) if (hrefOrNull(locale, { key })) routes.push({ key })
  for (const group of TAROT_GROUPS) routes.push({ key: 'tarotGroup', group })
  for (const group of COMBINATION_GROUPS) routes.push({ key: 'guideCombinationsGroup', group })
  for (const sign of WESTERN_SIGNS) {
    routes.push({ key: 'westernSign', sign }, { key: 'dailyHoroscopeSign', sign }, { key: 'weeklyHoroscopeSign', sign }, { key: 'tomorrowHoroscopeSign', sign })
    for (const area of LIFE_AREAS) routes.push({ key: 'lifeAreaHoroscope', area, sign })
  }
  for (const sign of CHINESE_SIGNS) routes.push({ key: 'chineseSign', sign })
  for (const section of PARTNER_SECTIONS) routes.push({ key: 'partnerArea', section })
  for (const spread of SPREADS) routes.push({ key: 'spread', spread })
  for (const year of calendarYears()) {
    routes.push({ key: 'retrogradesYear', year }, { key: 'moonCalendarYear', year })
    for (let month = 1; month <= 12; month++) routes.push({ key: 'moonCalendarMonth', year, month })
  }
  for (const year of yearlyHoroscopeYears(locale)) {
    routes.push({ key: 'yearlyHoroscope', year })
    for (const sign of WESTERN_SIGNS) routes.push({ key: 'yearlyHoroscopeSign', year, sign })
  }
  if (monthlyHoroscopeSegment(locale)) {
    routes.push({ key: 'monthlyHoroscope' })
    for (const sign of WESTERN_SIGNS) routes.push({ key: 'monthlyHoroscopeSign', sign })
  }
  return routes
}
