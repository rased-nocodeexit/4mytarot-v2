/** /feeds/pinterest-<lang>.xml: card pins for Pinterest's RSS auto-publish (src/features/feeds/pins.ts). */
import { connection } from 'next/server'
import { reversedKeywords } from '@core/data/reversedKeywords'
import { pinCardImage } from '@core/data/tarotCardImages'
import { getCardTranslation, loadTarotTranslations } from '@core/data/tarotTranslations'
import { zurichToday } from '@/features/astro/fresh/job'
import { PIN_COPY, fillPin, pinFeedXml, releasedPins, type PinItem } from '@/features/feeds/pins'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { listLexicon } from '@/server/content'

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const lang = /^pinterest-([a-z]{2})\.xml$/.exec(file)?.[1]
  if (!lang || !isLocale(lang)) return new Response('Not found', { status: 404 })
  await connection()
  await loadTarotTranslations(lang)
  const copy = PIN_COPY[lang]
  const slugs = new Map((await listLexicon(lang)).map((e) => [e.cardId, e.slug]))
  const items = releasedPins(zurichToday(new Date())).flatMap(({ cardId, date }): PinItem[] => {
    const slug = slugs.get(cardId)
    if (!slug) return []
    const card = getCardTranslation(cardId, lang)
    const values = { card: card.name, up: card.keywords.slice(0, 3).join(', '), rev: reversedKeywords(lang, cardId).slice(0, 3).join(', ') }
    return [
      {
        title: fillPin(copy.title, values),
        description: fillPin(copy.text, values),
        link: absoluteUrl(href(lang, { key: 'lexiconEntry', slug })),
        image: absoluteUrl(pinCardImage(lang, cardId)),
        date,
      },
    ]
  })
  const xml = pinFeedXml({ title: copy.feedTitle, link: absoluteUrl(href(lang, { key: 'lexicon' })), self: absoluteUrl(`/feeds/${file}`), language: lang }, items)
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=900, s-maxage=3600', 'X-Robots-Tag': 'noindex' },
  })
}
