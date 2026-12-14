/**
 * Contract between the personal-content service (server.ts) and the per-type generators
 * (ports of v1 supabase/functions/generate-*). Generators are pure modules: no
 * 'server-only', no DB client import, no fetch — the AI call is injected — so their
 * prompt builders and parsers can be unit-tested.
 *
 * Stored `data` = the v1 table row minus id / user_id / language / created_at, with the
 * v1 snake_case column names (week_start, daily_scores, focus_card_id …). The API returns
 * `{ id, ...data, language, created_at }`, i.e. exactly the v1 row the cards, hooks and
 * PDF generators were written against.
 */
import type { Db, ObjectId } from 'mongodb'
import type { z } from 'zod'
import type { PersonalContent } from '@/db/schemas/readings'
import type { User } from '@/db/schemas/users'
import type { LifeArea, WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'

export type PersonalContentType = PersonalContent['type']

export type AiErrorCode = 'AI_UNAVAILABLE' | 'AI_RATE_LIMIT' | 'AI_PAYMENT_REQUIRED' | 'AI_ERROR' | 'AI_PARSE_ERROR'

export class AiError extends Error {
  constructor(
    readonly code: AiErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'AiError'
  }
  get status() {
    return { AI_UNAVAILABLE: 503, AI_RATE_LIMIT: 429, AI_PAYMENT_REQUIRED: 402, AI_ERROR: 502, AI_PARSE_ERROR: 502 }[this.code]
  }
}

/** v1 generate-weekly-horoscope, -monthly-message, -annual-reading, -astro-chart, -lexicon-entry, -seo-article, -tarot-variants(-tr), update-seo-modules. */
export const PREVIEW_MODEL = 'gemini-3-flash-preview'

export interface AiRequest {
  system?: string
  user: string
  maxTokens?: number
  temperature?: number
  /** response_format json_object */
  json?: boolean
  timeoutMs?: number
  /** Model for this request (v1 chose per edge function); GEMINI_MODEL in the env overrides it. */
  model?: string
  /**
   * Keep the model's thinking short (interactive requests with a tight timeout). Sent as
   * reasoning_effort "low" to Google's Gemini endpoint only; other providers ignore it.
   */
  quick?: boolean
}
export interface AiResponse {
  content: string
  model: string
}
export type AiChat = (req: AiRequest) => Promise<AiResponse>

/**
 * Who may generate/read a type (v1 rules):
 *  - premium:  getEntitlements().premium (subscription, manual grant or unused premium purchase)
 *              = v1 common/entitlement.ts requireEntitlement
 *  - yearly:   active yearly subscription (or manual grant) — v1 checkYearlySubscription
 *  - signedIn: any signed-in account
 */
export type AccessRule = 'premium' | 'yearly' | 'signedIn'

export interface UserSigns {
  sun: WesternSign | null
  moon: WesternSign | null
  rising: WesternSign | null
}

export interface GenerationInput {
  user: Pick<User, '_id' | 'email' | 'displayName' | 'preferredLanguage' | 'birth' | 'signOverrides' | 'emailOptIns' | 'weeklyImpulseTheme' | 'createdAt'>
  /** Effective signs: manual overrides, else calculated from the birth data. */
  signs: UserSigns
  locale: Locale
  periodKey: string
  /** The moment of generation (period boundaries are derived from it). */
  now: Date
  lifeArea?: LifeArea
  /** Sign requested by a public horoscope page (v1 ignored it for most types). */
  sign?: WesternSign
  /** Validated, type-specific request extras (e.g. personal summary input). */
  extra?: Record<string, unknown>
  /** Read-only access for generators that need history (archives, previous periods). */
  db: Db
  userId: ObjectId
}

export interface GenerationResult {
  data: Record<string, unknown>
  sunSign: WesternSign | null
  moonSign: WesternSign | null
  /** Model that produced the text; null when a v1 fallback text was used. */
  model: string | null
}

export interface PersonalGenerator {
  type: PersonalContentType
  access: AccessRule
  /** Period key for "now" (see personalContentSchema.periodKey). */
  periodKey(now: Date, opts: { lifeArea?: LifeArea }): string
  /** Optional request extras accepted by POST /api/personal/:type (validated, then passed as input.extra). */
  extra?: z.ZodType<Record<string, unknown>>
  generate(input: GenerationInput, ai: AiChat): Promise<GenerationResult>
}
