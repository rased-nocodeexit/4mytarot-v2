/**
 * App shape of the members' personal content (/api/personal/* answer v1 snake_case rows):
 * the same row with camelCase keys, recursively (values unchanged). Pure.
 */
export const camelKey = (key: string) => key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase())

export function camelize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(camelize)
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [camelKey(k), camelize(v)]))
  }
  return value
}

/** URL slug → content type, for every type src/features/personal generates. */
export const PERSONAL_SLUGS = {
  'daily-horoscope': 'dailyHoroscope',
  'weekly-horoscope': 'weeklyHoroscope',
  'life-area-horoscope': 'lifeAreaHoroscope',
  'daily-tarot-astro-fusion': 'dailyTarotAstroFusion',
  'morning-impulse': 'morningImpulse',
  'weekly-energy': 'weeklyEnergy',
  'weekly-impulse': 'weeklyImpulse',
  'monthly-message': 'monthlyMessage',
  'monthly-outlook': 'monthlyOutlook',
  'annual-reading': 'annualReading',
  'personal-summary': 'personalSummary',
} as const
export type PersonalSlug = keyof typeof PERSONAL_SLUGS
export const isPersonalSlug = (value: string): value is PersonalSlug => Object.prototype.hasOwnProperty.call(PERSONAL_SLUGS, value)
