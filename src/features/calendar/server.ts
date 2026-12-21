import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { DAILY_CACHE_LIFE, DAY_TAG } from '@/features/astro/shared'
import { fullMoonOutlook, moonYear, type FullMoonOutlook, type MoonYear } from './moonYear'
import { moonMonth, moonNow, retrogradeAt, retrogradesOfYear, zurichParts, type MoonMonth, type PlanetKey, type RetroPeriod } from './astro'

/**
 * The only clock read of the calendar pages (same pattern as the horoscopes' astroToday):
 * expired at Zurich midnight through DAY_TAG (short cacheLife as the fallback), while the
 * pages stay prerenderable. Everything else is a pure function of the values returned here.
 */
export async function calendarNow(): Promise<{ iso: string; year: number; month: number; day: number }> {
  'use cache'
  cacheLife(DAILY_CACHE_LIFE)
  cacheTag(DAY_TAG)
  const now = new Date()
  const p = zurichParts(now)
  return { iso: now.toISOString(), year: p.year, month: p.month, day: p.day }
}

/** A month never changes: computed once (~0.2 s), then cached for as long as Next allows. */
export async function getMoonMonth(year: number, month: number): Promise<MoonMonth> {
  'use cache'
  cacheLife('max')
  return moonMonth(year, month)
}

export async function getRetrogrades(year: number): Promise<Record<PlanetKey, RetroPeriod[]>> {
  'use cache'
  cacheLife('max')
  return retrogradesOfYear(year)
}

/** The Moon and the retrograde planets at the cached "now". */
export async function getSkyNow(iso: string) {
  'use cache'
  cacheLife(DAILY_CACHE_LIFE)
  cacheTag(DAY_TAG)
  const now = new Date(iso)
  const year = zurichParts(now).year
  return { moon: moonNow(now), retrograde: retrogradeAt(now, await getRetrogrades(year)) }
}

/** A year's full and new moons, supermoons and eclipses: computed once (~0.1 s), cached for good. */
export async function getMoonYear(year: number): Promise<MoonYear> {
  'use cache'
  cacheLife('max')
  return moonYear(year)
}

/**
 * The next twelve full moons from a Zurich day. Depends on the day only, so one entry per day;
 * the day itself comes from calendarNow() (short cacheLife), which is what makes the "next full
 * moon" page roll over without a rebuild.
 */
export async function getFullMoonOutlook(dayKey: string): Promise<FullMoonOutlook> {
  'use cache'
  cacheLife('days')
  return fullMoonOutlook(dayKey)
}
