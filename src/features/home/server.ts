import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { loadCards } from '@/features/cards/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { getPageContent, listLexicon, TAGS } from '@/server/content'
import { FEATURED_CARD_IDS } from './content'

export interface HomeData {
  /** CMS texts (pageContents "home"), null where the section is unpublished → translation fallback. */
  cms: { heroTitle: string | null; heroSubtitle: string | null; ctaTitle: string | null; ctaSubtitle: string | null; heroImage: string | null }
  featured: { cardId: number; name: string; href: string }[]
}

const text = (value: string | null | undefined) => (value && value.trim() ? value : null)

/** Everything the home page reads from the database, cached and tagged with the CMS page. */
export async function loadHome(locale: Locale): Promise<HomeData> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.pages, 'page:home', TAGS.lexicon)
  const [cms, lexicon, cards] = await Promise.all([getPageContent('home', locale), listLexicon(locale), loadCards(locale)])
  const featured = FEATURED_CARD_IDS.flatMap((cardId) => {
    const entry = lexicon.find((e) => e.cardId === cardId)
    return entry ? [{ cardId, name: cards.name(cardId) || entry.cardName, href: href(locale, { key: 'lexiconEntry', slug: entry.slug }) }] : []
  })
  return {
    cms: {
      heroTitle: text(cms.hero_title?.content),
      heroSubtitle: text(cms.hero_subtitle?.content),
      ctaTitle: text(cms.cta_title?.content),
      ctaSubtitle: text(cms.cta_subtitle?.content),
      heroImage: text(cms.hero_image?.imageUrl),
    },
    featured,
  }
}
