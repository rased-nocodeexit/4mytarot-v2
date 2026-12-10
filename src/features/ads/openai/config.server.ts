import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { decryptSecretValue } from '@/features/admin/crypto'
import { getDb } from '@/db/client'
import { postEvents, type ConversionEvent, type ConversionsPort, type SendConfig, type SendResult } from './conversions'
import { ADS_DEFAULTS, type AdsSettings, type AdsStatus } from './settings'
import { SUBSCRIPTION_RENEWED } from './shared'

/** Cache tag of the public pixel config (revalidated when the admin saves). */
export const ADS_TAG = 'openai-ads'

export interface AdsRuntimeConfig extends SendConfig {
  enabled: boolean
  trackRenewals: boolean
  /** Where the key came from: the admin settings or OPENAI_ADS_CAPI_KEY. */
  keySource: 'settings' | 'environment' | null
}

let cached: { at: number; value: AdsRuntimeConfig } | null = null
const TTL_MS = 60_000

/** Forget the cached server config (after an admin save). */
export function resetAdsConfig() {
  cached = null
}

/** Admin settings (or defaults) + the decrypted key; the environment key is the fallback. */
export async function loadAdsConfig(): Promise<AdsRuntimeConfig> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.value
  const doc = await (await getDb()).collection<AdsSettings>('settings').findOne({ _id: 'openaiAds' })
  let apiKey = ''
  let keySource: AdsRuntimeConfig['keySource'] = null
  if (doc?.apiKeyEncrypted) {
    try {
      apiKey = decryptSecretValue(doc.apiKeyEncrypted).trim()
      keySource = apiKey ? 'settings' : null
    } catch (error) {
      console.error('[OPENAI-ADS] stored API key cannot be decrypted', String(error))
    }
  }
  if (!apiKey && process.env.OPENAI_ADS_CAPI_KEY?.trim()) {
    apiKey = process.env.OPENAI_ADS_CAPI_KEY.trim()
    keySource = 'environment'
  }
  const value: AdsRuntimeConfig = {
    enabled: doc?.enabled ?? ADS_DEFAULTS.enabled,
    pixelId: doc?.pixelId || process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID || ADS_DEFAULTS.pixelId,
    testMode: doc?.testMode ?? process.env.OPENAI_ADS_VALIDATE_ONLY === '1',
    trackRenewals: doc?.trackRenewals ?? ADS_DEFAULTS.trackRenewals,
    apiKey,
    keySource,
  }
  cached = { at: Date.now(), value }
  return value
}

/** Stores the outcome of a send for the admin status panel. Never throws. */
export async function recordAdsResult(result: SendResult, eventName: string, test: boolean) {
  try {
    const col = (await getDb()).collection<AdsStatus>('settings')
    const now = new Date()
    if (result.ok) {
      await col.updateOne(
        { _id: 'openaiAdsStatus' },
        { $set: { lastSuccessAt: now, lastSuccessEvent: eventName, lastSuccessTest: test }, $inc: { sentCount: test ? 0 : 1 } },
        { upsert: true },
      )
    } else {
      const error = `${result.status ? `HTTP ${result.status}` : 'network'}${result.detail ? `: ${result.detail}` : ''}`.slice(0, 400)
      await col.updateOne({ _id: 'openaiAdsStatus' }, { $set: { lastErrorAt: now, lastError: error } }, { upsert: true })
    }
  } catch (error) {
    console.error('[OPENAI-ADS] could not record the result', String(error))
  }
}

/** The sender the Stripe webhook uses: settings are read at send time, so admin edits apply at once. */
export function adsConversionsPort(): ConversionsPort {
  return {
    async send(events: ConversionEvent[]) {
      const cfg = await loadAdsConfig()
      if (!cfg.enabled || !cfg.apiKey) return
      const wanted = cfg.trackRenewals ? events : events.filter((e) => e.custom_event_name !== SUBSCRIPTION_RENEWED)
      if (wanted.length === 0) return
      const result = await postEvents(cfg, wanted)
      await recordAdsResult(result, wanted.map((e) => e.custom_event_name ?? e.type).join(', '), cfg.testMode)
    },
  }
}

/** For the public layout: is the pixel on, and with which id (cached, revalidated on save). */
export async function publicPixelConfig(): Promise<{ enabled: boolean; pixelId: string }> {
  'use cache'
  cacheLife('days')
  cacheTag(ADS_TAG)
  try {
    const doc = await (await getDb()).collection<AdsSettings>('settings').findOne({ _id: 'openaiAds' }, { projection: { enabled: 1, pixelId: 1 } })
    return {
      enabled: doc?.enabled ?? ADS_DEFAULTS.enabled,
      pixelId: doc?.pixelId || process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID || ADS_DEFAULTS.pixelId,
    }
  } catch {
    return { enabled: ADS_DEFAULTS.enabled, pixelId: process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID || ADS_DEFAULTS.pixelId }
  }
}
