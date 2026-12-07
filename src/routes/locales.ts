export const LOCALES = ['de', 'en', 'es', 'it', 'fr', 'tr'] as const
export type Locale = (typeof LOCALES)[number]

/** German is the primary market and the x-default for hreflang. */
export const DEFAULT_LOCALE: Locale = 'de'

/**
 * Language of the public page the browser saw last (set by the language switcher in the
 * header). Places without a language of their own ("/", the admin's "back to site" link,
 * sign-out) return there instead of falling back to German.
 */
export const LOCALE_COOKIE = '4m_lang'

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

export const LOCALE_NAMES: Record<Locale, { english: string; native: string }> = {
  de: { english: 'German', native: 'Deutsch' },
  en: { english: 'English', native: 'English' },
  es: { english: 'Spanish', native: 'Español' },
  it: { english: 'Italian', native: 'Italiano' },
  fr: { english: 'French', native: 'Français' },
  tr: { english: 'Turkish', native: 'Türkçe' },
}
