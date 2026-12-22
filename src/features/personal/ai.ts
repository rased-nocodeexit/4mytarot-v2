import 'server-only'
import { getDb } from '@/db/client'
import { decryptSecretValue } from '@/features/admin/crypto'
import type { AiSettings } from '@/features/admin/ai/settings'
import type { AiChat, AiRequest, AiResponse } from './generators/types'
import { isCreditExhausted } from './generators/sharedA'
import { AiError, PREVIEW_MODEL } from './generators/types'

/**
 * Text generation through the OpenAI-compatible "chat/completions" protocol.
 *
 * Which provider answers is decided, in this order:
 *   1. the settings saved in the admin (AI settings: provider, endpoint, key, two models),
 *   2. the environment: GEMINI_API_KEY (+ GEMINI_MODEL, GEMINI_BASE_URL), as in v1.
 * With neither, every generation fails with AI_UNAVAILABLE (503) instead of storing
 * placeholder text.
 *
 * Models: v1 chose one per function, DEFAULT_MODEL or PREVIEW_MODEL (weekly horoscope,
 * monthly message, annual reading, astro chart, admin content generators). Saved settings
 * map those two onto their "model" and "quality model"; GEMINI_MODEL overrides both in the
 * environment path.
 */
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
export const DEFAULT_MODEL = 'gemini-2.5-flash'
export { PREVIEW_MODEL }

export interface AiConfig {
  source: 'settings' | 'environment'
  endpoint: string
  key: string
  model: (requested?: string) => string
}

/** Saved settings are read at most every 30 s per process; saving them clears this. */
const CACHE_MS = 30_000
let cached: { at: number; value: AiConfig | null } | null = null

export function resetAiConfig(): void {
  cached = null
}

function environmentConfig(): AiConfig | null {
  const key = process.env.GEMINI_API_KEY?.trim()
  if (!key) return null
  return {
    source: 'environment',
    endpoint: process.env.GEMINI_BASE_URL?.trim() || GEMINI_ENDPOINT,
    key,
    model: (requested) => process.env.GEMINI_MODEL?.trim() || requested || DEFAULT_MODEL,
  }
}

function settingsConfig(doc: AiSettings | null): AiConfig | null {
  if (!doc?.apiKeyEncrypted || !doc.baseUrl || !doc.model) return null
  let key: string
  try {
    key = decryptSecretValue(doc.apiKeyEncrypted).trim()
  } catch (error) {
    // Wrong or missing SETTINGS_ENCRYPTION_KEY: fall back to the environment, loudly.
    console.error('[ai] stored API key cannot be decrypted', error)
    return null
  }
  if (!key) return null
  return {
    source: 'settings',
    endpoint: doc.baseUrl,
    key,
    model: (requested) => (requested === PREVIEW_MODEL ? doc.qualityModel || doc.model : doc.model),
  }
}

export async function aiConfig(): Promise<AiConfig | null> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value
  let doc: AiSettings | null = null
  try {
    doc = await (await getDb()).collection<AiSettings>('settings').findOne({ _id: 'ai' })
  } catch (error) {
    console.error('[ai] settings could not be read', error)
  }
  const value = settingsConfig(doc) ?? environmentConfig()
  cached = { at: Date.now(), value }
  return value
}

export const aiConfigured = async (): Promise<boolean> => (await aiConfig()) !== null

interface RawAnswer {
  status: number
  content: string
  /** The provider's own error text (first 300 characters), for the admin's connection test. */
  detail: string | null
}

/** The "error.message" of a provider's JSON error body (object or one-element array), else the raw text. */
function providerMessage(body: string): string {
  try {
    const parsed: unknown = JSON.parse(body)
    const first = Array.isArray(parsed) ? parsed[0] : parsed
    const error = (first as { error?: unknown } | null)?.error
    const message = typeof error === 'string' ? error : (error as { message?: unknown } | null | undefined)?.message
    if (typeof message === 'string' && message) return message
  } catch {
    /* not JSON */
  }
  return body
}

const hostOf = (endpoint: string) => {
  try {
    return new URL(endpoint).hostname
  } catch {
    return ''
  }
}
const isGoogleEndpoint = (endpoint: string) => hostOf(endpoint) === 'generativelanguage.googleapis.com'
// DeepSeek thinks by default: slower than the reading's time limit, and the reasoning counts
// against max_tokens, which can cut the JSON off. Every call here wants the plain answer.
const isDeepSeekEndpoint = (endpoint: string) => hostOf(endpoint) === 'api.deepseek.com'

async function request(config: AiConfig, model: string, req: AiRequest): Promise<RawAnswer> {
  const res = await fetch(config.endpoint, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [...(req.system ? [{ role: 'system', content: req.system }] : []), { role: 'user', content: req.user }],
      ...(req.maxTokens ? { max_tokens: req.maxTokens } : {}),
      ...(req.temperature !== undefined ? { temperature: req.temperature } : {}),
      ...(req.json ? { response_format: { type: 'json_object' } } : {}),
      // Gemini's OpenAI-compatible API maps this to a small thinking budget; other APIs may reject it.
      ...(req.quick && isGoogleEndpoint(config.endpoint) ? { reasoning_effort: 'low' } : {}),
      ...(isDeepSeekEndpoint(config.endpoint) ? { thinking: { type: 'disabled' } } : {}),
    }),
    signal: AbortSignal.timeout(req.timeoutMs ?? 60_000),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    return { status: res.status, content: '', detail: providerMessage(text).replace(/\s+/g, ' ').trim().slice(0, 300) || null }
  }
  const data = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[] } | null
  return { status: res.status, content: data?.choices?.[0]?.message?.content ?? '', detail: null }
}

/** Name kept from v1 (it was Gemini only); it calls whichever provider is configured. */
export const geminiChat: AiChat = async (req: AiRequest): Promise<AiResponse> => {
  const config = await aiConfig()
  if (!config) throw new AiError('AI_UNAVAILABLE', 'AI generation is not available.')
  const model = config.model(req.model)
  let answer: RawAnswer
  try {
    answer = await request(config, model, req)
  } catch (error) {
    // The cause (network, timeout) goes to the server log; the browser gets the code only.
    console.error('[ai] request failed', error)
    throw new AiError('AI_ERROR', 'AI request failed.')
  }
  if (answer.status === 402 || isCreditExhausted(answer)) {
    console.error('[ai] provider answered', answer.status, answer.detail)
    throw new AiError('AI_PAYMENT_REQUIRED', 'The AI service quota is exhausted.')
  }
  if (answer.status === 429) throw new AiError('AI_RATE_LIMIT', 'The AI service is busy. Please try again in a moment.')
  if (answer.status < 200 || answer.status >= 300) {
    console.error('[ai] provider answered', answer.status, answer.detail)
    throw new AiError('AI_ERROR', 'AI request failed.')
  }
  return { content: answer.content, model }
}

export interface AiProbeResult {
  kind: 'standard' | 'quality'
  model: string
  ok: boolean
  ms: number
  /** HTTP status, 0 when the request itself failed (DNS, timeout). */
  status: number
  /** The model's reply (first 80 characters) or the provider's error text. */
  detail: string
}

/** One tiny request per model with the active configuration (admin "test connection"). */
export async function probeAi(): Promise<{ source: AiConfig['source']; endpoint: string; results: AiProbeResult[] } | null> {
  const config = await aiConfig()
  if (!config) return null
  const models: [AiProbeResult['kind'], string][] = [['standard', config.model(DEFAULT_MODEL)]]
  const quality = config.model(PREVIEW_MODEL)
  if (quality !== models[0][1]) models.push(['quality', quality])
  const results = await Promise.all(
    models.map(async ([kind, model]): Promise<AiProbeResult> => {
      const started = Date.now()
      try {
        const answer = await request(config, model, { user: 'Reply with the single word: OK', timeoutMs: 30_000 })
        const ok = answer.status >= 200 && answer.status < 300
        return { kind, model, ok, ms: Date.now() - started, status: answer.status, detail: ok ? answer.content.trim().slice(0, 80) : (answer.detail ?? '') }
      } catch (error) {
        return { kind, model, ok: false, ms: Date.now() - started, status: 0, detail: error instanceof Error ? error.message.slice(0, 200) : 'request failed' }
      }
    }),
  )
  return { source: config.source, endpoint: config.endpoint, results }
}
