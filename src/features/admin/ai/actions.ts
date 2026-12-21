'use server'

import { revalidateTag } from 'next/cache'
import { z } from 'zod'
import { getDb } from '@/db/client'
import { FRESH_TAGS } from '@/features/astro/fresh/server'
import { HOROSCOPE_TEXT_SETTINGS_ID, freshSwitchesSchema, type HoroscopeTextSettingsDoc } from '@/features/astro/fresh/settings'
import { probeAi, resetAiConfig, type AiProbeResult } from '@/features/personal/ai'
import { resetReadingAiSettings } from '@/features/reading/interpretation'
import { READING_AI_SETTINGS_ID, readingAiSettingsInput, type ReadingAiSettingsDoc } from '@/features/reading/interpretationRules'
import { encryptSecret, hasEncryptionKey } from '../crypto'
import { AdminError, adminAction } from '../server/action'
import { aiInputSchema, buildAiDoc, type AiSettings } from './settings'

export const saveAiSettings = adminAction('ai.settings.save', aiInputSchema, async (input, ctx) => {
  if (!hasEncryptionKey()) throw new AdminError('encryption_key_missing')
  const settings = (await getDb()).collection<AiSettings>('settings')
  const existing = await settings.findOne({ _id: 'ai' })
  const { doc, keyChanged } = buildAiDoc(existing, input, (plain) => encryptSecret(plain), new Date())
  await settings.replaceOne({ _id: 'ai' }, doc, { upsert: true })
  resetAiConfig()
  resetReadingAiSettings()
  ctx.audit('settings:ai', {
    provider: doc.provider,
    baseUrl: doc.baseUrl,
    model: doc.model,
    qualityModel: doc.qualityModel,
    // Names avoid the audit sanitiser's secret pattern so the flags stay readable.
    credentialChanged: keyChanged,
    credentialCleared: input.clearApiKey,
  })
  return null
})

export interface AiTestResult {
  configured: boolean
  source: 'settings' | 'environment' | null
  endpoint: string | null
  results: AiProbeResult[]
}

/** One tiny request per model with the configuration that is active right now (save first). */
export const testAiSettings = adminAction(
  'ai.settings.test',
  z.object({}),
  async (): Promise<AiTestResult> => {
    resetAiConfig()
    const probe = await probeAi()
    if (!probe) return { configured: false, source: null, endpoint: null, results: [] }
    return { configured: true, source: probe.source, endpoint: probe.endpoint, results: probe.results }
  },
  { audit: false },
)

/** Generated public horoscopes: which languages and kinds are switched on (src/features/astro/fresh/settings.ts). */
export const saveHoroscopeTextSettings = adminAction('ai.horoscopes.save', z.object({ enabled: freshSwitchesSchema }), async (input, ctx) => {
  const doc: HoroscopeTextSettingsDoc = { _id: HOROSCOPE_TEXT_SETTINGS_ID, enabled: input.enabled, updatedAt: new Date() }
  await (await getDb()).collection<HoroscopeTextSettingsDoc>('settings').replaceOne({ _id: HOROSCOPE_TEXT_SETTINGS_ID }, doc, { upsert: true })
  // Pages, the tomorrow hub and the sitemap read the switches: each is rebuilt on its next request
  // (stale, not { expire: 0 }: see src/features/astro/rollover.ts).
  revalidateTag(FRESH_TAGS.settings, 'max')
  ctx.audit('settings:horoscopeTexts', input.enabled)
  return null
})

/** Personal reading interpretations (src/features/reading/interpretation.ts): switch, languages, daily limits. */
export const saveReadingAiSettings = adminAction('ai.reading.save', readingAiSettingsInput, async (input, ctx) => {
  const doc: ReadingAiSettingsDoc = { _id: READING_AI_SETTINGS_ID, enabled: input.enabled, locales: input.locales, limits: input.limits, updatedAt: new Date() }
  await (await getDb()).collection<ReadingAiSettingsDoc>('settings').replaceOne({ _id: READING_AI_SETTINGS_ID }, doc, { upsert: true })
  resetReadingAiSettings()
  ctx.audit('settings:readingAi', input)
  return null
})
