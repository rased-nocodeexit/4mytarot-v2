/**
 * HTML site map sections (v1 pages/SiteMapPage.tsx): every public page of one locale, in
 * the v1 grouping and labels. Pure (labels and DB lists come in as arguments), so a test
 * checks that no public route of the registry is missing.
 */
import { TAROT_GROUP_NAMES } from '@core/data/tarotGroupContent'
import { getLifeAreaName } from '@core/data/lifeAreaHoroscopeTexts'
import { CARD_CONTEXTS, CARD_LINK_LABELS, CONTEXT_LABELS, type CardContext } from '@core/utils/cardLinks'
import { moonYearCopy } from '@/features/calendar/moonYearCopy'
import { CHINESE_SIGNS, LIFE_AREAS, WESTERN_SIGNS } from '@/routes/astro'
import { calendarYears } from '@/routes/calendar'
import { isSpreadLive, spreadName } from '@/features/spreads/copy'
import { SPREAD_ORDER } from '@/features/spreads/logic'
import { COMBINATION_GROUPS, TAROT_GROUPS } from '@/routes/groups'
import { COMBINATION_GROUPS_COPY } from '@/features/tarot-content/combinationGroups'
import { freshCopy } from '@/features/astro/fresh/copy'
import { monthlyCopy } from '@/features/astro/monthly/copy'
import { yearlyCopy } from '@/features/astro/yearly/copy'
import { lifePathContent } from '@/features/numerology/content'
import { NEW_PAGE_LABELS } from '@/shell/newPageLabels'
import type { Locale } from '@/routes/locales'
import { href, hrefOrNull, type Route } from '@/routes/registry'
import { yearlyHoroscopeYears } from '@/routes/yearly'
import { inCalendarSitemapWindow } from './policy'

/** Verbatim from v1 SiteMapPage (L). */
export const SITE_MAP_LABELS: Record<
  Locale,
  {
    title: string
    intro: string
    tarot: string
    groups: string
    astro: string
    about: string
    guides: string
    daily: string
    weekly: string
    signs: string
    chinese: string
    firstCard: string
    yesNo: string
    yearCard: string
  }
> = {
  de: {
    title: 'Seitenübersicht',
    intro: 'Alle Seiten von 4mytarot.com auf einen Blick: Tarot-Legungen, alle 78 Karten mit Bedeutungen, Ratgeber, Horoskope und Sternzeichen.',
    tarot: 'Tarot online',
    groups: 'Tarotkarten nach Gruppen',
    astro: 'Astrologie & Horoskope',
    about: 'Über 4mytarot.com',
    guides: 'Ratgeber-Artikel',
    daily: 'Tageshoroskop',
    weekly: 'Wochenhoroskop',
    signs: 'Sternzeichen',
    chinese: 'Chinesische Tierkreiszeichen',
    firstCard: 'Erste Karte ziehen',
    yesNo: 'Ja-Nein-Tarot',
    yearCard: 'Tarot-Jahreskarte berechnen',
  },
  en: {
    title: 'Site map',
    intro: 'Every page on 4mytarot.com at a glance: tarot readings, all 78 cards and their meanings, guides, horoscopes and zodiac signs.',
    tarot: 'Tarot online',
    groups: 'Tarot cards by group',
    astro: 'Astrology & horoscopes',
    about: 'About 4mytarot.com',
    guides: 'Guide articles',
    daily: 'Daily horoscope',
    weekly: 'Weekly horoscope',
    signs: 'Zodiac signs',
    chinese: 'Chinese zodiac signs',
    firstCard: 'Draw your first card',
    yesNo: 'Yes or no tarot',
    yearCard: 'Tarot year card calculator',
  },
  es: {
    title: 'Mapa del sitio',
    intro: 'Todas las páginas de 4mytarot.com de un vistazo: lecturas de tarot, las 78 cartas con sus significados, guías, horóscopos y signos.',
    tarot: 'Tarot en línea',
    groups: 'Cartas del tarot por grupo',
    astro: 'Astrología y horóscopos',
    about: 'Sobre 4mytarot.com',
    guides: 'Artículos de la guía',
    daily: 'Horóscopo diario',
    weekly: 'Horóscopo semanal',
    signs: 'Signos del zodiaco',
    chinese: 'Signos del zodiaco chino',
    firstCard: 'Tu primera carta',
    yesNo: 'Tarot sí o no',
    yearCard: 'Calcular la carta del año del tarot',
  },
  it: {
    title: 'Mappa del sito',
    intro: 'Tutte le pagine di 4mytarot.com in un colpo d’occhio: letture dei tarocchi, le 78 carte con i significati, guide, oroscopi e segni.',
    tarot: 'Tarocchi online',
    groups: 'Carte dei tarocchi per gruppo',
    astro: 'Astrologia e oroscopi',
    about: 'Chi siamo',
    guides: 'Articoli della guida',
    daily: 'Oroscopo del giorno',
    weekly: 'Oroscopo settimanale',
    signs: 'Segni zodiacali',
    chinese: 'Segni zodiacali cinesi',
    firstCard: 'La tua prima carta',
    yesNo: 'Tarocchi sì o no',
    yearCard: 'Calcola la carta dell’anno dei tarocchi',
  },
  fr: {
    title: 'Plan du site',
    intro: 'Toutes les pages de 4mytarot.com en un coup d’œil : tirages de tarot, les 78 cartes et leurs significations, guides, horoscopes et signes du zodiaque.',
    tarot: 'Tarot en ligne',
    groups: 'Cartes du tarot par groupe',
    astro: 'Astrologie et horoscopes',
    about: 'À propos de 4mytarot.com',
    guides: 'Articles du guide',
    daily: 'Horoscope du jour',
    weekly: 'Horoscope de la semaine',
    signs: 'Signes du zodiaque',
    chinese: 'Signes du zodiaque chinois',
    firstCard: 'Ta première carte',
    yesNo: 'Tarot oui ou non',
    yearCard: 'Calculer ta carte de l’année au tarot',
  },
  tr: {
    title: 'Site haritası',
    intro: '4mytarot.com’daki tüm sayfalar: tarot açılımları, anlamlarıyla 78 kart, rehberler, burç yorumları ve burçlar.',
    tarot: 'Online tarot',
    groups: 'Gruplara göre tarot kartları',
    astro: 'Astroloji ve burç yorumları',
    about: '4mytarot.com hakkında',
    guides: 'Rehber makaleleri',
    daily: 'Günlük burç yorumu',
    weekly: 'Haftalık burç yorumu',
    signs: 'Burçlar',
    chinese: 'Çin burçları',
    firstCard: 'İlk kartını çek',
    yesNo: 'Evet hayır tarot',
    yearCard: 'Tarot yıl kartı hesaplama',
  },
}

export interface SiteMapItem {
  href: string
  label: string
}
export interface SiteMapSection {
  id: string
  title: string
  items: SiteMapItem[]
  /** v1 used two columns for the guide list, three elsewhere. */
  columns: 2 | 3
}

export interface SiteMapInput {
  locale: Locale
  t: (key: string) => string
  /** Published lexicon entries by card (DB slugs). */
  lexicon: { cardId: number; href: string; name: string }[]
  /** Published card × context articles; only the indexable ones are listed. */
  articles: { cardId: number; context: CardContext; href: string; indexable?: boolean }[]
  cardName: (cardId: number) => string
  guides: { slug: string; title: string }[]
  /** Published blog posts in this locale (none: no blog section). */
  blogPosts?: { slug: string; title: string }[]
  blogLabel?: string
  /** Zurich year: calendar pages are listed only inside their indexing window (./policy.ts). */
  currentYear?: number
}

/**
 * The sections of the HTML site map. Like the XML sitemap it lists only indexable pages (SEO
 * audit 2026-12-14, C2: it sent ~319 links per language to noindex pages): no noindex card
 * articles, and calendar years and months only inside their window.
 */
export function buildSiteMapSections({ locale, t, lexicon, articles, cardName, guides, blogPosts = [], blogLabel = 'Blog', currentYear }: SiteMapInput): SiteMapSection[] {
  const l = SITE_MAP_LABELS[locale]
  const C = CARD_LINK_LABELS[locale]
  const route = (r: Route, label: string): SiteMapItem => ({ href: href(locale, r), label })
  const optional = (r: Route, label: string): SiteMapItem[] => {
    const url = hrefOrNull(locale, r)
    return url ? [{ href: url, label }] : []
  }
  const sign = (k: (typeof WESTERN_SIGNS)[number]) => t(`zodiac.${k}`)

  const sections: SiteMapSection[] = [
    {
      id: 'tarot',
      title: l.tarot,
      columns: 3,
      items: [
        route({ key: 'home' }, t('nav.home')),
        route({ key: 'reading' }, t('nav.reading')),
        route({ key: 'tarotFree' }, t('nav.tarotFree')),
        route({ key: 'tarotOnline' }, t('nav.tarotOnline')),
        route({ key: 'dailyCard' }, t('nav.dailyCard')),
        route({ key: 'firstCard' }, l.firstCard),
        route({ key: 'yesNo' }, l.yesNo),
        route({ key: 'yearCard' }, l.yearCard),
        route({ key: 'birthCard' }, NEW_PAGE_LABELS[locale].birthCard),
        route({ key: 'loveTarot' }, NEW_PAGE_LABELS[locale].loveTarot),
        ...optional({ key: 'rauhnaechte' }, 'Rauhnächte'),
        route({ key: 'lifePathNumber' }, lifePathContent(locale).copy.linkLabel),
        route({ key: 'tarotSpreads' }, NEW_PAGE_LABELS[locale].spreads),
        // Draft spread pages (copy not written in this language yet) are not linked.
        ...SPREAD_ORDER.filter((s) => isSpreadLive(locale, s)).map((s) => route({ key: 'spread', spread: s }, spreadName(locale, t, s))),
        route({ key: 'gallery' }, t('nav.gallery')),
        route({ key: 'lexicon' }, t('nav.lexicon')),
        route({ key: 'guideCards' }, C.allCardArticles),
        route({ key: 'guideCombinations' }, t('nav.combinations')),
        ...COMBINATION_GROUPS.map((group) => route({ key: 'guideCombinationsGroup', group }, COMBINATION_GROUPS_COPY[locale].groups[group].h1)),
        route({ key: 'guide' }, t('nav.guide')),
      ],
    },
    { id: 'groups', title: l.groups, columns: 3, items: TAROT_GROUPS.map((group) => route({ key: 'tarotGroup', group }, TAROT_GROUP_NAMES[locale][group])) },
    { id: 'lexicon', title: C.lexicon, columns: 3, items: [...lexicon].sort((a, b) => a.cardId - b.cardId).map((e) => ({ href: e.href, label: e.name })) },
    ...CARD_CONTEXTS.map((context) => ({
      id: `articles-${context}`,
      title: `${C.allCardArticles}: ${CONTEXT_LABELS[locale][context]}`,
      columns: 3 as const,
      items: articles
        .filter((a) => a.context === context && a.indexable !== false)
        .sort((a, b) => a.cardId - b.cardId)
        .map((a) => ({ href: a.href, label: C.inContext(cardName(a.cardId), context) })),
    })),
    { id: 'guides', title: l.guides, columns: 2, items: guides.map((g) => route({ key: 'guideArticle', slug: g.slug }, g.title)) },
    ...(blogPosts.length
      ? [
          {
            id: 'blog',
            title: blogLabel,
            columns: 2 as const,
            items: [route({ key: 'blog' }, blogLabel), ...blogPosts.map((b) => route({ key: 'blogPost', slug: b.slug }, b.title))],
          },
        ]
      : []),
    {
      id: 'astro',
      title: l.astro,
      columns: 3,
      items: [
        route({ key: 'horoscopesOverview' }, t('nav.astrology.horoscopes')),
        route({ key: 'westernSigns' }, t('nav.astrology.westernSigns')),
        route({ key: 'chineseHoroscope' }, t('nav.astrology.chineseHoroscope')),
        route({ key: 'chineseSigns' }, t('nav.astrology.chineseSigns')),
        route({ key: 'moonSigns' }, t('nav.moonSigns')),
        route({ key: 'moonCalendar' }, NEW_PAGE_LABELS[locale].moonCalendar),
        route({ key: 'fullMoon' }, moonYearCopy(locale).navFullMoon),
        route({ key: 'retrogradePlanets' }, NEW_PAGE_LABELS[locale].retrogrades),
        route({ key: 'ascendantCalculator' }, NEW_PAGE_LABELS[locale].ascendant),
        route({ key: 'zodiacComparison' }, t('nav.astrology.comparison')),
        route({ key: 'chineseZodiacComparison' }, `${t('nav.astrology.chineseSigns')}: ${t('nav.astrology.chineseComparison')}`),
        route({ key: 'combinedCompatibility' }, t('nav.astrology.eastWestAnalysis')),
      ],
    },
    // Moon calendar years and months and retrograde years inside their indexing window.
    {
      id: 'calendar',
      title: NEW_PAGE_LABELS[locale].moonCalendar,
      columns: 3,
      items: calendarYears().flatMap((year) => {
        const listed = (r: Route, label: string): SiteMapItem[] =>
          currentYear === undefined || inCalendarSitemapWindow(r, currentYear) ? [route(r, label)] : []
        return [
          ...listed({ key: 'retrogradesYear', year }, `${NEW_PAGE_LABELS[locale].retrogrades} ${year}`),
          ...listed({ key: 'moonCalendarYear', year }, moonYearCopy(locale).yearLabel(year)),
          ...Array.from({ length: 12 }, (_, i) =>
            listed(
              { key: 'moonCalendarMonth', year, month: i + 1 },
              `${NEW_PAGE_LABELS[locale].moonCalendar} ${new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(year, i, 15)))} ${year}`,
            ),
          ).flat(),
        ]
      }),
    },
    { id: 'signs', title: l.signs, columns: 3, items: WESTERN_SIGNS.map((s) => route({ key: 'westernSign', sign: s }, sign(s))) },
    { id: 'daily', title: l.daily, columns: 3, items: WESTERN_SIGNS.map((s) => route({ key: 'dailyHoroscopeSign', sign: s }, `${l.daily} ${sign(s)}`)) },
    { id: 'weekly', title: l.weekly, columns: 3, items: WESTERN_SIGNS.map((s) => route({ key: 'weeklyHoroscopeSign', sign: s }, `${l.weekly} ${sign(s)}`)) },
    {
      id: 'tomorrow',
      title: freshCopy(locale).tomorrowLabel,
      columns: 3,
      items: [
        route({ key: 'tomorrowHoroscope' }, freshCopy(locale).tomorrowHubCta),
        ...WESTERN_SIGNS.map((s) => route({ key: 'tomorrowHoroscopeSign', sign: s }, freshCopy(locale).toTomorrow(sign(s)))),
      ],
    },
    // Monthly horoscope: year-free URLs, in every language with written issues (all six).
    ...(() => {
      const mc = monthlyCopy(locale)
      const hub = hrefOrNull(locale, { key: 'monthlyHoroscope' })
      if (!mc || !hub) return []
      return [
        {
          id: 'monthly',
          title: mc.hubLinkLabel,
          columns: 3 as const,
          items: [route({ key: 'monthlyHoroscope' }, mc.hubLinkLabel), ...WESTERN_SIGNS.map((s) => route({ key: 'monthlyHoroscopeSign', sign: s }, mc.linkLabel(sign(s))))],
        },
      ]
    })(),
    // Yearly horoscopes: only languages and years with written texts (2027 in all six).
    ...yearlyHoroscopeYears(locale).flatMap((year) => {
      const yc = yearlyCopy(locale)
      if (!yc) return []
      return [
        {
          id: `yearly-${year}`,
          title: yc.hubTitle(year),
          columns: 3 as const,
          items: [
            route({ key: 'yearlyHoroscope', year }, yc.hubTitle(year)),
            ...WESTERN_SIGNS.map((s) => route({ key: 'yearlyHoroscopeSign', year, sign: s }, yc.linkLabel(year, sign(s)))),
          ],
        },
      ]
    }),
    ...LIFE_AREAS.map((area) => ({
      id: `area-${area}`,
      title: getLifeAreaName(area, locale),
      columns: 3 as const,
      items: WESTERN_SIGNS.map((s) => route({ key: 'lifeAreaHoroscope', area, sign: s }, `${getLifeAreaName(area, locale)}: ${sign(s)}`)),
    })),
    { id: 'chinese', title: l.chinese, columns: 3, items: CHINESE_SIGNS.map((s) => route({ key: 'chineseSign', sign: s }, t(`chineseZodiac.${s}`))) },
    {
      id: 'about',
      title: l.about,
      columns: 3,
      items: [
        route({ key: 'about' }, t('nav.about')),
        route({ key: 'whyUs' }, t('nav.whyUs')),
        route({ key: 'faq' }, t('nav.faq')),
        route({ key: 'prices' }, t('nav.prices')),
        route({ key: 'premium' }, t('nav.premium')),
        route({ key: 'contact' }, t('nav.contact')),
        route({ key: 'partner' }, t('nav.partner')),
        route({ key: 'imprint' }, t('footer.imprint')),
        route({ key: 'privacy' }, t('footer.privacy')),
        route({ key: 'accountDeletion' }, t('footer.accountDeletion')),
        route({ key: 'terms' }, t('footer.terms')),
        route({ key: 'affiliateTerms' }, `${t('nav.partner')} – ${t('footer.terms')}`),
        route({ key: 'disclaimer' }, t('footer.disclaimer')),
        route({ key: 'adsDisclaimer' }, t('footer.adsDisclaimer')),
      ],
    },
  ]
  return sections.filter((s) => s.items.length)
}
