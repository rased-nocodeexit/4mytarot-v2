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
import type { Route } from '@/routes/registry'

type Key = Route['key']

/** v2 went live (Next.js rewrite): every page in the code has had its current text since then at the latest. */
export const V2_LAUNCH = '2026-12-07'

const ALL_LOCALES: readonly Locale[] = ['de', 'en', 'es', 'it', 'fr', 'tr']
const NON_GERMAN: readonly Locale[] = ['en', 'es', 'it', 'fr', 'tr']

interface Release {
  date: string
  locales: readonly Locale[]
  /** Route keys whose main text changed; 'all' = every page of those languages. */
  keys: readonly Key[] | 'all'
  note: string
}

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
export function codeContentModified(route: Pick<Route, 'key'>, locale: Locale): string {
  let date = V2_LAUNCH
  for (const r of CONTENT_RELEASES) {
    if (!r.locales.includes(locale)) continue
    if (r.keys !== 'all' && !r.keys.includes(route.key)) continue
    if (r.date > date) date = r.date
  }
  return date
}
