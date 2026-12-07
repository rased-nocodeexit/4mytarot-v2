'use server'

import { z } from 'zod'
import { getDb } from '@/db/client'
import { probeAi, resetAiConfig, type AiProbeResult } from '@/features/personal/ai'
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
