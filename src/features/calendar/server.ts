import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { DAILY_CACHE_LIFE, DAY_TAG } from '@/features/astro/shared'
import { fullMoonOutlook, moonYear, type FullMoonOutlook, type MoonYear } from './moonYear'
import { moonMonth, moonNow, retrogradeAt, retrogradesOfYear, zoneParts, zurichParts, type MoonMonth, type PlanetKey, type RetroPeriod } from './astro'
import { TIME_ZONE, type CalendarZone } from './zone'

/**
 * The only clock read of the calendar pages (same pattern as the horoscopes' astroToday):
 * expired at Zurich midnight through DAY_TAG (short cacheLife as the fallback), while the
 * pages stay prerenderable. Everything else is a pure function of the values returned here.
 *
 * With another zone the date is that zone's (Istanbul: one or two hours ahead). Its midnight has
 * no job of its own, so there the short cacheLife moves the date (at most an hour late).
 */
export async function calendarNow(zone: CalendarZone = TIME_ZONE): Promise<{ iso: string; year: number; month: number; day: number }> {
  'use cache'
  cacheLife(DAILY_CACHE_LIFE)
  cacheTag(DAY_TAG)
  const now = new Date()
  const p = zoneParts(now, zone)
  return { iso: now.toISOString(), year: p.year, month: p.month, day: p.day }
}

/** A month never changes: computed once (~0.2 s), then cached for as long as Next allows. */
export async function getMoonMonth(year: number, month: number, zone: CalendarZone = TIME_ZONE): Promise<MoonMonth> {
  'use cache'
  cacheLife('max')
  return moonMonth(year, month, zone)
}

export async function getRetrogrades(year: number): Promise<Record<PlanetKey, RetroPeriod[]>> {
  'use cache'
  cacheLife('max')
  return retrogradesOfYear(year)
}

/** The Moon and the retrograde planets at the cached "now". */
export async function getSkyNow(iso: string, zone: CalendarZone = TIME_ZONE) {
  'use cache'
  cacheLife(DAILY_CACHE_LIFE)
  cacheTag(DAY_TAG)
  const now = new Date(iso)
  const year = zurichParts(now).year
  return { moon: moonNow(now, zone), retrograde: retrogradeAt(now, await getRetrogrades(year)) }
}

/** A year's full and new moons, supermoons and eclipses: computed once (~0.1 s), cached for good. */
export async function getMoonYear(year: number, zone: CalendarZone = TIME_ZONE): Promise<MoonYear> {
  'use cache'
  cacheLife('max')
  return moonYear(year, zone)
}

/**
 * The next twelve full moons from a day of the zone. Depends on the day only, so one entry per day;
 * the day itself comes from calendarNow() (short cacheLife), which is what makes the "next full
 * moon" page roll over without a rebuild.
 */
export async function getFullMoonOutlook(dayKey: string, zone: CalendarZone = TIME_ZONE): Promise<FullMoonOutlook> {
  'use cache'
  cacheLife('days')
  return fullMoonOutlook(dayKey, 12, zone)
}
