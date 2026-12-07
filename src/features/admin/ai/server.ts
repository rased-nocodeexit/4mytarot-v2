import 'server-only'
import { getDb } from '@/db/client'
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
