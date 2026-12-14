import 'server-only'
import { createHash } from 'node:crypto'
import { getDb } from '@/db/client'
import { loadCards } from '@/features/cards/server'
import { aiConfigured, geminiChat } from '@/features/personal/ai'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { getSessionUser } from '@/server/auth/session'
import { getEntitlements } from '@/server/entitlements'
import { clientIpHash, rateLimit } from '@/server/rateLimit'
import { pickVariant, positionDescKey, positionLabelKey, topicTheme } from './logic'
import type { PromptCard, PromptInput } from './interpretationPrompt'
import {
  READING_AI_SETTINGS_ID,
  resolveReadingAiSettings,
  type InterpretationInput,
  type InterpretationResponse,
  type PersonalInterpretation,
  type ReadingAiSettings,
  type ReadingAiSettingsDoc,
} from './interpretationRules'
import { isSameReading, runInterpretation, type CachedInterpretation, type InterpretationDeps } from './interpretationService'

/**
 * Server side of the personal interpretation (POST /api/readings/interpretation): settings,
 * cache, daily limits and the AI call (src/features/personal/ai.ts, the provider configured
 * in admin → KI-Einstellungen). The decision path itself is interpretationService.ts.
 *
 * Cache: one document per reading in `readingInterpretations`, _id = a hash of everything
 * the text depends on (language, topic, question, layout, cards). Re-renders, a second tab
 * or a retry get the stored text without another AI call or limit hit. The question itself
 * is not stored. Documents expire after 7 days; a saved reading keeps its own copy.
 */

/** Bump when the prompt changes in a way that should not reuse older answers. */
const PROMPT_VERSION = 1
const KEEP_MS = 7 * 24 * 3600 * 1000
const DAY_SECONDS = 24 * 3600

export interface InterpretationDoc {
  _id: string
  locale: Locale
  layout: string
  cards: { id: number; reversed: boolean; position: string }[]
  entry: CachedInterpretation
  createdAt: Date
  expiresAt: Date
}

const collection = async () => (await getDb()).collection<InterpretationDoc>('readingInterpretations')

export function interpretationId(input: InterpretationInput): string {
  return createHash('sha256')
    .update(
      JSON.stringify([
        PROMPT_VERSION,
        input.locale,
        input.topic,
        input.subtopic,
        input.question,
        input.layout,
        input.cards.map((c) => [c.id, c.reversed, c.position]),
      ]),
    )
    .digest('hex')
}

// ---- settings (read at most every 30 s per process; saving clears it) ----------------

const SETTINGS_MS = 30_000
let settingsCache: { at: number; value: { settings: ReadingAiSettings; configured: boolean } } | null = null

export function resetReadingAiSettings(): void {
  settingsCache = null
}

export async function readingAiSettings(): Promise<{ settings: ReadingAiSettings; configured: boolean }> {
  if (settingsCache && Date.now() - settingsCache.at < SETTINGS_MS) return settingsCache.value
  let doc: ReadingAiSettingsDoc | null = null
  try {
    doc = await (await getDb()).collection<ReadingAiSettingsDoc>('settings').findOne({ _id: READING_AI_SETTINGS_ID })
  } catch (error) {
    console.error('[reading-ai] settings could not be read', error)
  }
  const configured = await aiConfigured()
  const value = { settings: resolveReadingAiSettings(doc, configured), configured }
  settingsCache = { at: Date.now(), value }
  return value
}

// ---- prompt data ---------------------------------------------------------------------

const asText = (value: string | readonly string[] | undefined) => pickVariant(value, 0)

async function promptInput(input: InterpretationInput): Promise<PromptInput> {
  const [{ t, has }, cards] = await Promise.all([getTranslator(input.locale), loadCards(input.locale)])
  const theme = topicTheme(input.topic)
  const promptCards: PromptCard[] = input.cards.map((c) => {
    const card = cards.card(c.id)
    const labelKey = positionLabelKey(c.position, input.layout)
    const descKey = positionDescKey(c.position, input.layout)
    const context =
      theme === 'love' ? card.loveContext : theme === 'career' ? card.careerContext : theme === 'spirituality' ? card.spiritualContext : card.advice
    return {
      position: c.position,
      positionLabel: has(labelKey) ? t(labelKey) : c.position,
      positionMeaning: has(descKey) ? t(descKey) : '',
      name: card.name,
      reversed: c.reversed,
      keywords: card.keywords,
      meaning: asText(c.reversed ? card.reversed : card.upright),
      topicContext: asText(context),
    }
  })
  const spreadKey = `reading.layout.${input.layout}`
  return {
    locale: input.locale,
    topic: input.topic,
    subtopic: input.subtopic,
    spreadName: has(spreadKey) ? t(spreadKey) : input.layout,
    question: input.question,
    cards: promptCards,
  }
}

// ---- the request ---------------------------------------------------------------------

const deps: InterpretationDeps = {
  settings: readingAiSettings,
  async cached(id) {
    const doc = await (await collection()).findOne({ _id: id })
    return doc && doc.expiresAt.getTime() > Date.now() ? doc.entry : null
  },
  async store(id, input, entry) {
    const now = new Date()
    await (await collection()).replaceOne(
      { _id: id },
      { locale: input.locale, layout: input.layout, cards: input.cards, entry, createdAt: now, expiresAt: new Date(now.getTime() + KEEP_MS) },
      { upsert: true },
    )
  },
  async caller() {
    const session = await getSessionUser()
    if (!session) return { kind: 'anonymous', ipHash: await clientIpHash() }
    const userId = session.user._id.toHexString()
    const entitlements = await getEntitlements(session.user._id)
    return entitlements.premium ? { kind: 'premium', userId } : { kind: 'free', userId }
  },
  hit: (rule) => rateLimit(rule.key, rule.limit, DAY_SECONDS),
  promptInput,
  ai: geminiChat,
  now: () => new Date(),
  log: (message, detail) => (detail === undefined ? console.warn(`[reading-ai] ${message}`) : console.warn(`[reading-ai] ${message}`, detail)),
}

export async function interpretReading(input: InterpretationInput): Promise<InterpretationResponse> {
  try {
    return await runInterpretation(input, interpretationId(input), deps)
  } catch (error) {
    // Database or anything else unexpected: the reading keeps its static texts.
    console.error('[reading-ai] request failed', error)
    return { status: 'fallback', reason: 'error', notice: null }
  }
}

/**
 * The stored interpretation for a reading being saved, when `id` belongs to exactly these
 * cards (the browser only sends the id; the text comes from the server's own cache).
 */
export async function interpretationForSave(
  id: string | null | undefined,
  reading: { layout: string; cards: { cardId: number; reversed: boolean; position: string }[] },
): Promise<PersonalInterpretation | null> {
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return null
  try {
    const doc = await (await collection()).findOne({ _id: id })
    if (!doc || doc.entry.kind !== 'ok' || !isSameReading(doc, reading)) return null
    return doc.entry.interpretation
  } catch (error) {
    console.error('[reading-ai] interpretation for save could not be read', error)
    return null
  }
}
