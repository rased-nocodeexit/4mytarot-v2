import 'server-only'
import { getTranslator, pickMessages, type Vars } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { adminV2Messages } from '../messages'

/** Translation prefixes every admin client island may need. */
const PREFIXES = ['admin.', 'auth.', 'common.', 'alt.blogImage']

export interface AdminI18n {
  locale: Locale
  t: (key: string, vars?: Vars) => string
  /** For <I18nProvider messages>: v1 admin.* keys + the new adminv2.* keys. */
  messages: Record<string, string | readonly string[]>
}

function interpolate(text: string, vars?: Vars) {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m))
}

export async function getAdminI18n(locale: Locale): Promise<AdminI18n> {
  const [{ t: base }, picked] = await Promise.all([getTranslator(locale), pickMessages(locale, PREFIXES)])
  const v2 = adminV2Messages(locale)
  return {
    locale,
    messages: { ...picked, ...v2 },
    t: (key, vars) => (key in v2 ? interpolate(v2[key], vars) : base(key, vars)),
  }
}
