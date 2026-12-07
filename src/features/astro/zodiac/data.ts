import 'server-only'
import { cacheLife } from 'next/cache'
import {
  getChineseZodiacByYear,
  getSignYears,
  getYearElement,
  getYearYinYang,
  type ChineseElement,
} from '@core/data/chineseZodiacSigns'
import { CHINESE_HOROSCOPE_META, CHINESE_SIGN_META } from '@core/data/astroSeoMeta'
import type { Locale } from '@/routes/locales'
import type { ChineseSign } from '@/routes/astro'

/**
 * Everything on the Chinese zodiac pages that depends on today's date, computed inside
 * cached functions (Cache Components forbids uncached clock reads during prerender).
 * cacheLife('days') regenerates them daily, so the year flips without a rebuild.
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

/** v1 getCurrentChineseYear(): the calendar year, its animal, element and polarity. */
export async function currentChineseYear(): Promise<CurrentChineseYear> {
  'use cache'
  cacheLife('days')
  const year = new Date().getFullYear()
  return {
    year,
    signKey: getChineseZodiacByYear(year).key as ChineseSign,
    element: getYearElement(year),
    yinYang: getYearYinYang(year),
  }
}

export async function chineseHoroscopeMeta(locale: Locale): Promise<{ title: string; description: string }> {
  'use cache'
  cacheLife('days')
  const meta = CHINESE_HOROSCOPE_META[locale]
  return { title: withYear(meta.title, searchYear(new Date())), description: meta.description }
}

/** v1 getSignYears(animal, 4) plus the current year (highlighted as "now"). */
export async function chineseSignYears(animal: ChineseSign): Promise<{ years: number[]; currentYear: number }> {
  'use cache'
  cacheLife('days')
  return { years: getSignYears(animal, 4), currentYear: new Date().getFullYear() }
}

export async function chineseSignMeta(locale: Locale, animal: ChineseSign, name: string): Promise<{ title: string; description: string }> {
  'use cache'
  cacheLife('days')
  const meta = CHINESE_SIGN_META[locale]
  const years = [...getSignYears(animal, 4)].sort((a, b) => a - b).join(', ')
  return { title: withYear(meta.title(name), searchYear(new Date())), description: meta.description(name, years) }
}
