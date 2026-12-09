/** Site-wide constants for SEO, structured data and absolute URLs. */
export const SITE_URL = (process.env.SITE_URL ?? 'https://4mytarot.com').replace(/\/$/, '')
export const SITE_NAME = '4mytarot'
export const SITE_BRAND = '4mytarot.com'

export const ORGANIZATION = {
  name: '4mytarot.com',
  email: 'kontakt@4mytarot.com',
  country: 'CH',
  /** Operator details come from the imprint (CMS page "imprint"); keep both in sync. */
  locality: 'Selzach',
  region: 'SO',
} as const

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/** og:locale per site language (hreflang uses the bare language codes). English copy is US English. */
export const OG_LOCALE: Record<string, string> = {
  de: 'de_DE',
  en: 'en_US',
  es: 'es_ES',
  it: 'it_IT',
  fr: 'fr_FR',
  tr: 'tr_TR',
}
