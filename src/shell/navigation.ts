import 'server-only'
import { WESTERN_SIGNS, CHINESE_SIGNS, WESTERN_SIGN_NAMES, CHINESE_SIGN_NAMES } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { NEW_PAGE_LABELS } from './newPageLabels'
import { href, hrefOrNull, type Route } from '@/routes/registry'
import { getTranslator } from '@/i18n/server'
import { BLOG_COPY } from '@/features/blog/copy'
import { lifePathContent } from '@/features/numerology/content'
import { blogLocales } from '@/server/content'
import { TAROT_GROUP_NAMES } from '@core/data/tarotGroupContent'

export type NavIcon =
  | 'reading' | 'gift' | 'sun' | 'yesno' | 'calendar' | 'snow' | 'book' | 'layers' | 'grid' | 'link' | 'image'
  | 'compass' | 'globe' | 'help' | 'star' | 'moon' | 'user' | 'yinyang' | 'scale' | 'tag' | 'crown' | 'info'
  | 'mail' | 'handshake' | 'heart' | 'cake' | 'hash'

export interface NavLink {
  label: string
  href: string
  description?: string
  /** Icon key, rendered by src/shell/navIcons.tsx. */
  icon?: NavIcon
  /** Zodiac glyph for western sign links. */
  glyph?: string
}
export interface NavGroup {
  title: string
  links: NavLink[]
}
export interface NavModel {
  home: string
  readingCta: NavLink
  menus: { id: 'tarot' | 'astrology' | 'more'; label: string; groups: NavGroup[] }[]
  /** v1 astrology mega menu: the gold "Premium Horoskope" box (desktop) / button (mobile). */
  astrologyPremium: { title: string; description: string; cta: NavLink }
  footer: { title: string; links: NavLink[] }[]
  legal: NavLink[]
  account: { login: string; dashboard: string; profile: string; partnerDashboard: string }
  labels: Record<string, string>
}

/** Zodiac glyphs in WESTERN_SIGNS order; U+FE0E asks for the text (not emoji) presentation. */
const ZODIAC_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map((g) => `${g}\uFE0E`)

const FIRST_CARD: Record<Locale, string> = {
  de: 'Erste Karte gratis',
  en: 'First card free',
  es: 'Primera carta gratis',
  it: 'Prima carta gratis',
  fr: 'Première carte gratuite',
  tr: 'Ücretsiz ilk kart',
}

/** Labels v1 kept inside the pages themselves (SiteMapPage, AffiliateTerms, CardMeaningsIndex). */
const EXTRA: Record<Locale, { siteMap: string; affiliateTerms: string; cardArticles: string }> = {
  de: { siteMap: 'Seitenübersicht', affiliateTerms: 'Partner-AGB', cardArticles: 'Karten nach Lebensbereich' },
  en: { siteMap: 'Site Map', affiliateTerms: 'Affiliate Terms', cardArticles: 'Cards by Life Area' },
  es: { siteMap: 'Mapa del sitio', affiliateTerms: 'Condiciones para afiliados', cardArticles: 'Cartas por ámbito de la vida' },
  it: { siteMap: 'Mappa del sito', affiliateTerms: 'Condizioni partner', cardArticles: 'Carte per ambito di vita' },
  fr: { siteMap: 'Plan du site', affiliateTerms: 'Conditions d’affiliation', cardArticles: 'Cartes par domaine de vie' },
  tr: { siteMap: 'Site haritası', affiliateTerms: 'Ortaklık koşulları', cardArticles: 'Yaşam alanına göre kartlar' },
}

/**
 * Everything the header, mobile menu and footer link to, built on the server from the
 * route registry so every link is a real, canonical URL. Covers every v1 nav entry
 * (Header, AstrologyMegaMenu, Footer) plus the tools v1 only linked from pages.
 */
export async function buildNavigation(locale: Locale): Promise<NavModel> {
  const [{ t }, withBlog] = await Promise.all([getTranslator(locale), blogLocales()])
  const hasBlog = withBlog.includes(locale)
  const link = (route: Route, label: string, description?: string): NavLink => ({ label, href: href(locale, route), description })
  const ic = (l: NavLink, icon: NavIcon): NavLink => ({ ...l, icon })
  /** A link to a page that exists only in some languages (Rauhnächte: German). */
  const optional = (route: Route, label: string, icon: NavIcon = 'snow'): NavLink[] => {
    const url = hrefOrNull(locale, route)
    return url ? [{ label, href: url, icon }] : []
  }

  const NEW = NEW_PAGE_LABELS[locale]
  const lifePath = lifePathContent(locale).copy
  const tarotGroups: NavGroup[] = [
    {
      title: t('nav.reading'),
      links: [
        ic(link({ key: 'reading' }, t('nav.reading')), 'reading'),
        ic(link({ key: 'firstCard' }, FIRST_CARD[locale]), 'gift'),
        ic(link({ key: 'dailyCard' }, t('nav.dailyCard')), 'sun'),
        ic(link({ key: 'yesNo' }, t('nav.yesNo')), 'yesno'),
        ic(link({ key: 'yearCard' }, t('nav.yearCard')), 'calendar'),
        ic(link({ key: 'birthCard' }, NEW.birthCard), 'cake'),
        ic(link({ key: 'lifePathNumber' }, lifePath.linkLabel), 'hash'),
        ic(link({ key: 'loveTarot' }, NEW.loveTarot), 'heart'),
        ...optional({ key: 'rauhnaechte' }, 'Rauhnächte'),
        ic(link({ key: 'tarotSpreads' }, NEW.spreads), 'grid'),
      ],
    },
    {
      title: t('nav.lexicon'),
      links: [
        ic(link({ key: 'lexicon' }, t('nav.lexicon')), 'book'),
        ic(link({ key: 'tarotGroup', group: 'major' }, TAROT_GROUP_NAMES[locale].major), 'crown'),
        ic(link({ key: 'tarotGroup', group: 'minor' }, TAROT_GROUP_NAMES[locale].minor), 'layers'),
        ic(link({ key: 'guideCards' }, EXTRA[locale].cardArticles), 'grid'),
        ic(link({ key: 'guideCombinations' }, t('nav.combinations')), 'link'),
        ic(link({ key: 'gallery' }, t('nav.gallery')), 'image'),
      ],
    },
    {
      title: t('nav.guide'),
      links: [
        ic(link({ key: 'guide' }, t('nav.guide')), 'compass'),
        ic(link({ key: 'tarotOnline' }, t('nav.tarotOnline')), 'globe'),
        ic(link({ key: 'tarotFree' }, t('nav.tarotFree')), 'gift'),
        ic(link({ key: 'whyUs' }, t('nav.whyUs')), 'star'),
        ic(link({ key: 'faq' }, t('nav.faq')), 'help'),
      ],
    },
  ]

  const astrologyGroups: NavGroup[] = [
    {
      title: t('nav.astrology.horoscopes'),
      links: [
        ic(link({ key: 'horoscopesOverview' }, t('nav.astrology.horoscopesOverview')), 'star'),
        ic(link({ key: 'dailyHoroscopeSign', sign: 'aries' }, t('nav.astrology.dailyHoroscope')), 'sun'),
        ic(link({ key: 'weeklyHoroscopeSign', sign: 'aries' }, t('nav.astrology.weeklyHoroscope')), 'calendar'),
        ic(link({ key: 'moonSigns' }, t('nav.moonSigns')), 'moon'),
        ic(link({ key: 'moonCalendar' }, NEW.moonCalendar), 'calendar'),
        ic(link({ key: 'retrogradePlanets' }, NEW.retrogrades), 'compass'),
        ic(link({ key: 'ascendantCalculator' }, NEW.ascendant), 'star'),
        ic(link({ key: 'astroProfile' }, t('nav.astroProfile'), t('nav.astrology.astroProfileDescription')), 'user'),
        ic(link({ key: 'combinedCompatibility' }, t('nav.astrology.eastWestAnalysis'), t('nav.astrology.eastWestDescription')), 'yinyang'),
      ],
    },
    {
      title: t('nav.astrology.westernSigns'),
      links: [
        ic(link({ key: 'westernSigns' }, t('nav.astrology.allZodiacSigns')), 'star'),
        ...WESTERN_SIGNS.map((sign, i) => ({ ...link({ key: 'westernSign', sign }, WESTERN_SIGN_NAMES[locale][sign]), glyph: ZODIAC_GLYPHS[i] })),
        ic(link({ key: 'zodiacComparison' }, t('nav.astrology.comparison')), 'scale'),
      ],
    },
    {
      title: t('nav.astrology.chineseSigns'),
      links: [
        ic(link({ key: 'chineseHoroscope' }, t('nav.astrology.chineseHoroscope')), 'yinyang'),
        ic(link({ key: 'chineseSigns' }, t('nav.astrology.allChineseSigns')), 'grid'),
        ...CHINESE_SIGNS.map((sign) => link({ key: 'chineseSign', sign }, CHINESE_SIGN_NAMES[locale][sign])),
        ic(link({ key: 'chineseZodiacComparison' }, t('nav.astrology.chineseComparison')), 'scale'),
      ],
    },
  ]

  const moreGroups: NavGroup[] = [
    {
      title: t('nav.more'),
      links: [
        ic(link({ key: 'prices' }, t('nav.prices')), 'tag'),
        ic(link({ key: 'premium' }, t('nav.premium')), 'crown'),
        ic(link({ key: 'about' }, t('nav.about')), 'info'),
        ic(link({ key: 'contact' }, t('nav.contact')), 'mail'),
        ic(link({ key: 'partner' }, t('nav.partner')), 'handshake'),
      ],
    },
  ]

  return {
    home: href(locale, { key: 'home' }),
    readingCta: link({ key: 'reading' }, t('nav.cta')),
    menus: [
      { id: 'tarot', label: 'Tarot', groups: tarotGroups },
      { id: 'astrology', label: t('nav.astrology'), groups: astrologyGroups },
      { id: 'more', label: t('nav.more'), groups: moreGroups },
    ],
    astrologyPremium: {
      title: t('nav.premium'),
      description: t('nav.astrology.premiumDescription'),
      cta: link({ key: 'premium' }, t('nav.astrology.premiumHoroscopes')),
    },
    footer: [
      {
        title: t('footer.platform'),
        links: [
          link({ key: 'home' }, t('nav.home')),
          link({ key: 'reading' }, t('nav.reading')),
          link({ key: 'dailyCard' }, t('nav.dailyCard')),
          link({ key: 'yesNo' }, t('nav.yesNo')),
          link({ key: 'yearCard' }, t('nav.yearCard')),
          link({ key: 'birthCard' }, NEW.birthCard),
          link({ key: 'lifePathNumber' }, lifePath.linkLabel),
          link({ key: 'loveTarot' }, NEW.loveTarot),
          ...optional({ key: 'rauhnaechte' }, 'Rauhnächte'),
          link({ key: 'horoscopesOverview' }, t('nav.astrology.horoscopes')),
          link({ key: 'gallery' }, t('nav.gallery')),
          link({ key: 'prices' }, t('nav.prices')),
          link({ key: 'about' }, t('nav.about')),
        ],
      },
      {
        title: t('footer.resources'),
        links: [
          link({ key: 'guide' }, t('nav.guide')),
          // The blog index only exists in languages with posts.
          ...(hasBlog ? [link({ key: 'blog' }, BLOG_COPY[locale].nav)] : []),
          link({ key: 'tarotOnline' }, t('nav.tarotOnline')),
          link({ key: 'tarotFree' }, t('nav.tarotFree')),
          link({ key: 'lexicon' }, t('nav.lexicon')),
          link({ key: 'guideCombinations' }, t('nav.combinations')),
          link({ key: 'faq' }, t('nav.faq')),
          link({ key: 'moonSigns' }, t('nav.moonSigns')),
          link({ key: 'moonCalendar' }, NEW.moonCalendar),
          link({ key: 'tarotSpreads' }, NEW.spreads),
          link({ key: 'whyUs' }, t('nav.whyUs')),
          link({ key: 'contact' }, t('nav.contact')),
          link({ key: 'partner' }, t('nav.partner')),
        ],
      },
    ],
    legal: [
      link({ key: 'imprint' }, t('footer.imprint')),
      link({ key: 'privacy' }, t('footer.privacy')),
      link({ key: 'accountDeletion' }, t('footer.accountDeletion')),
      link({ key: 'terms' }, t('footer.terms')),
      link({ key: 'affiliateTerms' }, EXTRA[locale].affiliateTerms),
      link({ key: 'disclaimer' }, t('footer.disclaimer')),
      link({ key: 'adsDisclaimer' }, t('footer.adsDisclaimer')),
      link({ key: 'siteMap' }, EXTRA[locale].siteMap),
    ],
    account: {
      login: href(locale, { key: 'login' }),
      dashboard: href(locale, { key: 'dashboard' }),
      profile: href(locale, { key: 'profile' }),
      partnerDashboard: href(locale, { key: 'partnerArea', section: 'dashboard' }),
    },
    labels: {
      login: t('auth.login'),
      logout: t('auth.logout'),
      // v1 header: "Mein Bereich" (dashboard.title), not "Mein Konto".
      myAccount: t('dashboard.title'),
      home: t('nav.home'),
      profile: t('profile.title'),
      partner: t('partner.headerLink'),
      menu: t('nav.toggleMenu'),
      close: t('common.close'),
      themeToggle: t('theme.toggle'),
      themeSystem: t('theme.system'),
      themeLightEnabled: t('theme.lightEnabled'),
      themeDarkEnabled: t('theme.darkEnabled'),
      themeSystemEnabled: t('theme.systemEnabled'),
      newWeeklyImpulse: t('notifications.newWeeklyImpulse'),
      newMonthlyMessage: t('notifications.newMonthlyMessage'),
      themeLight: t('theme.light'),
      themeDark: t('theme.dark'),
      language: 'Sprache / Language',
      cookieSettings: t('cookies.settings'),
      tagline: t('footer.tagline'),
      noAdvice: t('footer.noAdvice'),
      madeIn: `${t('footer.madeWith')} ♥ ${t('footer.madeIn')}`,
      payments: t('footer.payments'),
      copyright: t('footer.copyright'),
      legal: t('footer.legal'),
      skip: locale === 'de' ? 'Zum Inhalt springen' : locale === 'tr' ? 'İçeriğe geç' : 'Skip to content',
    },
  }
}
