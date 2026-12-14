/**
 * Metadata of a spread page. A page whose copy is still a draft in its language answers
 * `noindex, follow` and gets no hreflang; live pages list hreflang to the live languages only.
 */
import type { Metadata } from 'next'
import type { Spread } from '@/routes/calendar'
import type { Locale } from '@/routes/locales'
import { pageMetadata } from '@/seo/metadata'
import { SPREADS_COPY, isSpreadLive, liveSpreadLocales } from './copy'

export function spreadPageMetadata(locale: Locale, spread: Spread, title: string): Metadata {
  return pageMetadata({
    locale,
    route: { key: 'spread', spread },
    title,
    description: SPREADS_COPY[locale].spreads[spread].metaDescription,
    indexable: isSpreadLive(locale, spread),
    indexableLocales: liveSpreadLocales(spread),
  })
}
