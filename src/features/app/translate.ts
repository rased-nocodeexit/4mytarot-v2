/**
 * The website's UI translation tables for the app builders that run outside a request too
 * (scripts/app/export-*.ts under plain tsx): no 'server-only', no React cache. Same lookup as
 * src/i18n/server.ts: the language's text, else German, else ''. Variant lists → variant 0.
 */
import type { TranslationTable, TranslationValue } from '@core/i18n/translations'
import type { Locale } from '@/routes/locales'

const TABLES: Record<Locale, () => Promise<TranslationTable>> = {
  de: () => import('@core/i18n/translations/de').then((m) => m.de as TranslationTable),
  en: () => import('@core/i18n/translations/en').then((m) => m.en as TranslationTable),
  es: () => import('@core/i18n/translations/es').then((m) => m.es as TranslationTable),
  it: () => import('@core/i18n/translations/it').then((m) => m.it as TranslationTable),
  fr: () => import('@core/i18n/translations/fr').then((m) => m.fr as TranslationTable),
  tr: () => import('@core/i18n/translations/tr').then((m) => m.tr as TranslationTable),
}

/** First variant of a text, trimmed; undefined when there is none. */
export function firstVariant(value: TranslationValue | undefined | null): string | undefined {
  const text = (Array.isArray(value) ? value[0] : value) as string | undefined
  return text?.trim() || undefined
}

export async function appTranslator(lang: Locale): Promise<(key: string) => string> {
  const table = (await TABLES[lang]()) as Record<string, TranslationValue>
  const fallback = lang === 'de' ? table : ((await TABLES.de()) as Record<string, TranslationValue>)
  return (key: string) => firstVariant(table[key]) ?? firstVariant(fallback[key]) ?? ''
}

/** Raw lookup (string or variant list) of the language with German fallback, like getTranslator().raw. */
export async function appRaw(lang: Locale): Promise<(key: string) => TranslationValue | undefined> {
  const table = (await TABLES[lang]()) as Record<string, TranslationValue>
  const fallback = lang === 'de' ? table : ((await TABLES.de()) as Record<string, TranslationValue>)
  return (key: string) => table[key] ?? fallback[key]
}

/**
 * Every text under the given key prefixes (German first, then the language on top, like
 * pickMessages), first variant, empty ones left out.
 */
export async function appMessages(lang: Locale, prefixes: readonly string[]): Promise<Record<string, string>> {
  const table = (await TABLES[lang]()) as Record<string, TranslationValue>
  const fallback = lang === 'de' ? table : ((await TABLES.de()) as Record<string, TranslationValue>)
  const out: Record<string, string> = {}
  for (const source of [fallback, table]) {
    for (const [key, value] of Object.entries(source)) {
      if (!prefixes.some((p) => key === p || key.startsWith(p))) continue
      const text = firstVariant(value)
      if (text) out[key] = text
    }
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)))
}
