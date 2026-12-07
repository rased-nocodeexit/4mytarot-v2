/**
 * UNUSED, AND IT HAS DRIFTED — do not wire this up without reconciling it first.
 *
 * Nothing imports this module. The sitemap Google actually reads is built by the Supabase
 * edge function (supabase/functions/sitemap/index.ts), and the lexicon half of it comes
 * from the `slug` column of the tarot_lexicon table — a stored value, not a computed one.
 * generateLexiconUrls() below re-derives the slug from the local card tables instead, and
 * the two no longer agree. Two French examples, checked against the live sitemap:
 *
 *     published            this file emits
 *     le-bateleur          le-magicien        (the card was renamed here, not in the DB)
 *     l-etoile             letoile            (apostrophe handling differs)
 *
 * So every URL this produces for French is a 404 or a redirect. It is left in place rather
 * than deleted because the route/article halves may still be a useful reference, but
 * anything that needs real lexicon URLs must read them from the database — or, offline,
 * from the pre-rendered pages in dist/, which is what
 * src/components/home/ContentDiscoverySection.test.ts does.
 */

import { articleConfigs } from '../data/ratgeberArticles'
import { getCardTranslation } from '../data/tarotTranslations'
import {
  Language,
  ROUTE_MAPPINGS,
  RouteKey,
  SUPPORTED_LANGUAGES,
} from '../i18n/types'

export interface SitemapUrl {
  loc: string
  lastmod: string
  alternates: Record<Language, string>
}

import { APP_CONFIG } from '../config/app'

const BASE_URL = APP_CONFIG.PRODUCTION_DOMAIN

// Note: changefreq and priority tags removed as Google ignores them and they cause Search Console warnings

export function getLocalizedUrl(lang: Language, routeKey: RouteKey): string {
  const path = ROUTE_MAPPINGS[lang][routeKey]
  return `${BASE_URL}/${lang}${path ? `/${path}` : ''}`
}

// Get localized guide path for article URLs
function getLocalizedGuidePath(lang: Language): string {
  return ROUTE_MAPPINGS[lang].guide
}

// Generate URLs for Ratgeber articles — DE only since slugs are not localized
function generateArticleUrls(): SitemapUrl[] {
  const urls: SitemapUrl[] = []
  const today = new Date().toISOString().split('T')[0]

  for (const article of articleConfigs) {
    // Generate alternates for all languages (hreflang still points to all versions)
    const alternates: Record<Language, string> = {} as Record<Language, string>
    for (const lang of SUPPORTED_LANGUAGES) {
      const guidePath = getLocalizedGuidePath(lang)
      alternates[lang] = `${BASE_URL}/${lang}/${guidePath}/${article.slug}`
    }

    // Only create a URL entry for DE (slugs are not localized)
    const guidePath = getLocalizedGuidePath('de')
    urls.push({
      loc: `${BASE_URL}/de/${guidePath}/${article.slug}`,
      lastmod: today,
      alternates,
    })
  }

  return urls
}

// Routes that only exist as dynamic routes (no index page)
// dailyHoroscope and weeklyHoroscope require :sign parameter, no standalone index page
const DYNAMIC_ONLY_ROUTES: RouteKey[] = ['dailyHoroscope', 'weeklyHoroscope']

// Protected/private routes that should not be in sitemap (require auth or have no SEO value)
const EXCLUDED_ROUTES: RouteKey[] = [
  'login', // Auth page
  'profile', // Protected area
  'dashboard', // Protected area
  'myReadings', // Protected area
  'checkoutSuccess', // Post-payment page
  'resetPassword', // Auth page
  'astroProfile', // Protected area
  'moonSigns', // Protected area
]

// Generate main sitemap URLs (static routes + ratgeber articles)
export function generateMainSitemapUrls(): SitemapUrl[] {
  const urls: SitemapUrl[] = []
  const today = new Date().toISOString().split('T')[0]

  // Get all route keys from German (reference language)
  const routeKeys = Object.keys(ROUTE_MAPPINGS.de) as RouteKey[]

  // For each route, create entries for each language
  for (const routeKey of routeKeys) {
    // Skip dynamic-only routes that have no standalone index page
    if (DYNAMIC_ONLY_ROUTES.includes(routeKey)) continue
    // Skip protected/private routes
    if (EXCLUDED_ROUTES.includes(routeKey)) continue

    // Generate alternates for all languages
    const alternates: Record<Language, string> = {} as Record<Language, string>
    for (const lang of SUPPORTED_LANGUAGES) {
      alternates[lang] = getLocalizedUrl(lang, routeKey)
    }

    // Create a URL entry for each language version
    for (const lang of SUPPORTED_LANGUAGES) {
      urls.push({
        loc: getLocalizedUrl(lang, routeKey),
        lastmod: today,
        alternates,
      })
    }
  }

  // Add all Ratgeber article URLs (including E-E-A-T articles)
  urls.push(...generateArticleUrls())

  return urls
}

// Legacy function - generates all URLs combined
export function generateSitemapUrls(): SitemapUrl[] {
  return [
    ...generateMainSitemapUrls(),
    ...generateLexiconUrls(),
    ...generateCardSeoArticleUrls(),
  ]
}

// Helper to create URL-safe slugs from card names
function createSlug(name: string): string {
  return (
    name
      .toLowerCase()
      // German
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      // French/Italian/Spanish accents
      .replace(/[éèêë]/g, 'e')
      .replace(/[àâá]/g, 'a')
      .replace(/[ôòó]/g, 'o')
      .replace(/[ùûú]/g, 'u')
      .replace(/[îï]/g, 'i')
      .replace(/ç/g, 'c')
      .replace(/ñ/g, 'n')
      // Turkish
      .replace(/ğ/g, 'g')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/\u0307/g, '') // Remove combining dot above (from İ.toLowerCase())
      // Strip apostrophes, normalize
      .replace(/[''ʼ']/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  )
}

// Lexicon path mapping per language
const LEXICON_PATHS: Record<Language, string> = {
  de: 'lexikon',
  en: 'lexicon',
  es: 'lexico',
  it: 'lessico',
  fr: 'lexique',
  tr: 'sozluk',
}

function getLexiconSlug(cardName: string): string {
  return `${createSlug(cardName)}-tarot-lexikon`
}

// Generate URLs for all 78 lexicon entries across all languages
export function generateLexiconUrls(): SitemapUrl[] {
  const urls: SitemapUrl[] = []
  const today = new Date().toISOString().split('T')[0]

  // Generate URLs for all 78 cards (0-77)
  for (let cardId = 0; cardId <= 77; cardId++) {
    // Generate alternates for all languages
    const alternates: Record<Language, string> = {} as Record<Language, string>

    for (const lang of SUPPORTED_LANGUAGES) {
      const cardTranslation = getCardTranslation(cardId, lang)
      const slug = getLexiconSlug(cardTranslation.name)
      alternates[lang] = `${BASE_URL}/${lang}/${LEXICON_PATHS[lang]}/${slug}`
    }

    // Create a URL entry for each language version
    for (const lang of SUPPORTED_LANGUAGES) {
      urls.push({
        loc: alternates[lang],
        lastmod: today,
        alternates,
      })
    }
  }

  return urls
}

// SEO article contexts
const SEO_CONTEXTS = ['love', 'career', 'spirituality', 'decision'] as const
type SeoContext = (typeof SEO_CONTEXTS)[number]

// Context name translations for slug generation
const CONTEXT_SLUG_PARTS: Record<Language, Record<SeoContext, string>> = {
  de: {
    love: 'liebe',
    career: 'beruf',
    spirituality: 'spiritualitaet',
    decision: 'entscheidung',
  },
  en: {
    love: 'love',
    career: 'career',
    spirituality: 'spirituality',
    decision: 'decision',
  },
  es: {
    love: 'amor',
    career: 'carrera',
    spirituality: 'espiritualidad',
    decision: 'decision',
  },
  it: {
    love: 'amore',
    career: 'carriera',
    spirituality: 'spiritualita',
    decision: 'decisione',
  },
  fr: {
    love: 'amour',
    career: 'carriere',
    spirituality: 'spiritualite',
    decision: 'decision',
  },
  tr: {
    love: 'ask',
    career: 'kariyer',
    spirituality: 'maneviyat',
    decision: 'karar',
  },
}

// Localized "tarot" word for slugs
const TAROT_WORD: Record<Language, string> = {
  de: 'tarot',
  en: 'tarot',
  es: 'tarot',
  it: 'tarocchi',
  fr: 'tarot',
  tr: 'tarot',
}

// Guide/cards path mapping per language
const GUIDE_CARDS_PATHS: Record<Language, string> = {
  de: 'ratgeber/karten',
  en: 'guide/cards',
  es: 'guia/cartas',
  it: 'guida/carte',
  fr: 'guide/cartes',
  tr: 'rehber/kartlar',
}

// Generate URLs for all SEO articles (78 cards × 4 contexts × 6 languages)
export function generateCardSeoArticleUrls(): SitemapUrl[] {
  const urls: SitemapUrl[] = []
  const today = new Date().toISOString().split('T')[0]

  // Generate URLs for all 78 cards across all contexts
  for (let cardId = 0; cardId <= 77; cardId++) {
    for (const context of SEO_CONTEXTS) {
      // Generate alternates for all languages
      const alternates: Record<Language, string> = {} as Record<
        Language,
        string
      >

      for (const lang of SUPPORTED_LANGUAGES) {
        const cardTranslation = getCardTranslation(cardId, lang)
        const cardSlug = createSlug(cardTranslation.name)
        const tarotWord = TAROT_WORD[lang]
        const contextSlug = CONTEXT_SLUG_PARTS[lang][context]
        // Pattern: [card-name]-tarot-[context] e.g. "der-tod-tarot-liebe"
        const fullSlug = `${cardSlug}-${tarotWord}-${contextSlug}`
        alternates[lang] =
          `${BASE_URL}/${lang}/${GUIDE_CARDS_PATHS[lang]}/${fullSlug}`
      }

      // Create a URL entry for each language version
      for (const lang of SUPPORTED_LANGUAGES) {
        urls.push({
          loc: alternates[lang],
          lastmod: today,
          alternates,
        })
      }
    }
  }

  return urls
}

// Helper to convert URLs to XML format
function urlsToXml(urls: SitemapUrl[]): string {
  const urlEntries = urls
    .map((url) => {
      const xhtmlLinks = SUPPORTED_LANGUAGES.map(
        (lang) =>
          `    <xhtml:link rel="alternate" hreflang="${lang}" href="${url.alternates[lang]}" />`
      ).join('\n')

      // Add x-default pointing to German version
      const xDefaultLink = `    <xhtml:link rel="alternate" hreflang="x-default" href="${url.alternates.de}" />`

      return `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
${xhtmlLinks}
${xDefaultLink}
  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries}
</urlset>`
}

// Generate the main sitemap (static routes + ratgeber articles) ~200 URLs
export function generateMainSitemapXml(): string {
  return urlsToXml(generateMainSitemapUrls())
}

// Generate the lexicon sitemap (78 cards × 6 languages) = 468 URLs
export function generateLexiconSitemapXml(): string {
  return urlsToXml(generateLexiconUrls())
}

// Generate the SEO articles sitemap (78 cards × 4 contexts × 6 languages) = 1,872 URLs
export function generateSeoArticlesSitemapXml(): string {
  return urlsToXml(generateCardSeoArticleUrls())
}

// Legacy function - generates complete sitemap with all URLs
export function generateSitemapXml(): string {
  return urlsToXml(generateSitemapUrls())
}

// Generate sitemap index referencing all sub-sitemaps
export function generateSitemapIndex(): string {
  const today = new Date().toISOString().split('T')[0]

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${BASE_URL}/sitemap-main.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-lexikon.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-seo-articles.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>`
}

// Summary of sitemap structure
export interface SitemapSummary {
  mainUrls: number
  lexikonUrls: number
  seoArticleUrls: number
  totalUrls: number
}

export function getSitemapSummary(): SitemapSummary {
  const mainUrls = generateMainSitemapUrls().length
  const lexikonUrls = generateLexiconUrls().length
  const seoArticleUrls = generateCardSeoArticleUrls().length

  return {
    mainUrls,
    lexikonUrls,
    seoArticleUrls,
    totalUrls: mainUrls + lexikonUrls + seoArticleUrls,
  }
}
