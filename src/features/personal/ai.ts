import 'server-only'
import type { AiChat, AiRequest, AiResponse } from './generators/types'
import { AiError, PREVIEW_MODEL } from './generators/types'

/**
 * Gemini through its OpenAI-compatible endpoint (v1 edge functions called the same URL).
 * GEMINI_API_KEY is required. The model is v1's per function: DEFAULT_MODEL, or
 * PREVIEW_MODEL where v1 used it (weekly horoscope, monthly message, annual reading, astro
 * chart and the admin content generators); GEMINI_MODEL overrides both. Without a key
 * every generation fails with AI_UNAVAILABLE (503) instead of storing placeholder text.
 */
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
/** GEMINI_BASE_URL overrides the endpoint (an API gateway, or the local mock in scripts/e2e). */
const endpoint = () => process.env.GEMINI_BASE_URL?.trim() || GEMINI_ENDPOINT
export const DEFAULT_MODEL = 'gemini-2.5-flash'
export { PREVIEW_MODEL }

export const aiModel = (requested?: string) => process.env.GEMINI_MODEL?.trim() || requested || DEFAULT_MODEL
export const aiConfigured = () => Boolean(process.env.GEMINI_API_KEY?.trim())

export const geminiChat: AiChat = async (req: AiRequest): Promise<AiResponse> => {
  const key = process.env.GEMINI_API_KEY?.trim()
  if (!key) throw new AiError('AI_UNAVAILABLE', 'AI generation is not available.')
  const model = aiModel(req.model)
  let res: Response
  try {
    res = await fetch(endpoint(), {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          ...(req.system ? [{ role: 'system', content: req.system }] : []),
          { role: 'user', content: req.user },
        ],
        ...(req.maxTokens ? { max_tokens: req.maxTokens } : {}),
        ...(req.temperature !== undefined ? { temperature: req.temperature } : {}),
        ...(req.json ? { response_format: { type: 'json_object' } } : {}),
      }),
      signal: AbortSignal.timeout(req.timeoutMs ?? 60_000),
    })
  } catch (error) {
    // The cause (network, timeout) goes to the server log; the browser gets the code only.
    console.error('[ai] request failed', error)
    throw new AiError('AI_ERROR', 'AI request failed.')
  }
  if (res.status === 429) throw new AiError('AI_RATE_LIMIT', 'The AI service is busy. Please try again in a moment.')
  if (res.status === 402) throw new AiError('AI_PAYMENT_REQUIRED', 'The AI service quota is exhausted.')
  if (!res.ok) {
    console.error('[ai] gateway answered', res.status)
    throw new AiError('AI_ERROR', 'AI request failed.')
  }
  const data = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[] } | null
  return { content: data?.choices?.[0]?.message?.content ?? '', model }
}
