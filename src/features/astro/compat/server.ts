import 'server-only'
import { CHINESE_SIGNS, WESTERN_SIGNS } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'

/** English sign key → public URL of its sign page, for the client islands. */
export function westernSignHrefs(locale: Locale): Record<string, string> {
  return Object.fromEntries(WESTERN_SIGNS.map((sign) => [sign, href(locale, { key: 'westernSign', sign })]))
}

export function chineseSignHrefs(locale: Locale): Record<string, string> {
  return Object.fromEntries(CHINESE_SIGNS.map((sign) => [sign, href(locale, { key: 'chineseSign', sign })]))
}

/** Translation prefixes the comparison islands read. */
export const WESTERN_SIGN_KEYS = WESTERN_SIGNS.map((s) => `zodiac.${s}`)
export const COMMON_KEYS = ['common.back', 'common.next', 'common.optional', 'common.unlockPremium']
