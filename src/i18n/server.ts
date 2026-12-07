import 'server-only'
import { cache } from 'react'
import type { TranslationKey, TranslationTable, TranslationValue } from '@core/i18n/translations'
import type { Locale } from '@/routes/locales'

/**
 * Server-side translations. Each language table (~500 KB) is loaded once per process
 * and never shipped to the browser; client components receive only the strings they
 * need through <I18nProvider messages={pick(...)}>.
 *
 * v1 picked a random variant on every render. That breaks hydration and shows Google a
 * different text on every crawl, so v2 picks deterministically (index 0 by default, or a
 * stable seed such as the date for rotating texts).
 */
const LOADERS: Record<Locale, () => Promise<TranslationTable>> = {
  de: () => import('@core/i18n/translations/de').then((m) => m.de as TranslationTable),
  en: () => import('@core/i18n/translations/en').then((m) => m.en as TranslationTable),
  es: () => import('@core/i18n/translations/es').then((m) => m.es as TranslationTable),
  it: () => import('@core/i18n/translations/it').then((m) => m.it as TranslationTable),
  fr: () => import('@core/i18n/translations/fr').then((m) => m.fr as TranslationTable),
  tr: () => import('@core/i18n/translations/tr').then((m) => m.tr as TranslationTable),
}

export const loadTable = cache((locale: Locale) => LOADERS[locale]())

export type Key = TranslationKey | (string & {})
export type Vars = Record<string, string | number>

function interpolate(text: string, vars?: Vars): string {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match))
}

function hashSeed(seed: string | number): number {
  const s = String(seed)
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export interface Translator {
  locale: Locale
  /** The string for `key` (German fallback, then the key itself). Arrays → variant 0 or the seeded one. */
  t: (key: Key, vars?: Vars, seed?: string | number) => string
  /** Raw value, string or variant list. */
  raw: (key: Key) => TranslationValue | undefined
  /** True when the key exists in this language or German. */
  has: (key: Key) => boolean
}

export const getTranslator = cache(async (locale: Locale): Promise<Translator> => {
  const table = (await loadTable(locale)) as Record<string, TranslationValue>
  const fallback = locale === 'de' ? table : ((await loadTable('de')) as Record<string, TranslationValue>)
  const raw = (key: Key) => table[key] ?? fallback[key]
  return {
    locale,
    raw,
    has: (key) => raw(key) !== undefined,
    t: (key, vars, seed) => {
      const value = raw(key)
      if (value === undefined) return key
      if (Array.isArray(value)) {
        const list = value as readonly string[]
        const index = seed === undefined ? 0 : hashSeed(seed) % list.length
        return interpolate(list[index] ?? key, vars)
      }
      return interpolate(value as string, vars)
    },
  }
})

/**
 * The subset of messages a client component needs: every key equal to or starting
 * with one of the prefixes ("nav." → nav.home, nav.reading …).
 */
export async function pickMessages(locale: Locale, prefixes: string[]): Promise<Record<string, TranslationValue>> {
  const table = (await loadTable(locale)) as Record<string, TranslationValue>
  const fallback = locale === 'de' ? table : ((await loadTable('de')) as Record<string, TranslationValue>)
  const out: Record<string, TranslationValue> = {}
  for (const source of [fallback, table]) {
    for (const [key, value] of Object.entries(source)) {
      if (prefixes.some((p) => key === p || key.startsWith(p))) out[key] = value
    }
  }
  return out
}
