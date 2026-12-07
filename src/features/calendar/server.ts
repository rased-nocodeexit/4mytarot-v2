import 'server-only'
import { cacheLife } from 'next/cache'
import { DAILY_CACHE_LIFE } from '@/features/astro/shared'
import { moonMonth, moonNow, retrogradeAt, retrogradesOfYear, zurichParts, type MoonMonth, type PlanetKey, type RetroPeriod } from './astro'

/**
 * The only clock read of the calendar pages (same pattern as the horoscopes' astroToday):
 * a short cacheLife, so "today" rolls over within ~15 minutes without a rebuild, while the
 * pages stay prerenderable. Everything else is a pure function of the values returned here.
 */
export async function calendarNow(): Promise<{ iso: string; year: number; month: number; day: number }> {
  'use cache'
  cacheLife(DAILY_CACHE_LIFE)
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
  const now = new Date(iso)
  const year = zurichParts(now).year
  return { moon: moonNow(now), retrograde: retrogradeAt(now, await getRetrogrades(year)) }
}
