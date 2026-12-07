'use server'

import { z } from 'zod'
import { loadCards } from '@/features/cards/server'
import { aiConfigured, geminiChat, PREVIEW_MODEL } from '@/features/personal/ai'
import { AiError } from '@/features/personal/generators/types'
import { AdminError, adminAction } from '../server/action'
import {
  DECK_SIZE,
  VARIANT_LANGUAGES,
  attemptTemperatures,
  buildDePrompt,
  buildTrPrompt,
  firstVariant,
  parseVariantResponse,
  type VariantCardInput,
  type VariantResult,
} from './variantPrompts'

/**
 * Port of v1 supabase/functions/generate-tarot-variants(-tr): one card per call; the client
 * loops over the deck (v1 useTarotVariantGenerator). The card texts come from the server-side
 * tables (v1 sent them from the browser), so the endpoint cannot relay arbitrary prompts.
 */
export const generateTarotVariants = adminAction(
  'tarotVariants.generate',
  z.object({
    cardId: z.number().int().min(0).max(DECK_SIZE - 1),
    language: z.enum(VARIANT_LANGUAGES),
  }),
  async ({ cardId, language }, ctx): Promise<VariantResult> => {
    ctx.audit(`tarotVariants:${language}:${cardId}`)
    if (!(await aiConfigured())) throw new AdminError('ai_unavailable')

    const [de, tr] = await Promise.all([loadCards('de'), language === 'tr' ? loadCards('tr') : null])
    const deCard = de.card(cardId)
    if (!deCard.name) throw new AdminError('not_found')
    const trCard = tr?.card(cardId)

    const input: VariantCardInput = {
      id: cardId,
      name: deCard.name,
      nameTr: trCard?.name || deCard.name,
      keywords: deCard.keywords,
      keywordsTr: trCard?.keywords?.length ? trCard.keywords : deCard.keywords,
      upright: firstVariant(deCard.upright),
      reversed: firstVariant(deCard.reversed),
      advice: firstVariant(deCard.advice),
      loveContext: firstVariant(deCard.loveContext),
      careerContext: firstVariant(deCard.careerContext),
      spiritualContext: firstVariant(deCard.spiritualContext),
    }
    const prompt = language === 'tr' ? buildTrPrompt(input) : buildDePrompt(input)

    let lastReason = 'parse'
    for (const [attempt, temperature] of attemptTemperatures(language).entries()) {
      // v1 waited 1 s before the retry
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 1000))
      let content: string
      try {
        content = (await geminiChat({ system: prompt.system, user: prompt.user, temperature, timeoutMs: 120_000, model: PREVIEW_MODEL })).content
      } catch (error) {
        if (error instanceof AiError) {
          if (error.code === 'AI_UNAVAILABLE') throw new AdminError('ai_unavailable')
          if (error.code === 'AI_RATE_LIMIT') throw new AdminError('rate_limited')
          console.error('[admin:tarotVariants.generate]', error.message)
          throw new AdminError('ai_failed')
        }
        throw error
      }
      const parsed = parseVariantResponse(content, language)
      if (parsed.ok) {
        const target = language === 'tr' && trCard ? trCard : deCard
        return {
          cardId,
          cardName: language === 'tr' ? input.nameTr! : deCard.name,
          name: target.name,
          keywords: [...target.keywords],
          variants: parsed.variants,
        }
      }
      lastReason = parsed.reason
    }
    console.error(`[admin:tarotVariants.generate] card ${cardId} (${language}): invalid AI response (${lastReason})`)
    throw new AdminError('ai_failed')
  },
)
