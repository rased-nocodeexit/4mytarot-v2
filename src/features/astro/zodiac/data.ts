import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import {
  getChineseZodiacByYear,
  getSignYears,
  getYearElement,
  getYearYinYang,
  type ChineseElement,
} from '@core/data/chineseZodiacSigns'
import { CHINESE_HOROSCOPE_META, CHINESE_SIGN_META } from '@core/data/astroSeoMeta'
import { chineseHoroscope2027, type Chinese2027Texts } from '@core/data/chineseHoroscope2027'
import { chineseYearOfDate } from '@core/data/chineseNewYear'
import type { Locale } from '@/routes/locales'
import type { ChineseSign } from '@/routes/astro'
import { DAY_TAG } from '../shared'

/**
 * Everything on the Chinese zodiac pages that depends on today's date, computed inside
 * cached functions (Cache Components forbids uncached clock reads during prerender).
 * cacheLife('days') regenerates them daily and DAY_TAG expires them at Zurich midnight, so the
 * year flips without a rebuild.
 */

/** The year people search for: from November the coming one (same rule as astroSeoMeta). */
function searchYear(now: Date): number {
  return now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear()
}

/**
 * @core/data/astroSeoMeta bakes the year into its titles when the module loads, which on a
 * long-running server would freeze it at process start. Swap in today's search year.
 */
function withYear(title: string, year: number): string {
  return title.replace(/\b(19|20)\d{2}\b/, String(year))
}

export interface CurrentChineseYear {
  year: number
  signKey: ChineseSign
  element: ChineseElement
  yinYang: 'yin' | 'yang'
}

/** Today's date in Beijing (YYYY-MM-DD): the Chinese New Year is defined in Beijing time. */
function beijingToday(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

/**
 * The Chinese year running today: it starts at the Chinese New Year, not on 1 January (until
 * 5 February 2027 the Fire Horse of 2026, from 6 February 2027 the Fire Goat). Outside the
 * New Year table (1930–2031) the calendar year.
 */
function runningChineseYear(now: Date): number {
  return chineseYearOfDate(beijingToday(now))?.year ?? now.getFullYear()
}

/** The Chinese year running today, its animal, element and polarity. */
export async function currentChineseYear(): Promise<CurrentChineseYear> {
  'use cache'
  cacheLife('days')
  cacheTag(DAY_TAG)
  const year = runningChineseYear(new Date())
  return {
    year,
    signKey: getChineseZodiacByYear(year).key as ChineseSign,
    element: getYearElement(year),
    yinYang: getYearYinYang(year),
  }
}

/** Whether 2027 is still the year people look up (from November 2026 until it moves to 2028). */
async function year2027Live(): Promise<boolean> {
  'use cache'
  cacheLife('days')
  cacheTag(DAY_TAG)
  return searchYear(new Date()) <= 2027
}

/**
 * The 2027 texts (Year of the Fire Goat) while they are current, from November 2026 until the
 * search year moves on; null afterwards. The texts hold functions, so only the date check is
 * cached.
 */
export async function chinese2027Texts(locale: Locale): Promise<Chinese2027Texts | null> {
  const texts = chineseHoroscope2027(locale)
  return texts && (await year2027Live()) ? texts : null
}

export async function chineseHoroscopeMeta(locale: Locale): Promise<{ title: string; description: string }> {
  'use cache'
  cacheLife('days')
  cacheTag(DAY_TAG)
  const texts2027 = searchYear(new Date()) <= 2027 ? chineseHoroscope2027(locale) : null
  if (texts2027) return texts2027.hubMeta
  const meta = CHINESE_HOROSCOPE_META[locale]
  return { title: withYear(meta.title, searchYear(new Date())), description: meta.description }
}

/** v1 getSignYears(animal, 4) plus the Chinese year running today (highlighted as "now"). */
export async function chineseSignYears(animal: ChineseSign): Promise<{ years: number[]; currentYear: number }> {
  'use cache'
  cacheLife('days')
  cacheTag(DAY_TAG)
  return { years: getSignYears(animal, 4), currentYear: runningChineseYear(new Date()) }
}

export async function chineseSignMeta(locale: Locale, animal: ChineseSign, name: string): Promise<{ title: string; description: string }> {
  'use cache'
  cacheLife('days')
  cacheTag(DAY_TAG)
  const meta = CHINESE_SIGN_META[locale]
  const years = [...getSignYears(animal, 4)].sort((a, b) => a - b).join(', ')
  // While 2027 is the year people look up: the 2027 title and description ("Chinese Zodiac Goat: 2027 Horoscope, …").
  const texts2027 = searchYear(new Date()) <= 2027 ? chineseHoroscope2027(locale) : null
  if (texts2027?.animalMeta) return { title: texts2027.animalMeta.title(animal, name), description: texts2027.animalMeta.description(animal, name, years) }
  return { title: withYear(meta.title(name), searchYear(new Date())), description: meta.description(name, years) }
}
