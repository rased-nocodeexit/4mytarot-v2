import { cacheLife, cacheTag } from 'next/cache'
import { cardFileKey, CARD_COUNT } from '@core/data/tarotCardKeys'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { buildAppLexicon, type AppLexiconEntry } from '@/features/app/lexicon'
import { loadCards } from '@/features/cards/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { TAGS, getLexiconByCard } from '@/server/content'
import { readLongform } from '@/server/markdown'

/** Cached like the lexicon page (cacheLife days, the lexicon tag: an admin edit refreshes it). */
async function cachedEntry(lang: Locale, cardId: number): Promise<AppLexiconEntry> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.lexicon, 'app-lexicon')
  const [cards, english, row, longform] = await Promise.all([loadCards(lang), loadCards('en'), getLexiconByCard(lang, cardId), readLongform('cards', lang, cardFileKey(cardId))])
  return buildAppLexicon({
    lang,
    cardId,
    card: cards.card(cardId),
    englishName: english.name(cardId),
    row: row
      ? {
          slug: row.slug,
          coreMeaning: row.coreMeaning,
          reflectionMeaning: row.reflectionMeaning,
          typicalQuestions: row.typicalQuestions,
          delimitation: row.delimitation,
          updatedAt: new Date(row.updatedAt).toISOString(),
        }
      : null,
    path: row ? href(lang, { key: 'lexiconEntry', slug: row.slug }) : null,
    longform: longform ? { meta: longform.meta, markdown: longform.markdown } : null,
  })
}

/**
 * GET /api/app/v1/lexicon/<lang>/<cardId> → one card's long lexicon text as plain blocks
 * (src/features/app/lexicon.ts). Public, ETag = version. cardId 0–77, else 404.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/lexicon/[lang]/[cardId]'>) {
  const { lang, cardId: raw } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  const cardId = /^\d{1,2}$/.test(raw) ? Number(raw) : -1
  if (cardId < 0 || cardId >= CARD_COUNT) return Response.json({ error: 'unknown_card' }, { status: 404 })
  return versionedJson(request, await cachedEntry(lang, cardId))
}
