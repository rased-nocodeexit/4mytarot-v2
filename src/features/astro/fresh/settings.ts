/**
 * Which generated horoscopes are switched on, per language and kind, so the owner can enable
 * the AI texts language by language (admin → KI-Einstellungen). Stored as one document in
 * `settings` (_id "horoscopeTexts"); without a document everything is on.
 *
 *   daily     today's generated text on the daily and life-area pages (else the static text)
 *   weekly    the week's generated text on the weekly page (else the static text)
 *   tomorrow  the tomorrow pages show tomorrow's text and may be indexed (else noindex + note)
 *
 * The job writes a day's texts when `daily` or `tomorrow` is on (tomorrow's text becomes
 * today's at midnight), and a week's texts when `weekly` is on.
 *
 * Pure module.
 */
import { z } from 'zod'
import { LOCALES, type Locale } from '@/routes/locales'

export const FRESH_KINDS = ['daily', 'weekly', 'tomorrow'] as const
export type FreshKind = (typeof FRESH_KINDS)[number]
export type FreshSwitches = Record<Locale, Record<FreshKind, boolean>>

export const HOROSCOPE_TEXT_SETTINGS_ID = 'horoscopeTexts'

export interface HoroscopeTextSettingsDoc {
  _id: typeof HOROSCOPE_TEXT_SETTINGS_ID
  enabled: Partial<Record<Locale, Partial<Record<FreshKind, boolean>>>>
  updatedAt: Date
}

const kindSwitches = z.object({ daily: z.boolean(), weekly: z.boolean(), tomorrow: z.boolean() })

export const freshSwitchesSchema = z.object(Object.fromEntries(LOCALES.map((l) => [l, kindSwitches])) as Record<Locale, typeof kindSwitches>)

export function defaultSwitches(): FreshSwitches {
  return Object.fromEntries(LOCALES.map((l) => [l, { daily: true, weekly: true, tomorrow: true }])) as FreshSwitches
}

/** The stored switches over the defaults (a language or kind missing from the document is on). */
export function resolveSwitches(doc: Pick<HoroscopeTextSettingsDoc, 'enabled'> | null | undefined): FreshSwitches {
  const out = defaultSwitches()
  for (const l of LOCALES) for (const k of FRESH_KINDS) {
    const v = doc?.enabled?.[l]?.[k]
    if (typeof v === 'boolean') out[l][k] = v
  }
  return out
}

/**
 * The text a page shows: the generated one only while its view is switched on for the language
 * (daily and life-area pages read 'daily', weekly 'weekly', tomorrow pages 'tomorrow'); null
 * means the page falls back to its static text (or, for tomorrow, the note + noindex).
 */
export function visibleText<T>(switches: FreshSwitches, view: FreshKind, locale: Locale, text: T | null | undefined): T | null {
  return switches[locale][view] && text ? text : null
}

/** Does the job write day texts for this language? */
export const generatesDays = (s: FreshSwitches, locale: Locale) => s[locale].daily || s[locale].tomorrow
export const generatesWeeks = (s: FreshSwitches, locale: Locale) => s[locale].weekly
