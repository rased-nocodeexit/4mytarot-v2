/**
 * The clock a language's calendar pages run on. Five languages share Swiss time (Europe/Zurich, the
 * site's own day boundary, and the local time of most of their readers); Turkish pages show
 * Turkish time, because Türkiye is UTC+3 all year: 2 hours ahead of Zurich in winter, 1 in summer.
 * That moves late-evening events to the next date, so days, months and tables are computed in the
 * page's zone, not just relabelled.
 *
 * No imports from ./astro: client components may use this module without astronomy-engine.
 */
import type { Locale } from '@/routes/locales'

export const TIME_ZONE = 'Europe/Zurich'
export const CALENDAR_ZONES = ['Europe/Zurich', 'Europe/Istanbul'] as const
export type CalendarZone = (typeof CALENDAR_ZONES)[number]

export const zoneOf = (locale: Locale): CalendarZone => (locale === 'tr' ? 'Europe/Istanbul' : TIME_ZONE)

/**
 * Reference place of a zone for "visible from here" (eclipses): Zurich (47.377° N, 8.542° E) and
 * Istanbul (41.008° N, 28.978° E). The copy names the place.
 */
export const ZONE_PLACE: Record<CalendarZone, { latitude: number; longitude: number; height: number }> = {
  'Europe/Zurich': { latitude: 47.3769, longitude: 8.5417, height: 408 },
  'Europe/Istanbul': { latitude: 41.0082, longitude: 28.9784, height: 40 },
}
