/**
 * Personal interpretation of a drawn reading (AI): input, output and the rules around it.
 * Pure module (no I/O, no Node APIs), shared by the route, the result view and the tests.
 *
 *   POST /api/readings/interpretation  InterpretationBody → InterpretationResponse
 *
 * A reading never depends on it: every path that is not "ok" leaves the result exactly as
 * it was before (static card texts), see src/features/reading/interpretation.ts.
 */
import { z } from 'zod'
import type { PersonalInterpretation } from '@/db/schemas/readings'
import { LOCALES, type Locale } from '@/routes/locales'
import { DECK_SIZE, LAYOUTS, MAX_QUESTION_LENGTH, TOPICS, type LayoutType, type TopicId } from './logic'
import type { NoticeKind } from './sensitivity'

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------

const LAYOUT_IDS = Object.keys(LAYOUTS) as [LayoutType, ...LayoutType[]]
const TOPIC_IDS = TOPICS.map((t) => t.id) as [TopicId, ...TopicId[]]
/** The largest spread there is (new layouts are picked up automatically). */
export const MAX_SPREAD_CARDS = Math.max(...Object.values(LAYOUTS).map((l) => l.positions.length))

/** Control characters out, whitespace collapsed, capped at MAX_QUESTION_LENGTH. */
export function cleanQuestion(value: string | null | undefined): string | null {
  if (!value) return null
  const text = value
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_QUESTION_LENGTH)
    .trim()
  return text || null
}

export const InterpretationBody = z
  .object({
    locale: z.enum(LOCALES),
    topic: z.enum(TOPIC_IDS),
    subtopic: z.string().max(40).nullable().optional().transform((v) => v || null),
    // Accepts a little more than the cap (pasted text), then cuts it: the textarea caps it anyway.
    question: z.string().max(MAX_QUESTION_LENGTH * 4).nullable().optional().transform(cleanQuestion),
    layout: z.enum(LAYOUT_IDS),
    cards: z
      .array(z.object({ id: z.number().int().min(0).max(DECK_SIZE - 1), reversed: z.boolean(), position: z.string().max(40) }))
      .min(1)
      .max(MAX_SPREAD_CARDS),
  })
  .superRefine((body, ctx) => {
    const positions = LAYOUTS[body.layout].positions
    const ids = body.cards.map((c) => c.id)
    if (body.cards.length !== positions.length || body.cards.some((c, i) => c.position !== positions[i]) || new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', message: 'cards_do_not_match_layout' })
    }
    const topic = TOPICS.find((t) => t.id === body.topic)!
    if (body.subtopic !== null && !(topic.subtopics as readonly string[]).includes(body.subtopic)) {
      ctx.addIssue({ code: 'custom', path: ['subtopic'], message: 'unknown_subtopic' })
    }
  })
export type InterpretationInput = z.output<typeof InterpretationBody>

// ---------------------------------------------------------------------------
// Sensitive questions
// ---------------------------------------------------------------------------

export { NOTICE_KINDS, detectSensitivity, type NoticeKind, type Sensitivity } from './sensitivity'

// ---------------------------------------------------------------------------
// AI output
// ---------------------------------------------------------------------------

/** What the model must answer (response_format json_object), checked by parseAiInterpretation. */
export const AI_SAFETY = ['none', 'health', 'legal', 'financial', 'selfHarm'] as const

const NO_LINKS = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|io|de|ru|xyz|ly)\b)/i

/** Markdown emphasis and stray quotes the model sometimes adds; the UI styles the text itself. */
function tidy(text: string): string {
  return text
    .replace(/\*\*|__|`+|^#+\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const prose = (min: number, max: number) =>
  z
    .string()
    .transform(tidy)
    .pipe(z.string().min(min).max(max))
    .refine((s) => !NO_LINKS.test(s), 'no_links')

const aiOutputSchema = z.object({
  safety: z.enum(AI_SAFETY),
  cards: z.array(
    z.object({
      position: z.string(),
      interpretation: prose(40, 900),
      reflection: prose(8, 260),
    }),
  ),
  synthesis: prose(60, 1400),
  closingReflection: prose(8, 300),
})

/** The stored interpretation (cache and saved reading): src/db/schemas/readings.ts. */
export type { PersonalInterpretation }

/** The browser shape (createdAt as an ISO string, no model name). */
export type PersonalInterpretationDto = Omit<PersonalInterpretation, 'createdAt' | 'model'> & { createdAt: string }

export const toInterpretationDto = (p: PersonalInterpretation): PersonalInterpretationDto => ({
  cards: p.cards,
  synthesis: p.synthesis,
  closing: p.closing,
  notice: p.notice,
  lang: p.lang,
  createdAt: p.createdAt.toISOString(),
})

export type ParsedInterpretation =
  | { ok: true; safety: (typeof AI_SAFETY)[number]; cards: { position: string; text: string; reflection: string }[]; synthesis: string; closing: string }
  | { ok: false; reason: 'invalid_json' | 'invalid_shape' | 'positions_mismatch' }

/** First JSON object in a reply (some providers wrap it in a ``` fence despite json mode). */
function extractJson(content: string): unknown {
  const trimmed = content.trim()
  const start = trimmed.indexOf('{')
  const end = trimmed.lastIndexOf('}')
  if (start < 0 || end <= start) return undefined
  try {
    return JSON.parse(trimmed.slice(start, end + 1))
  } catch {
    return undefined
  }
}

/** Strict check of the model's answer: shape, lengths, no links, exactly the spread's positions in order. */
export function parseAiInterpretation(content: string, positions: readonly string[]): ParsedInterpretation {
  const json = extractJson(content)
  if (json === undefined) return { ok: false, reason: 'invalid_json' }
  const parsed = aiOutputSchema.safeParse(json)
  if (!parsed.success) return { ok: false, reason: 'invalid_shape' }
  const out = parsed.data
  if (out.cards.length !== positions.length || out.cards.some((c, i) => c.position !== positions[i])) {
    return { ok: false, reason: 'positions_mismatch' }
  }
  return {
    ok: true,
    safety: out.safety,
    cards: out.cards.map((c) => ({ position: c.position, text: c.interpretation, reflection: c.reflection })),
    synthesis: out.synthesis,
    closing: out.closingReflection,
  }
}

// ---------------------------------------------------------------------------
// Response
// ---------------------------------------------------------------------------

export type FallbackReason = 'disabled' | 'unconfigured' | 'limit' | 'timeout' | 'error' | 'invalid'

export type InterpretationResponse =
  /** `id` identifies the cached text (the save request sends it so the saved reading keeps it). */
  | { status: 'ok'; id: string; interpretation: PersonalInterpretationDto }
  /** Self-harm: no reading text, help resources instead. */
  | { status: 'safety'; notice: 'selfHarm' }
  /** Static texts as before; `notice` is the keyword check's note, if any. */
  | { status: 'fallback'; reason: FallbackReason; notice: NoticeKind | null }

// ---------------------------------------------------------------------------
// Admin switch and limits
// ---------------------------------------------------------------------------

export const READING_AI_SETTINGS_ID = 'readingAi'

export interface ReadingAiLimits {
  /** Per day for visitors without Premium (per account when signed in, else per IP). 0 = none. */
  freeDaily: number
  /** Per day and account with Premium. 0 = no limit. */
  premiumDaily: number
  /** All new interpretations of the site per day (cost ceiling). 0 = no limit. */
  globalDaily: number
}

export interface ReadingAiSettingsDoc {
  _id: typeof READING_AI_SETTINGS_ID
  enabled: boolean
  locales: Partial<Record<Locale, boolean>>
  limits: Partial<ReadingAiLimits>
  updatedAt: Date
}

export interface ReadingAiSettings {
  enabled: boolean
  locales: Record<Locale, boolean>
  limits: ReadingAiLimits
}

export const DEFAULT_READING_AI_LIMITS: ReadingAiLimits = { freeDaily: 3, premiumDaily: 40, globalDaily: 3000 }

const limit = z.number().int().min(0).max(100_000)
export const readingAiSettingsInput = z.object({
  enabled: z.boolean(),
  locales: z.object(Object.fromEntries(LOCALES.map((l) => [l, z.boolean()])) as Record<Locale, z.ZodBoolean>),
  limits: z.object({ freeDaily: limit, premiumDaily: limit, globalDaily: limit }),
})
export type ReadingAiSettingsInput = z.infer<typeof readingAiSettingsInput>

/**
 * The stored settings over the defaults. Without a document the feature is on exactly when
 * an AI provider is configured; every language is on unless switched off.
 */
export function resolveReadingAiSettings(doc: Pick<ReadingAiSettingsDoc, 'enabled' | 'locales' | 'limits'> | null | undefined, aiConfigured: boolean): ReadingAiSettings {
  const locales = Object.fromEntries(LOCALES.map((l) => [l, doc?.locales?.[l] ?? true])) as Record<Locale, boolean>
  const limits = { ...DEFAULT_READING_AI_LIMITS }
  for (const k of Object.keys(limits) as (keyof ReadingAiLimits)[]) {
    const v = doc?.limits?.[k]
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0) limits[k] = v
  }
  return { enabled: typeof doc?.enabled === 'boolean' ? doc.enabled : aiConfigured, locales, limits }
}

/** Why a request gets the static texts before anything is counted, or null when the AI may run. */
export function availability(settings: ReadingAiSettings, aiConfigured: boolean, locale: Locale): 'disabled' | 'unconfigured' | null {
  if (!settings.enabled || !settings.locales[locale]) return 'disabled'
  if (!aiConfigured) return 'unconfigured'
  return null
}

export type Caller = { kind: 'premium'; userId: string } | { kind: 'free'; userId: string } | { kind: 'anonymous'; ipHash: string }

export interface LimitRule {
  key: string
  limit: number
}

/** The daily counters a new interpretation counts against (a limit of 0 means none, except for free visitors). */
export function limitRules(caller: Caller, limits: ReadingAiLimits): LimitRule[] | 'blocked' {
  const rules: LimitRule[] = []
  if (caller.kind === 'premium') {
    if (limits.premiumDaily > 0) rules.push({ key: `reading-ai:user:${caller.userId}`, limit: limits.premiumDaily })
  } else {
    // Free visitors: 0 switches the personal texts off for them (Premium keeps them).
    if (limits.freeDaily === 0) return 'blocked'
    const who = caller.kind === 'free' ? `user:${caller.userId}` : `ip:${caller.ipHash}`
    rules.push({ key: `reading-ai:${who}`, limit: limits.freeDaily })
  }
  if (limits.globalDaily > 0) rules.push({ key: 'reading-ai:global', limit: limits.globalDaily })
  return rules
}

/**
 * How long one request may take: about 15 s for small spreads, a little more for long ones
 * (the answer grows with every card). Past that the reading keeps its static texts.
 */
export const timeoutFor = (cardCount: number) => Math.min(24_000, 12_000 + cardCount * 1_000)

/** Output budget: the JSON grows with every card. */
export const maxTokensFor = (cardCount: number) => 900 + cardCount * 420
