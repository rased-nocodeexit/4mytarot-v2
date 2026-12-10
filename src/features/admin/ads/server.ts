import 'server-only'
import { getDb } from '@/db/client'
import { toPublicAds, type AdsPublic, type AdsSettings, type AdsStatus } from '@/features/ads/openai/settings'
import { hasEncryptionKey } from '../crypto'

export interface AdsState {
  settings: AdsPublic
  /** No key in the admin, OPENAI_ADS_CAPI_KEY in the server environment: that key is used. */
  envFallback: boolean
  encryptionKey: boolean
  status: Omit<AdsStatus, '_id'> | null
}

export async function loadAdsState(): Promise<AdsState> {
  const col = (await getDb()).collection<AdsSettings | AdsStatus>('settings')
  const [doc, status] = await Promise.all([
    col.findOne({ _id: 'openaiAds' }) as Promise<AdsSettings | null>,
    col.findOne({ _id: 'openaiAdsStatus' }) as Promise<AdsStatus | null>,
  ])
  const keySet = Boolean(doc?.apiKeyEncrypted)
  return {
    settings: toPublicAds(doc, keySet),
    envFallback: !keySet && Boolean(process.env.OPENAI_ADS_CAPI_KEY?.trim()),
    encryptionKey: hasEncryptionKey(),
    status: status
      ? {
          lastSuccessAt: status.lastSuccessAt ?? null,
          lastSuccessEvent: status.lastSuccessEvent ?? null,
          lastSuccessTest: Boolean(status.lastSuccessTest),
          lastErrorAt: status.lastErrorAt ?? null,
          lastError: status.lastError ?? null,
          sentCount: status.sentCount ?? 0,
        }
      : null,
  }
}
