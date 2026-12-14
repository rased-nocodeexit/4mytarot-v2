import 'server-only'
import { getDb } from '@/db/client'
import type { HoroscopeText } from '@/db/schemas/horoscopes'
import { zurichToday } from '@/features/astro/fresh/job'
import { HOROSCOPE_TEXT_SETTINGS_ID, resolveSwitches, type FreshSwitches, type HoroscopeTextSettingsDoc } from '@/features/astro/fresh/settings'
import { addDays, mondayKeyOf } from '@/features/astro/fresh/sky'
import { aiConfigured } from '@/features/personal/ai'
import { READING_AI_SETTINGS_ID, resolveReadingAiSettings, type ReadingAiSettings, type ReadingAiSettingsDoc } from '@/features/reading/interpretationRules'
import type { Locale } from '@/routes/locales'
import { rateCount } from '@/server/rateLimit'
import { hasEncryptionKey } from '../crypto'
import { toPublicAi, type AiPublic, type AiSettings } from './settings'

export interface AiState {
  settings: AiPublic
  /** No key stored in the admin, GEMINI_API_KEY in the environment: that key is in use. */
  envFallback: boolean
  encryptionKey: boolean
}

export async function loadAiState(): Promise<AiState> {
  const doc = await (await getDb()).collection<AiSettings>('settings').findOne({ _id: 'ai' })
  const keySet = Boolean(doc?.apiKeyEncrypted)
  return {
    settings: toPublicAi(doc, keySet),
    envFallback: !keySet && Boolean(process.env.GEMINI_API_KEY?.trim()),
    encryptionKey: hasEncryptionKey(),
  }
}

export interface ReadingAiState {
  settings: ReadingAiSettings
  /** An AI provider is set up (admin key or GEMINI_API_KEY). */
  configured: boolean
  /** Settings were saved at least once (before that: on exactly when configured). */
  stored: boolean
  updatedAt: string | null
  /** New interpretations generated today (UTC day), for the cost overview. */
  today: number
}

export async function loadReadingAiState(): Promise<ReadingAiState> {
  const [doc, configured, today] = await Promise.all([
    (await getDb()).collection<ReadingAiSettingsDoc>('settings').findOne({ _id: READING_AI_SETTINGS_ID }),
    aiConfigured(),
    rateCount('reading-ai:global', 24 * 3600),
  ])
  return { settings: resolveReadingAiSettings(doc, configured), configured, stored: Boolean(doc), updatedAt: doc?.updatedAt?.toISOString() ?? null, today }
}

export interface HoroscopeTextsState {
  switches: FreshSwitches
  updatedAt: string | null
  today: string
  /** Stored texts per language: today, tomorrow (daily) and this week (weekly), out of 12 each. */
  counts: Record<string, { today: number; tomorrow: number; week: number; failed: number }>
}

export async function loadHoroscopeTextsState(): Promise<HoroscopeTextsState> {
  const db = await getDb()
  const doc = await db.collection<HoroscopeTextSettingsDoc>('settings').findOne({ _id: HOROSCOPE_TEXT_SETTINGS_ID })
  const today = zurichToday(new Date())
  const tomorrow = addDays(today, 1)
  const monday = mondayKeyOf(today)
  const rows = await db
    .collection<HoroscopeText>('horoscopeTexts')
    .aggregate<{ _id: { kind: string; period: string; lang: Locale; status: string }; n: number }>([
      { $match: { $or: [{ kind: 'daily', period: { $in: [today, tomorrow] } }, { kind: 'weekly', period: monday }] } },
      { $group: { _id: { kind: '$kind', period: '$period', lang: '$lang', status: '$status' }, n: { $sum: 1 } } },
    ])
    .toArray()
  const counts: HoroscopeTextsState['counts'] = {}
  for (const r of rows) {
    const c = (counts[r._id.lang] ??= { today: 0, tomorrow: 0, week: 0, failed: 0 })
    if (r._id.status !== 'ok') c.failed += r.n
    else if (r._id.kind === 'weekly') c.week += r.n
    else if (r._id.period === today) c.today += r.n
    else c.tomorrow += r.n
  }
  return { switches: resolveSwitches(doc), updatedAt: doc?.updatedAt?.toISOString() ?? null, today, counts }
}
