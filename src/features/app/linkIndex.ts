import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import type { Locale } from '@/routes/locales'
import { TAGS, listLexicon } from '@/server/content'

/** Lexicon slug → card id of a language, for app link targets (src/features/app/blocks.ts). */
export async function lexiconSlugIndex(lang: Locale): Promise<Record<string, number>> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.lexicon)
  return Object.fromEntries((await listLexicon(lang)).map((e) => [e.slug, e.cardId]))
}

export async function lexiconLinkContext(lang: Locale) {
  const index = await lexiconSlugIndex(lang).catch(() => ({}) as Record<string, number>)
  return { lexiconCardId: (slug: string) => index[slug] }
}
