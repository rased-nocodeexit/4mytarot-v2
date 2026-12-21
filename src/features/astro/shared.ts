/**
 * Shared helpers for every astrology page (horoscopes, zodiac, Chinese zodiac,
 * comparisons, moon signs, astro profile). Server- and client-safe: no 'server-only',
 * no React.
 */
import type { Locale } from '@/routes/locales'

/** v1 share images (public/og/*.jpg, 1200×630), by page family. */
export const ASTRO_OG = {
  horoscope: '/og/horoskop.jpg',
  weekly: '/og/wochenhoroskop.jpg',
  western: '/og/sternzeichen.jpg',
  chinese: '/og/chinesisch.jpg',
  compatibility: '/og/kompatibilitaet.jpg',
} as const
export type AstroOgKind = keyof typeof ASTRO_OG

export function astroOgImage(kind: AstroOgKind, alt: string) {
  return { url: ASTRO_OG[kind], width: 1200, height: 630, alt }
}

/** Intl locale tag v1 used for dates ("de-DE" for German, the language code elsewhere). */
export function intlLocale(locale: Locale): string {
  return locale === 'de' ? 'de-DE' : locale
}

/**
 * Today's calendar day in Europe/Zurich, as noon UTC of that day — the convention of
 * @core/lib/astroDay (noonUtc, dayKey, mondayOf). The site is Swiss, so the horoscope day
 * flips at midnight Zurich time for every visitor and crawler.
 *
 * Reads the clock: call it only inside a 'use cache' function with a short cacheLife
 * (Cache Components rejects uncached Date access during prerender), or in a client
 * component after mount.
 */
export function zurichNoon(now: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Zurich',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return new Date(Date.UTC(get('year'), get('month') - 1, get('day'), 12))
}

/** cacheLife for content that changes with the Zurich day (daily/weekly horoscopes). */
export const DAILY_CACHE_LIFE = { stale: 300, revalidate: 900, expire: 3600 } as const

/**
 * Cache tag of everything that reads the Zurich day (today, tomorrow, the week, the year).
 * The cacheLife above only bounds how long a visited page keeps its date: a page nobody opened
 * since yesterday is still handed out once with yesterday's date before it is rebuilt (seen
 * live on 21 Dec 2026: "Stier heute" with 20 December). So the day change is an event: the
 * "day-rollover" job (src/features/astro/rollover.ts) expires this tag at Zurich midnight
 * and the next request for any of these pages is rendered anew.
 */
export const DAY_TAG = 'zurich-day'

/**
 * Content dates of the static sign profiles (western and Chinese). Their text lives in the
 * message files, so there is no database date: published = first live in v1 (2026-03-08),
 * modified = last editorial change. Bump SIGN_PROFILES_MODIFIED when the profile texts change;
 * it feeds the Article JSON-LD and the sitemap lastmod.
 */
export const SIGN_PROFILES_PUBLISHED = new Date('2026-03-08T00:00:00Z')
export const SIGN_PROFILES_MODIFIED = new Date('2026-11-29T00:00:00Z')
