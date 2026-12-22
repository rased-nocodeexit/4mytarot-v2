import 'server-only'
import { cacheLife, cacheTag, revalidateTag } from 'next/cache'
import { getDb } from '@/db/client'
import type { HoroscopeText } from '@/db/schemas/horoscopes'
import { geminiChat } from '@/features/personal/ai'
import { LOCALES, type Locale } from '@/routes/locales'
import type { WesternSign } from '@/routes/astro'
import { DAILY_CACHE_LIFE } from '../shared'
import type { HoroscopeSections } from './copy'
import { generateHoroscopes, type GenerateReport } from './job'
import { HOROSCOPE_TEXT_SETTINGS_ID, resolveSwitches, visibleText, type FreshSwitches, type HoroscopeTextSettingsDoc } from './settings'
import type { HoroscopeFacts, HoroscopeKind } from './sky'

/**
 * Page-side reads of the generated horoscopes. Cached per period with the horoscope pages'
 * short cacheLife, and tagged so the job's writes (and an admin switch) show at once.
 */
export const FRESH_TAGS = {
  texts: 'horoscope-texts',
  period: (kind: HoroscopeKind, period: string) => `horoscope-texts:${kind}:${period}`,
  settings: 'horoscope-text-settings',
} as const

export interface GeneratedHoroscope {
  sections: HoroscopeSections
  facts: HoroscopeFacts
  /** ISO instants: when the text was first stored and last changed. */
  createdAt: string
  updatedAt: string
}

export async function freshSwitches(): Promise<FreshSwitches> {
  'use cache'
  cacheLife('hours')
  cacheTag(FRESH_TAGS.settings)
  try {
    const doc = await (await getDb()).collection<HoroscopeTextSettingsDoc>('settings').findOne({ _id: HOROSCOPE_TEXT_SETTINGS_ID })
    return resolveSwitches(doc)
  } catch (error) {
    console.error('[horoscopes] settings could not be read', error)
    return resolveSwitches(null)
  }
}

/** Every ok text of one period and language, by sign (one query serves a page, the hub and the sitemap). */
export async function generatedPeriod(kind: HoroscopeKind, period: string, locale: Locale): Promise<Partial<Record<WesternSign, GeneratedHoroscope>>> {
  'use cache'
  cacheLife(DAILY_CACHE_LIFE)
  cacheTag(FRESH_TAGS.texts, FRESH_TAGS.period(kind, period))
  try {
    const docs = await (await getDb())
      .collection<HoroscopeText>('horoscopeTexts')
      .find({ kind, period, lang: locale, status: 'ok' }, { projection: { sign: 1, sections: 1, facts: 1, createdAt: 1, updatedAt: 1 } })
      .toArray()
    return Object.fromEntries(
      docs
        .filter((d) => d.sections)
        .map((d) => [d.sign, { sections: d.sections!, facts: d.facts, createdAt: d.createdAt.toISOString(), updatedAt: d.updatedAt.toISOString() }]),
    )
  } catch (error) {
    // Pages fall back to the static texts; the short cacheLife retries soon.
    console.error('[horoscopes] texts could not be read', error)
    return {}
  }
}

/**
 * The generated text a page may show: null when the language/kind is switched off or the text
 * does not exist (the page then shows its static text or, for tomorrow, a note).
 */
export async function generatedHoroscope(
  view: 'daily' | 'weekly' | 'tomorrow',
  period: string,
  sign: WesternSign,
  locale: Locale,
): Promise<GeneratedHoroscope | null> {
  const [switches, texts] = await Promise.all([freshSwitches(), generatedPeriod(view === 'weekly' ? 'weekly' : 'daily', period, locale)])
  return visibleText(switches, view, locale, texts[sign])
}

/** Sitemap / hub: per language, the signs with an indexable tomorrow text and the day each was written. */
export async function tomorrowIndex(tomorrow: string): Promise<Record<Locale, Partial<Record<WesternSign, string>>>> {
  const switches = await freshSwitches()
  const entries = await Promise.all(
    LOCALES.map(async (locale) => {
      if (!switches[locale].tomorrow) return [locale, {}] as const
      const texts = await generatedPeriod('daily', tomorrow, locale)
      return [locale, Object.fromEntries(Object.entries(texts).map(([sign, t]) => [sign, t!.createdAt.slice(0, 10)]))] as const
    }),
  )
  return Object.fromEntries(entries) as Record<Locale, Partial<Record<WesternSign, string>>>
}

/** Per language, the signs with today's generated daily text shown (life-area lastmod). */
export async function todayIndex(today: string): Promise<Record<Locale, Set<WesternSign>>> {
  const switches = await freshSwitches()
  const entries = await Promise.all(
    LOCALES.map(async (locale) => {
      if (!switches[locale].daily) return [locale, new Set<WesternSign>()] as const
      return [locale, new Set(Object.keys(await generatedPeriod('daily', today, locale)) as WesternSign[])] as const
    }),
  )
  return Object.fromEntries(entries) as Record<Locale, Set<WesternSign>>
}

/** The cron job: switches from the admin, the configured AI, then refresh the pages that read the texts. */
export async function runHoroscopeJob(input: { dryRun?: boolean }): Promise<GenerateReport> {
  const db = await getDb()
  const doc = await db.collection<HoroscopeTextSettingsDoc>('settings').findOne({ _id: HOROSCOPE_TEXT_SETTINGS_ID })
  const report = await generateHoroscopes(db, geminiChat, {
    now: new Date(),
    switches: resolveSwitches(doc),
    dryRun: input.dryRun,
    log: (line) => console.log(line),
  })
  // Stale, not expired at once: after { expire: 0 } a sign page answers its next request with the
  // HTML of the last build (see ../rollover.ts). The cron line runs check-dated-pages right after
  // this job, which has every page rebuilt, so a tomorrow page leaves its "not written yet" state.
  if (report.written > 0) revalidateTag(FRESH_TAGS.texts, 'max')
  // A fatal AI error (no key, used-up credit, rate limit) fails the job, so the cron log records
  // it (/var/log/4mytarot-cron.log); a run that only stopped early would look like a success.
  if (report.stoppedBy === 'fatal_ai_error') throw new Error(`generate-horoscopes stopped: ${report.fatalError}, ${report.written} written, ${report.missing - report.written} still missing`)
  return report
}
