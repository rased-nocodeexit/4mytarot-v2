/**
 * AI provider settings (new in v2: v1 had one hard-coded Gemini key in the environment).
 * Pure logic, no I/O. Every provider is called through the OpenAI-compatible
 * "chat/completions" protocol (src/features/personal/ai.ts), so a provider is an endpoint,
 * a key and two model names. The key is AES-256-GCM encrypted like the SMTP password and
 * never leaves the server: the browser only learns whether one is stored.
 */
import { z } from 'zod'

export const AI_PROVIDER_IDS = ['gemini', 'openai', 'deepseek', 'openrouter', 'custom'] as const
export type AiProviderId = (typeof AI_PROVIDER_IDS)[number]

export interface AiProviderPreset {
  label: string
  /** Full chat-completions URL. */
  baseUrl: string
  /** Everyday texts (daily horoscope, impulses, summaries). */
  model: string
  /** Long, demanding texts (annual reading, monthly message, articles, lexicon). */
  qualityModel: string
}

/** Presets fill the form; every value stays editable (model names change over time). */
export const AI_PROVIDERS: Record<AiProviderId, AiProviderPreset> = {
  gemini: {
    label: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    model: 'gemini-2.5-flash',
    qualityModel: 'gemini-3-flash-preview',
  },
  openai: {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini',
    qualityModel: 'gpt-4o',
  },
  // Model names from api-docs.deepseek.com/quick_start/pricing (Dec 2026). Thinking is switched
  // off for this endpoint in src/features/personal/ai.ts (DeepSeek turns it on by default).
  deepseek: {
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/chat/completions',
    model: 'deepseek-flash',
    qualityModel: 'deepseek-v4-pro',
  },
  openrouter: {
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
    model: 'google/gemini-2.5-flash',
    qualityModel: 'google/gemini-2.5-pro',
  },
  custom: { label: 'Custom (OpenAI-compatible)', baseUrl: '', model: '', qualityModel: '' },
}

export interface AiSettings {
  _id: 'ai'
  provider: AiProviderId
  baseUrl: string
  model: string
  qualityModel: string
  apiKeyEncrypted: string
  updatedAt: Date
}

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/

/**
 * The URL requests go to. Accepts the full ".../chat/completions" URL or the API root
 * ("https://api.example.com/v1"). https only; plain http is allowed for a gateway on this
 * machine. Returns null for anything else.
 */
export function normaliseAiEndpoint(input: string): string | null {
  let url: URL
  try {
    url = new URL(input.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && LOCAL_HOST.test(url.hostname))) return null
  if (url.username || url.password) return null
  const path = url.pathname.replace(/\/+$/, '')
  url.pathname = path.endsWith('/chat/completions') ? path : `${path}/chat/completions`
  url.hash = ''
  return url.toString()
}

export const aiInputSchema = z
  .object({
    provider: z.enum(AI_PROVIDER_IDS),
    baseUrl: z.string().trim().max(500),
    model: z.string().trim().min(1).max(120),
    /** Empty = use `model` for everything. */
    qualityModel: z.string().trim().max(120),
    /** Empty = keep the stored key. */
    apiKey: z.string().trim().max(500),
    /** Remove the stored key (the site falls back to GEMINI_API_KEY in the environment, if set). */
    clearApiKey: z.boolean().default(false),
  })
  .superRefine((value, ctx) => {
    if (!normaliseAiEndpoint(value.baseUrl || AI_PROVIDERS[value.provider].baseUrl)) {
      ctx.addIssue({ code: 'custom', path: ['baseUrl'], message: 'invalid_url' })
    }
  })
export type AiInput = z.output<typeof aiInputSchema>

/** What the browser gets (never the key, not even encrypted). */
export interface AiPublic {
  provider: AiProviderId
  baseUrl: string
  model: string
  qualityModel: string
  apiKeySet: boolean
  updatedAt: Date | null
}

export const AI_DEFAULTS: AiPublic = {
  provider: 'gemini',
  baseUrl: AI_PROVIDERS.gemini.baseUrl,
  model: AI_PROVIDERS.gemini.model,
  qualityModel: AI_PROVIDERS.gemini.qualityModel,
  apiKeySet: false,
  updatedAt: null,
}

export function toPublicAi(doc: AiSettings | null, hasKey: boolean): AiPublic {
  if (!doc) return AI_DEFAULTS
  return { provider: doc.provider, baseUrl: doc.baseUrl, model: doc.model, qualityModel: doc.qualityModel, apiKeySet: hasKey, updatedAt: doc.updatedAt }
}

/** The document to store. Key: new value → encrypted; empty → existing kept; clearApiKey → removed. */
export function buildAiDoc(
  existing: AiSettings | null,
  input: AiInput,
  encrypt: (plain: string) => string,
  now: Date,
): { doc: AiSettings; keyChanged: boolean } {
  let apiKeyEncrypted = ''
  let keyChanged = true
  if (input.clearApiKey) apiKeyEncrypted = ''
  else if (input.apiKey !== '') apiKeyEncrypted = encrypt(input.apiKey)
  else {
    apiKeyEncrypted = existing?.apiKeyEncrypted ?? ''
    keyChanged = false
  }
  return {
    doc: {
      _id: 'ai',
      provider: input.provider,
      baseUrl: normaliseAiEndpoint(input.baseUrl || AI_PROVIDERS[input.provider].baseUrl)!,
      model: input.model,
      qualityModel: input.qualityModel,
      apiKeyEncrypted,
      updatedAt: now,
    },
    keyChanged,
  }
}
