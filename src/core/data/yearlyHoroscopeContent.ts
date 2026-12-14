/**
 * Written texts of the yearly horoscopes (/de/horoskope/2027/…, /en/horoscopes/2027/… and the
 * other languages of src/routes/yearly.ts), one file per language and year in ./yearlyHoroscope/.
 * The non-German texts are written natively for their market from the same computed sky and the
 * same dates as the German one, not translated word for word. The key dates on the pages are computed (src/features/astro/yearly);
 * these texts interpret them per sign and name only transits that the computation confirms
 * (src/features/astro/yearly/content.test.ts checks the dates they quote).
 *
 * A year exists in a language only when its file is listed here AND the year is enabled in
 * src/routes/yearly.ts.
 */
import type { Language } from '../i18n/types'
import type { ZodiacKey } from '../lib/astroDay'
import { DE_2027 } from './yearlyHoroscope/de-2027'
import { EN_2027 } from './yearlyHoroscope/en-2027'
import { ES_2027 } from './yearlyHoroscope/es-2027'
import { FR_2027 } from './yearlyHoroscope/fr-2027'
import { IT_2027 } from './yearlyHoroscope/it-2027'
import { TR_2027 } from './yearlyHoroscope/tr-2027'

export interface YearlySignText {
  /** Meta description, at most 160 characters. */
  description: string
  /** The year in three sentences (shown first, also the teaser on the hub). */
  summary: [string, string, string]
  love: string[]
  career: string[]
  firstHalf: string[]
  secondHalf: string[]
}

export interface YearlyTexts {
  year: number
  published: Date
  modified: Date
  /** Hub: intro under the h1 and the reading of the year as a whole. */
  hubIntro: string
  hubOverview: string[]
  signs: Record<ZodiacKey, YearlySignText>
}

const TEXTS: Partial<Record<Language, Record<number, YearlyTexts>>> = {
  de: { 2027: DE_2027 },
  en: { 2027: EN_2027 },
  fr: { 2027: FR_2027 },
  it: { 2027: IT_2027 },
  es: { 2027: ES_2027 },
  tr: { 2027: TR_2027 },
}

export function yearlyTexts(locale: Language, year: number): YearlyTexts | null {
  return TEXTS[locale]?.[year] ?? null
}

/** Last editorial change of a year's texts (sitemap lastmod, Article dateModified). */
export function yearlyTextsModified(locale: Language, year: number): Date | null {
  return yearlyTexts(locale, year)?.modified ?? null
}
