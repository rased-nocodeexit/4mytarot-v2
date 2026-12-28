/**
 * <lastmod> for pages whose text lives in the code (translation files, copy modules, Markdown
 * under content/), not in the database. Pure data + functions, no I/O.
 *
 * The rule (Google: lastmod = the last *significant* change to the main content, not the
 * build date): a page's date is the newest editorial release below that touched its text in
 * that language. Releases are added by hand when content really changes — never "today" on
 * every deploy. Layout, tracking, footer or bug fixes are not content releases.
 *
 * Dates come from the git history (commit date of the change that went live).
 */
import type { Locale } from '@/routes/locales'
import type { Spread } from '@/routes/calendar'
import type { TarotGroup } from '@/routes/groups'
import type { Route } from '@/routes/registry'

type Key = Route['key']

/** Client decision: one suit name per language (es "Bastos" instead of "Varas", fr "Deniers" instead of "Pentacles"). */
export const SUIT_NAMES_DATE = '2026-12-13'

/** v2 went live (Next.js rewrite): every page in the code has had its current text since then at the latest. */
export const V2_LAUNCH = '2026-12-07'

/** Lexicon entries: reversed keywords, digit forms of the names, feelings section near the top. */
export const LEXICON_LONGTAIL_DATE = '2026-12-16'

const ALL_LOCALES: readonly Locale[] = ['de', 'en', 'es', 'it', 'fr', 'tr']
const NON_GERMAN: readonly Locale[] = ['en', 'es', 'it', 'fr', 'tr']

interface Release {
  date: string
  locales: readonly Locale[]
  /** Route keys whose main text changed; 'all' = every page of those languages. */
  keys: readonly Key[] | 'all'
  /** Only these groups of the group pages (tarotGroup, guideCombinationsGroup); omitted = every group. */
  groups?: readonly TarotGroup[]
  /** Only these spread pages (key 'spread'); omitted = every spread. */
  spreads?: readonly Spread[]
  note: string
}

/** The spreads added 2026-12-14 (src/features/spreads/logic.ts ADDED_SPREADS). */
const ADDED_SPREAD_PAGES: readonly Spread[] = ['fourElements', 'dreamInterpretation', 'horseshoe', 'chakra', 'shadowWork', 'careerGuidance', 'treeOfLife', 'astroHouses']

export const CONTENT_RELEASES: readonly Release[] = [
  {
    date: '2026-12-08',
    locales: ALL_LOCALES,
    keys: ['home'],
    note: '35035a1 / 827866a / ff6cb1c: home features (monthly message, tips), v1 details, payment FAQ',
  },
  { date: '2026-12-08', locales: ALL_LOCALES, keys: ['birthCard', 'loveTarot'], note: 'cca01bf: new pages' },
  {
    date: '2026-12-08',
    locales: ['de'],
    keys: ['gallery', 'guide', 'guideCards', 'tarotOnline', 'lexicon', 'chineseHoroscope', 'chineseSign', 'westernSign', 'ascendantCalculator', 'spread', 'tarotSpreads', 'horoscopesOverview'],
    note: 'd17093a / 354fbfd: German titles, descriptions and headings from the keyword research',
  },
  { date: '2026-12-08', locales: ALL_LOCALES, keys: ['moonCalendar', 'moonCalendarYear', 'moonCalendarMonth', 'fullMoon'], note: 'd34fa93: moon calendar year pages and next full moon' },
  { date: '2026-12-08', locales: ['de'], keys: ['rauhnaechte'], note: '0115b8f: Rauhnächte dates, 13 wishes, Switzerland, FAQ' },
  { date: '2026-12-08', locales: ALL_LOCALES, keys: ['spread', 'tarotSpreads'], note: '0115b8f: new Neujahrslegung spread' },
  { date: '2026-12-09', locales: NON_GERMAN, keys: 'all', note: '3463769: native-speaker translation review of every page' },
  { date: '2026-12-09', locales: ['de'], keys: ['privacy', 'terms', 'disclaimer'], note: '3463769: informal "du" in the legal texts' },
  { date: '2026-12-09', locales: ALL_LOCALES, keys: ['zodiacComparison', 'westernSign'], note: '677721d: 12 × 12 compatibility table, sign-page compatibility heading' },
  { date: '2026-12-09', locales: ['de'], keys: ['lifePathNumber'], note: 'feb06a9: new Lebenszahl calculator' },
  { date: '2026-12-09', locales: ['de'], keys: ['chineseHoroscope'], note: '448e302 / 3853ccd: Chinese New Year table, Year of the Fire Goat' },
  { date: '2026-12-09', locales: NON_GERMAN, keys: ['chineseHoroscope', 'chineseZodiacComparison'], note: '9cdf69e: Chinese zodiac result texts rewritten' },
  { date: '2026-12-12', locales: ALL_LOCALES, keys: ['guideCombinations', 'guideCombinationsGroup'], note: 'combinations split into a hub and five group pages (page weight)' },
  { date: '2026-12-12', locales: NON_GERMAN, keys: ['lifePathNumber'], note: 'life path number calculator in en, es, it, fr, tr' },
  { date: '2026-12-13', locales: ALL_LOCALES, keys: ['privacy', 'terms', 'disclaimer', 'imprint'], note: 'complete legal documents in all six languages (privacy: providers incl. GA4 via GTM and OpenAI pixel / Conversions API; terms: place of jurisdiction)' },
  // The monthly pages themselves are dated by their issue (MonthlyIssue.modified, see data.ts).
  { date: '2026-12-12', locales: NON_GERMAN, keys: ['horoscopesOverview'], note: 'seo/monthly-i18n: monthly horoscope section on the horoscope hub' },
  // The yearly pages themselves are dated by their texts (YearlyTexts.modified, see data.ts).
  { date: '2026-12-14', locales: NON_GERMAN, keys: ['horoscopesOverview'], note: 'seo/yearly-2027-i18n: yearly horoscope 2027 section on the horoscope hub' },
  // The Chinese animal pages themselves are dated by their 2027 texts (Chinese2027Texts.modified, see data.ts).
  {
    date: '2026-12-14',
    locales: ALL_LOCALES,
    keys: ['chineseHoroscope'],
    note: 'seo/chinese-2027: hub H1 and title with 2027 / Fire Goat; en, es, fr, it, tr: New Year 2027 section with local times, year table 1930–2031, grammatical year heading',
  },
  // content/suit-names: one suit name per language ("Bastos" in Spanish, "Deniers" in French). Only the
  // pages whose main content lists the renamed cards or explains the suit; the card pages themselves
  // (lexicon entries, card articles, guides) are dated in SUIT_NAME_PAGES below.
  {
    date: SUIT_NAMES_DATE,
    locales: ['es', 'fr'],
    keys: ['gallery', 'lexicon', 'guideCards', 'guideCombinations', 'siteMap'],
    note: 'content/suit-names: card lists show "… de Bastos" (es) / "… de Deniers" (fr)',
  },
  { date: SUIT_NAMES_DATE, locales: ['es'], keys: ['tarotGroup', 'guideCombinationsGroup'], groups: ['wands', 'minor', 'court'], note: 'content/suit-names: Bastos cards and suit text' },
  { date: SUIT_NAMES_DATE, locales: ['fr'], keys: ['tarotGroup', 'guideCombinationsGroup'], groups: ['pentacles', 'minor', 'court'], note: 'content/suit-names: Deniers cards and suit text' },
  { date: SUIT_NAMES_DATE, locales: ['es', 'fr'], keys: ['dailyCard'], note: 'content/suit-names: content/pages/<lang>/tageskarte.md' },
  { date: SUIT_NAMES_DATE, locales: ['fr'], keys: ['reading'], note: 'content/suit-names: content/pages/fr/legung.md' },
  {
    date: '2026-12-14',
    locales: NON_GERMAN,
    keys: ['westernSign'],
    note: 'seo/sign-profiles: long sign profiles (content/pages/<lang>/zodiac-<sign>.md), keyword H1, own title and description',
  },
  // feature/new-spreads: eight new spreads, live in German and English on 2026-12-14 and in the other
  // four languages on 2026-12-15 (a draft language is noindex and not in the sitemap until its release).
  {
    date: '2026-12-14',
    locales: ['de', 'en'],
    keys: ['spread'],
    spreads: ADDED_SPREAD_PAGES,
    note: 'feature/new-spreads: new spread pages (four elements, dream, horseshoe, chakra, shadow work, career, tree of life, astrological houses)',
  },
  {
    date: '2026-12-15',
    locales: ['es', 'fr'],
    keys: ['spread'],
    spreads: ADDED_SPREAD_PAGES,
    note: 'content/spreads-es-fr: Spanish and French copy of the eight new spread pages, drafts go live',
  },
  {
    date: '2026-12-15',
    locales: ['it', 'tr'],
    keys: ['spread'],
    spreads: ADDED_SPREAD_PAGES,
    note: 'content/spreads-it-tr: Italian and Turkish copy of the eight new spread pages, drafts go live',
  },
  {
    date: '2026-12-14',
    locales: ALL_LOCALES,
    keys: ['tarotSpreads'],
    note: 'feature/new-spreads: overview of every spread and tarot tool with category filter, eight new spreads',
  },
  {
    date: LEXICON_LONGTAIL_DATE,
    locales: ALL_LOCALES,
    keys: ['lexiconEntry'],
    note: 'seo/card-longtail: reversed keywords on every entry, digit and other names, feelings section (new texts: 67 Turkish, 2 French)',
  },
  {
    date: '2026-12-16',
    locales: ALL_LOCALES,
    keys: ['home', 'tarotOnline', 'yearCard'],
    note: 'seo/head-term-draw: instant three-card draw, title, h1, intro and FAQ for the head searches (tarotOnline); title and h1 for the breadth of the site (home); numbered cards, worked example and possible cards of the year (yearCard)',
  },
  { date: '2026-12-16', locales: ['de'], keys: ['tarotFree'], note: 'seo/head-term-draw: title and description ask what is free (no longer "Kartenlegen online gratis")' },
  { date: '2026-12-17', locales: ALL_LOCALES, keys: ['accountDeletion'], note: 'feature/app-m2: new page on deleting the account and its data (Google Play requirement)' },
  {
    date: '2026-12-20',
    locales: ALL_LOCALES,
    keys: ['yearCard'],
    note: 'seo/year-card-yesno: calculation path, reflection questions and an example in the result; method section (numbering, why other calculators differ)',
  },
  { date: '2026-12-20', locales: ALL_LOCALES, keys: ['yesNo', 'lexiconEntry'], note: 'seo/year-card-yesno: a reason of its own for each of the 78 cards (draw result, yes/no section of the lexicon entry)' },
  { date: '2026-12-24', locales: ALL_LOCALES, keys: ['yesNo'], note: 'feat/seo-tracking: the reason of each of the 78 cards in the page list' },
  { date: '2026-12-24', locales: ['es', 'it', 'fr'], keys: ['birthCard'], note: 'feat/seo-tracking: title, h1 and lead with "arcano" / "arcane"' },
  {
    date: '2026-12-25',
    locales: ALL_LOCALES,
    keys: ['home', 'tarotOnline', 'yearCard', 'lifePathNumber'],
    note: 'feat/seo-season: seasonal links (home); worked three-card example (tarotOnline); love, work and pitfall of each of the 22 cards (yearCard); personal year with its nine numbers (lifePathNumber)',
  },
  { date: '2026-12-25', locales: ['de'], keys: ['tarotFree'], note: 'feat/seo-season: "Kartenlegen" moved to tarotOnline, this page only answers free or Premium' },
  {
    date: '2026-12-26',
    locales: ALL_LOCALES,
    keys: ['moonCalendar', 'moonCalendarYear', 'moonCalendarMonth', 'lifePathNumber'],
    note: 'feat/seo-keywords: hair-cutting days by the Moon (moon calendar), personal year calculator (lifePathNumber)',
  },
  { date: '2026-12-26', locales: ['de'], keys: ['rauhnaechte'], note: 'feat/seo-keywords: heading, lead and FAQ on drawing the cards online / as an oracle' },
  { date: '2026-12-26', locales: ['de'], keys: ['spread'], spreads: ['newYear'], note: 'feat/seo-keywords: "Silvester-Orakel" and "Jahreslegung" named in the text' },
  {
    date: '2026-12-28',
    locales: ALL_LOCALES,
    keys: ['yearCard', 'moonCalendarYear'],
    note: 'seo-dec28: year card: picture, course of the year, chance, questions and example for all 22 cards; moon calendar of a year as PDF and iCal',
  },
  {
    date: '2026-12-28',
    locales: ['tr'],
    keys: ['moonCalendar', 'moonCalendarMonth', 'fullMoon', 'moonSigns'],
    note: 'seo-dec28: dates and times in Turkish time (UTC+3) instead of Swiss time; corrected Turkish texts',
  },
  {
    date: '2026-12-28',
    locales: ALL_LOCALES,
    keys: ['westernSigns', 'chineseSigns'],
    note: 'seo-improve: sign finder and sign changes by month, birth-year calculator on the Chinese overview',
  },
  {
    date: '2026-12-28',
    locales: ALL_LOCALES,
    keys: ['moonSigns', 'horoscopesOverview'],
    note: 'seo-improve: long explainers in the five languages that had none; German ones corrected (AI-written daily texts, moon sign calculator)',
  },
]

/** Markdown long-form texts (content/cards, content/guides) by language: last content change. */
export const LONGFORM_MODIFIED: Record<'cards' | 'guides', Record<Locale, string>> = {
  // de cards: d17093a titles/descriptions; other languages: 3463769 translation review.
  cards: { de: '2026-12-08', en: '2026-12-09', es: '2026-12-09', it: '2026-12-09', fr: '2026-12-09', tr: '2026-12-09' },
  guides: { de: V2_LAUNCH, en: '2026-12-09', es: '2026-12-09', it: '2026-12-09', fr: '2026-12-09', tr: '2026-12-09' },
}

/** The newer of two ISO dates (YYYY-MM-DD…); undefined values are ignored. */
export function newestDate(...dates: (string | undefined | null)[]): string | undefined {
  let best: string | undefined
  for (const d of dates) if (d && (!best || d.slice(0, 10) > best.slice(0, 10))) best = d.slice(0, 10)
  return best
}

/** Last significant change of a code-based page in one language (never earlier than the v2 launch). */
export function codeContentModified(route: Pick<Route, 'key'> & { group?: TarotGroup; spread?: Spread }, locale: Locale): string {
  let date = V2_LAUNCH
  for (const r of CONTENT_RELEASES) {
    if (!r.locales.includes(locale)) continue
    if (r.keys !== 'all' && !r.keys.includes(route.key)) continue
    if (r.groups && !(route.group && r.groups.includes(route.group))) continue
    if (r.spreads && !(route.spread && r.spreads.includes(route.spread))) continue
    if (r.date > date) date = r.date
  }
  return date
}

/**
 * Database pages (lexicon entries, card articles, guides) whose visible text changed through the
 * code: the card name from src/core/data/tarotTranslations, the Markdown under content/ or the
 * read-time suit-name normalisation (src/core/utils/suitNames.ts). Listed page by page, never a
 * whole language. Reviewed rewrites (content/article-fixes) carry their own `modified` date.
 */
interface PageRelease {
  date: string
  locale: Locale
  /** Lexicon entries by card id (H1 = card name, plus content/cards/<lang>/<card>.md). */
  lexicon?: readonly number[]
  /** All four card articles of these card ids (title, H1 and text carry the card name). */
  articles?: readonly number[]
  /** Guides by slug (content/guides/<lang>/<slug>.md). */
  guides?: readonly string[]
  note: string
}

const idRange = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
/** Card ids of the wands (22–35) and pentacles (64–77) suits. */
export const WANDS_IDS: readonly number[] = idRange(22, 35)
export const PENTACLES_IDS: readonly number[] = idRange(64, 77)

export const SUIT_NAME_PAGES: readonly PageRelease[] = [
  {
    date: SUIT_NAMES_DATE,
    locale: 'es',
    // The 14 Bastos cards, plus Strength (8), Ten of Cups (45), Knight of Swords (61) and Knight of
    // Pentacles (75), whose deep dives name a Bastos card.
    lexicon: [...WANDS_IDS, 8, 45, 61, 75],
    articles: WANDS_IDS,
    guides: ['erste-legung-tipps', 'intuitiv-vs-reflektiv', 'tarot-als-entscheidungshilfe', 'tarot-fuer-anfaenger', 'was-ist-tarot'],
    note: 'content/suit-names: Varas → Bastos',
  },
  {
    date: SUIT_NAMES_DATE,
    locale: 'fr',
    // The 14 Deniers cards, plus The Magician (1), whose deep dive names the suit.
    lexicon: [...PENTACLES_IDS, 1],
    articles: PENTACLES_IDS,
    guides: ['erste-legung-tipps', 'tarot-als-entscheidungshilfe', 'tarot-fuer-anfaenger', 'was-ist-tarot'],
    note: 'content/suit-names: Pentacles → Deniers',
  },
]

/** Guides whose Markdown under content/guides changed for one page only (not the whole language). */
export const GUIDE_TEXT_PAGES: readonly PageRelease[] = ALL_LOCALES.map((locale) => ({
  date: '2026-12-20',
  locale,
  guides: ['tarot-fuer-anfaenger'],
  note: 'seo/year-card-yesno: link to the year card calculator in the daily-card step',
}))

function pageModified(locale: Locale, hit: (r: PageRelease) => boolean | undefined): string | undefined {
  return newestDate(...[...SUIT_NAME_PAGES, ...GUIDE_TEXT_PAGES].filter((r) => r.locale === locale && hit(r)).map((r) => r.date))
}

/** Last code-side change of one lexicon entry, if any. */
export const lexiconPageModified = (locale: Locale, cardId: number) => pageModified(locale, (r) => r.lexicon?.includes(cardId))
/**
 * Last change of one lexicon entry's page: the database row, the card's deep dive, the content
 * releases of the entry pages and single-card changes. Used by the sitemap and by the page itself
 * (visible date, JSON-LD), so both say the same.
 */
export const lexiconEntryModified = (locale: Locale, cardId: number, dbUpdated?: string): string =>
  newestDate(dbUpdated, LONGFORM_MODIFIED.cards[locale], codeContentModified({ key: 'lexiconEntry' }, locale), lexiconPageModified(locale, cardId))!
/** Last code-side change of one card's four articles, if any. */
export const articlePageModified = (locale: Locale, cardId: number) => pageModified(locale, (r) => r.articles?.includes(cardId))
/** Last code-side change of one guide, if any. */
export const guidePageModified = (locale: Locale, slug: string) => pageModified(locale, (r) => r.guides?.includes(slug))
