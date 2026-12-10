'use server'

import { z } from 'zod'
import { getDb } from '@/db/client'
import { ADS_TAG, loadAdsConfig, recordAdsResult, resetAdsConfig } from '@/features/ads/openai/config.server'
import { postEvents, type SendResult } from '@/features/ads/openai/conversions'
import { adsInputSchema, buildAdsDoc, type AdsSettings } from '@/features/ads/openai/settings'
import { SUBSCRIPTION_CREATED } from '@/features/ads/openai/shared'
import { revalidateContent } from '@/server/revalidate'
import { absoluteUrl } from '@/seo/site'
import { encryptSecret, hasEncryptionKey } from '../crypto'
import { AdminError, adminAction } from '../server/action'

export const saveAdsSettings = adminAction('ads.openai.save', adsInputSchema, async (input, ctx) => {
  if (input.apiKey && !hasEncryptionKey()) throw new AdminError('encryption_key_missing')
  const settings = (await getDb()).collection<AdsSettings>('settings')
  const existing = await settings.findOne({ _id: 'openaiAds' })
  const { doc, keyChanged } = buildAdsDoc(existing, input, (plain) => encryptSecret(plain), new Date())
  await settings.replaceOne({ _id: 'openaiAds' }, doc, { upsert: true })
  resetAdsConfig()
  // The public pages read the switch and the pixel id from a cached function.
  revalidateContent(ADS_TAG)
  ctx.audit('settings:openai-ads', {
    enabled: doc.enabled,
    pixelId: doc.pixelId,
    testMode: doc.testMode,
    trackRenewals: doc.trackRenewals,
    // Names avoid the audit sanitiser's secret pattern so the flags stay readable.
    credentialChanged: keyChanged,
    credentialCleared: input.clearApiKey,
  })
  return null
})

export interface AdsTestResult extends SendResult {
  configured: boolean
  eventId: string | null
}

/**
 * Sends one example subscription_created (EUR 1.99, plan "trial") with validate_only, so
 * OpenAI checks pixel id, key and format without counting a conversion. Uses the saved settings.
 */
export const sendAdsTestEvent = adminAction(
  'ads.openai.test',
  z.object({}),
  async (): Promise<AdsTestResult> => {
    resetAdsConfig()
    const cfg = await loadAdsConfig()
    if (!cfg.apiKey) return { configured: false, eventId: null, ok: false, status: null, detail: null }
    const eventId = `admin_test_${Date.now()}`
    const result = await postEvents({ ...cfg, testMode: true }, [
      {
        id: eventId,
        type: SUBSCRIPTION_CREATED,
        timestamp_ms: Date.now(),
        action_source: 'web',
        source_url: absoluteUrl('/'),
        data: { type: 'plan_enrollment', plan_id: 'trial', amount: 199, currency: 'EUR' },
      },
    ])
    await recordAdsResult(result, `${SUBSCRIPTION_CREATED} (Test)`, true)
    return { configured: true, eventId, ...result }
  },
  { audit: false },
)
