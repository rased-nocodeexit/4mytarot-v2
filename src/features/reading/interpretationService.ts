/**
 * The decision path of one personal interpretation request, with every I/O injected
 * (settings, cache, limits, caller, the AI) so each fallback can be tested. The server
 * wiring is src/features/reading/interpretation.ts.
 *
 *   self-harm words ─► safety (help resources, no AI, nothing counted)
 *   switched off / not configured ─► fallback
 *   cached ─► the stored answer (nothing counted, no AI call)
 *   over a daily limit ─► fallback
 *   AI error / timeout / invalid JSON ─► fallback
 *   otherwise ─► stored and returned
 *
 * A fallback means: the reading shows the static texts exactly as before.
 */
import type { AiChat } from '@/features/personal/generators/types'
import { buildInterpretationPrompt, type PromptInput } from './interpretationPrompt'
import {
  availability,
  detectSensitivity,
  limitRules,
  maxTokensFor,
  parseAiInterpretation,
  timeoutFor,
  toInterpretationDto,
  type Caller,
  type FallbackReason,
  type InterpretationInput,
  type InterpretationResponse,
  type LimitRule,
  type NoticeKind,
  type PersonalInterpretation,
  type ReadingAiSettings,
} from './interpretationRules'
import { LAYOUTS } from './logic'

export type CachedInterpretation = { kind: 'ok'; interpretation: PersonalInterpretation } | { kind: 'selfHarm' }

export interface InterpretationDeps {
  settings(): Promise<{ settings: ReadingAiSettings; configured: boolean }>
  cached(id: string): Promise<CachedInterpretation | null>
  store(id: string, input: InterpretationInput, entry: CachedInterpretation): Promise<void>
  caller(): Promise<Caller>
  /** Counts one hit against the rule; false when the limit is already reached. */
  hit(rule: LimitRule): Promise<boolean>
  promptInput(input: InterpretationInput): Promise<PromptInput>
  ai: AiChat
  now(): Date
  log(message: string, detail?: unknown): void
}

/** Does a cached interpretation belong to the reading being saved (same layout, cards, orientation, order)? */
export function isSameReading(
  cached: { layout: string; cards: { id: number; reversed: boolean; position: string }[] },
  saved: { layout: string; cards: { cardId: number; reversed: boolean; position: string }[] },
): boolean {
  return (
    cached.layout === saved.layout &&
    cached.cards.length === saved.cards.length &&
    cached.cards.every((c, i) => c.id === saved.cards[i].cardId && c.reversed === saved.cards[i].reversed && c.position === saved.cards[i].position)
  )
}

class Timeout extends Error {}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Timeout()), ms)
    }),
  ]).finally(() => clearTimeout(timer))
}

export async function runInterpretation(input: InterpretationInput, id: string, deps: InterpretationDeps): Promise<InterpretationResponse> {
  const sensitivity = detectSensitivity(input.question)
  if (sensitivity === 'selfHarm') return { status: 'safety', notice: 'selfHarm' }
  const notice: NoticeKind | null = sensitivity
  const fallback = (reason: FallbackReason): InterpretationResponse => ({ status: 'fallback', reason, notice })

  const { settings, configured } = await deps.settings()
  const unavailable = availability(settings, configured, input.locale)
  if (unavailable) return fallback(unavailable)

  const cached = await deps.cached(id)
  if (cached) {
    return cached.kind === 'selfHarm' ? { status: 'safety', notice: 'selfHarm' } : { status: 'ok', id, interpretation: toInterpretationDto(cached.interpretation) }
  }

  const rules = limitRules(await deps.caller(), settings.limits)
  if (rules === 'blocked') return fallback('limit')
  for (const rule of rules) if (!(await deps.hit(rule))) return fallback('limit')

  const positions = LAYOUTS[input.layout].positions
  const timeoutMs = timeoutFor(positions.length)
  let content: string
  let model: string
  try {
    const prompt = buildInterpretationPrompt(await deps.promptInput(input))
    const answer = await withTimeout(
      deps.ai({
        system: prompt.system,
        user: prompt.user,
        json: true,
        temperature: 0.8,
        maxTokens: maxTokensFor(positions.length),
        timeoutMs,
        quick: true,
      }),
      // The request aborts itself at timeoutMs; this is the backstop for a stalled body.
      timeoutMs + 1_000,
    )
    content = answer.content
    model = answer.model
  } catch (error) {
    if (error instanceof Timeout) {
      deps.log('timeout')
      return fallback('timeout')
    }
    deps.log('ai failed', error)
    return fallback('error')
  }

  const parsed = parseAiInterpretation(content, positions)
  if (!parsed.ok) {
    deps.log(`invalid answer: ${parsed.reason}`)
    return fallback('invalid')
  }
  if (parsed.safety === 'selfHarm') {
    await deps.store(id, input, { kind: 'selfHarm' })
    return { status: 'safety', notice: 'selfHarm' }
  }
  const interpretation: PersonalInterpretation = {
    cards: parsed.cards,
    synthesis: parsed.synthesis,
    closing: parsed.closing,
    notice: notice ?? (parsed.safety === 'none' ? null : parsed.safety),
    lang: input.locale,
    model,
    createdAt: deps.now(),
  }
  try {
    await deps.store(id, input, { kind: 'ok', interpretation })
  } catch (error) {
    // Shown anyway; only the saved reading will not find it later.
    deps.log('store failed', error)
  }
  return { status: 'ok', id, interpretation: toInterpretationDto(interpretation) }
}
