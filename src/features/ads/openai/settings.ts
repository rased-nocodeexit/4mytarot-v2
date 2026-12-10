/**
 * ChatGPT Ads settings as the owner edits them in the admin (Admin → ChatGPT Ads).
 * Pure logic, no I/O. Stored in `settings` under _id "openaiAds"; the Conversions API key is
 * AES-256-GCM encrypted like the SMTP password and AI key and never reaches the browser.
 * The last send result lives in a second document, _id "openaiAdsStatus".
 */
import { z } from 'zod'
import { OPENAI_PIXEL_ID } from './shared'

export interface AdsSettings {
  _id: 'openaiAds'
  /** Master switch for pixel and Conversions API. */
  enabled: boolean
  pixelId: string
  apiKeyEncrypted: string
  /** validate_only: OpenAI checks server events but does not save them. */
  testMode: boolean
  /** Send subscription_renewed for later paid periods. */
  trackRenewals: boolean
  updatedAt: Date
}

export interface AdsStatus {
  _id: 'openaiAdsStatus'
  lastSuccessAt: Date | null
  lastSuccessEvent: string | null
  lastSuccessTest: boolean
  lastErrorAt: Date | null
  lastError: string | null
  sentCount: number
}

/** Pixel ids are short opaque tokens (e.g. DVy7e8TwRxS3XLZcmg7j4P). */
export const PIXEL_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/

export const adsInputSchema = z
  .object({
    enabled: z.boolean(),
    pixelId: z.string().trim().max(64),
    /** Empty = keep the stored key. */
    apiKey: z.string().trim().max(500),
    clearApiKey: z.boolean().default(false),
    testMode: z.boolean(),
    trackRenewals: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (!PIXEL_ID_PATTERN.test(v.pixelId)) ctx.addIssue({ code: 'custom', path: ['pixelId'], message: 'invalid_pixel_id' })
    if (/\s/.test(v.apiKey)) ctx.addIssue({ code: 'custom', path: ['apiKey'], message: 'invalid_api_key' })
  })
export type AdsInput = z.output<typeof adsInputSchema>

/** What the admin browser gets (never the key, not even encrypted). */
export interface AdsPublic {
  enabled: boolean
  pixelId: string
  apiKeySet: boolean
  testMode: boolean
  trackRenewals: boolean
  updatedAt: Date | null
}

/** Before the first save: the pixel id from the owner's setup, switched on, real events. */
export const ADS_DEFAULTS: AdsPublic = {
  enabled: true,
  pixelId: OPENAI_PIXEL_ID,
  apiKeySet: false,
  testMode: false,
  trackRenewals: true,
  updatedAt: null,
}

export function toPublicAds(doc: AdsSettings | null, keySet: boolean): AdsPublic {
  if (!doc) return { ...ADS_DEFAULTS, apiKeySet: keySet }
  return { enabled: doc.enabled, pixelId: doc.pixelId, apiKeySet: keySet, testMode: doc.testMode, trackRenewals: doc.trackRenewals, updatedAt: doc.updatedAt }
}

/** The document to store. Key: new value → encrypted; empty → existing kept; clearApiKey → removed. */
export function buildAdsDoc(existing: AdsSettings | null, input: AdsInput, encrypt: (plain: string) => string, now: Date): { doc: AdsSettings; keyChanged: boolean } {
  let apiKeyEncrypted = existing?.apiKeyEncrypted ?? ''
  let keyChanged = false
  if (input.clearApiKey) {
    keyChanged = apiKeyEncrypted !== ''
    apiKeyEncrypted = ''
  } else if (input.apiKey !== '') {
    apiKeyEncrypted = encrypt(input.apiKey)
    keyChanged = true
  }
  return {
    doc: {
      _id: 'openaiAds',
      enabled: input.enabled,
      pixelId: input.pixelId,
      apiKeyEncrypted,
      testMode: input.testMode,
      trackRenewals: input.trackRenewals,
      updatedAt: now,
    },
    keyChanged,
  }
}
