/**
 * Slugs of the calendar and spread pages (new in v2, from the competitor analysis):
 *   /de/mondkalender/dezember-2026/       moon calendar month (localised month name + year)
 *   /de/ruecklaeufige-planeten/2027/      retrograde planets of a year
 *   /de/legesysteme/keltisches-kreuz/     one tarot spread (the reading tool's layouts)
 * Slugs are lowercase ASCII, like every URL of the site.
 */
import type { Locale } from './locales'

export const MONTH_SLUGS: Record<Locale, readonly string[]> = {
  de: ['januar', 'februar', 'maerz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'],
  en: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  fr: ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'],
  tr: ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'],
}

/** Years the calendar URLs answer for (older/newer years are a 404). */
export const CALENDAR_YEAR_MIN = 2024
export const CALENDAR_YEAR_MAX = 2035

export const isCalendarYear = (year: number) => Number.isInteger(year) && year >= CALENDAR_YEAR_MIN && year <= CALENDAR_YEAR_MAX

/**
 * Every calendar year, for the route list. Year and month pages are indexable only around the
 * current year (src/features/sitemap/policy.ts: isCalendarYearIndexable, isCalendarMonthIndexable),
 * the others are noindex, follow.
 */
export const calendarYears = (): number[] => Array.from({ length: CALENDAR_YEAR_MAX - CALENDAR_YEAR_MIN + 1 }, (_, i) => CALENDAR_YEAR_MIN + i)

/**
 * The current and the next calendar year, prerendered at build time. Pages of the other years
 * render on their first request and are cached after that.
 */
export function featuredCalendarYears(now = new Date()): number[] {
  const y = now.getUTCFullYear()
  return [y, y + 1].filter(isCalendarYear)
}

export const monthSlug = (locale: Locale, year: number, month: number) => `${MONTH_SLUGS[locale][month - 1]}-${year}`

/** "dezember-2026" → { year: 2026, month: 12 }, or null. */
export function parseMonthSlug(locale: Locale, slug: string): { year: number; month: number } | null {
  const m = /^([a-z]+)-(\d{4})$/.exec(slug)
  if (!m) return null
  const index = MONTH_SLUGS[locale].indexOf(m[1])
  const year = Number(m[2])
  return index >= 0 && isCalendarYear(year) ? { year, month: index + 1 } : null
}

/**
 * The reading tool's layouts (src/features/reading/logic.ts LayoutType), each with a page, plus
 * spreads the tool does not lay (newYear: twelve month cards and a motto card, drawn on its page).
 */
export const SPREADS = [
  'basic',
  'loveCross',
  'celticCross',
  'celticCross10',
  'decisionMirror',
  'newYear',
  // Added 2026-12-14 (pages written in de and en first; see src/features/spreads/addedCopy).
  'fourElements',
  'dreamInterpretation',
  'horseshoe',
  'chakra',
  'shadowWork',
  'careerGuidance',
  'treeOfLife',
  'astroHouses',
] as const
export type Spread = (typeof SPREADS)[number]

export const SPREAD_SLUGS: Record<Locale, Record<Spread, string>> = {
  de: {
    basic: 'drei-karten',
    loveCross: 'liebeskreuz',
    celticCross: 'keltisches-kreuz',
    celticCross10: 'keltisches-kreuz-10-karten',
    decisionMirror: 'entscheidungsspiegel',
    newYear: 'neujahrslegung',
    fourElements: 'vier-elemente-legung',
    dreamInterpretation: 'traumdeutung-tarot',
    horseshoe: 'hufeisen-legung',
    chakra: 'chakra-legung',
    shadowWork: 'schattenarbeit-legung',
    careerGuidance: 'karriere-legung',
    treeOfLife: 'lebensbaum-legung',
    astroHouses: 'astrologische-haeuser-legung',
  },
  en: {
    basic: 'three-card-spread',
    loveCross: 'love-cross',
    celticCross: 'celtic-cross',
    celticCross10: 'celtic-cross-10-cards',
    decisionMirror: 'decision-mirror',
    newYear: 'new-year-spread',
    fourElements: 'four-elements-spread',
    dreamInterpretation: 'dream-tarot-spread',
    horseshoe: 'horseshoe-spread',
    chakra: 'chakra-spread',
    shadowWork: 'shadow-work-spread',
    careerGuidance: 'career-spread',
    treeOfLife: 'tree-of-life-spread',
    astroHouses: 'astrological-houses-spread',
  },
  es: {
    basic: 'tres-cartas',
    loveCross: 'cruz-del-amor',
    celticCross: 'cruz-celta',
    celticCross10: 'cruz-celta-10-cartas',
    decisionMirror: 'espejo-de-decision',
    newYear: 'tirada-de-ano-nuevo',
    fourElements: 'tirada-de-los-cuatro-elementos',
    dreamInterpretation: 'interpretacion-de-suenos-tarot',
    horseshoe: 'tirada-de-herradura',
    chakra: 'tirada-de-chakras',
    shadowWork: 'tirada-trabajo-de-sombra',
    careerGuidance: 'tirada-del-trabajo',
    treeOfLife: 'tirada-arbol-de-la-vida',
    astroHouses: 'tirada-casas-astrologicas',
  },
  it: {
    basic: 'tre-carte',
    loveCross: 'croce-dell-amore',
    celticCross: 'croce-celtica',
    celticCross10: 'croce-celtica-10-carte',
    decisionMirror: 'specchio-della-decisione',
    newYear: 'stesa-di-capodanno',
    fourElements: 'stesa-dei-quattro-elementi',
    dreamInterpretation: 'interpretazione-dei-sogni-tarocchi',
    horseshoe: 'stesa-a-ferro-di-cavallo',
    chakra: 'stesa-dei-chakra',
    shadowWork: 'stesa-lavoro-sull-ombra',
    careerGuidance: 'stesa-del-lavoro',
    treeOfLife: 'stesa-albero-della-vita',
    astroHouses: 'stesa-case-astrologiche',
  },
  fr: {
    basic: 'trois-cartes',
    loveCross: 'croix-de-l-amour',
    celticCross: 'croix-celtique',
    celticCross10: 'croix-celtique-10-cartes',
    decisionMirror: 'miroir-de-decision',
    newYear: 'tirage-du-nouvel-an',
    fourElements: 'tirage-des-quatre-elements',
    dreamInterpretation: 'interpretation-des-reves-tarot',
    horseshoe: 'tirage-en-fer-a-cheval',
    chakra: 'tirage-des-chakras',
    shadowWork: 'tirage-travail-de-l-ombre',
    careerGuidance: 'tirage-travail',
    treeOfLife: 'tirage-arbre-de-vie',
    astroHouses: 'tirage-maisons-astrologiques',
  },
  tr: {
    basic: 'uc-kart',
    loveCross: 'ask-acilimi',
    celticCross: 'kelt-haci',
    celticCross10: 'kelt-haci-10-kart',
    decisionMirror: 'karar-aynasi',
    newYear: 'yilbasi-acilimi',
    fourElements: 'dort-element-acilimi',
    dreamInterpretation: 'tarot-ile-ruya-tabiri',
    horseshoe: 'at-nali-acilimi',
    chakra: 'cakra-acilimi',
    shadowWork: 'golge-calismasi-acilimi',
    careerGuidance: 'kariyer-acilimi',
    treeOfLife: 'hayat-agaci-acilimi',
    astroHouses: 'astrolojik-evler-acilimi',
  },
}

export const spreadFromSlug = (locale: Locale, slug: string): Spread | null =>
  (Object.entries(SPREAD_SLUGS[locale]) as [Spread, string][]).find(([, s]) => s === slug)?.[0] ?? null
