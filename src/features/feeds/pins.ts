/**
 * RSS feed of card pins for Pinterest's "auto-publish from RSS" (one feed per language). Pinterest
 * turns every new item into a pin that links to the card page, so the feed releases the 78 cards
 * a few a day instead of all at once (an account that posts in bulk looks like spam). Pure: no DB,
 * no clock; the route passes the day. Setup: docs/seo/BACKLINK-OUTREACH-2026-12.md.
 */
import type { Locale } from '@/routes/locales'

export const PIN_START = '2026-12-17'
export const PINS_PER_DAY = 3
const DECK = 78
const DAY_MS = 86_400_000

interface PinCopy {
  feedTitle: string
  kicker: string
  upright: string
  reversed: string
  /** Pin title; {card} = card name. */
  title: string
  /** Pin description; {card}, {up}, {rev}. */
  text: string
}

export const PIN_COPY: Record<Locale, PinCopy> = {
  de: {
    feedTitle: 'Tarotkarten und ihre Bedeutung',
    kicker: 'TAROT BEDEUTUNG',
    upright: 'Aufrecht',
    reversed: 'Umgekehrt',
    title: '{card}: Tarot Bedeutung aufrecht und umgekehrt',
    text: '{card} im Tarot. Aufrecht: {up}. Umgekehrt: {rev}. Die ganze Bedeutung mit Liebe, Beruf und Ja/Nein liest du auf 4mytarot.',
  },
  en: {
    feedTitle: 'Tarot cards and their meanings',
    kicker: 'TAROT CARD MEANING',
    upright: 'Upright',
    reversed: 'Reversed',
    title: '{card} tarot card meaning: upright and reversed',
    text: '{card} in tarot. Upright: {up}. Reversed: {rev}. Read the full meaning with love, career and yes or no on 4mytarot.',
  },
  es: {
    feedTitle: 'Las cartas del tarot y su significado',
    kicker: 'SIGNIFICADO EN EL TAROT',
    upright: 'Al derecho',
    reversed: 'Invertida',
    title: '{card}: significado en el tarot, al derecho e invertida',
    text: '{card} en el tarot. Al derecho: {up}. Invertida: {rev}. Lee el significado completo con amor, trabajo y sí o no en 4mytarot.',
  },
  fr: {
    feedTitle: 'Les cartes du tarot et leur signification',
    kicker: 'SIGNIFICATION AU TAROT',
    upright: 'À l’endroit',
    reversed: 'À l’envers',
    title: '{card} : signification au tarot, à l’endroit et à l’envers',
    text: '{card} au tarot. À l’endroit : {up}. À l’envers : {rev}. La signification complète avec amour, travail et oui ou non est sur 4mytarot.',
  },
  it: {
    feedTitle: 'Le carte dei tarocchi e il loro significato',
    kicker: 'SIGNIFICATO NEI TAROCCHI',
    upright: 'Al dritto',
    reversed: 'Rovesciata',
    title: '{card}: significato nei tarocchi, al dritto e rovesciata',
    text: '{card} nei tarocchi. Al dritto: {up}. Rovesciata: {rev}. Leggi il significato completo con amore, lavoro e sì o no su 4mytarot.',
  },
  tr: {
    feedTitle: 'Tarot kartları ve anlamları',
    kicker: 'TAROT KARTI ANLAMI',
    upright: 'Düz',
    reversed: 'Ters',
    title: '{card} tarot kartı anlamı: düz ve ters',
    text: '{card} tarotta ne anlatır? Düz: {up}. Ters: {rev}. Aşk, iş ve evet hayır yorumuyla tam anlamını 4mytarot’ta oku.',
  },
}

export const fillPin = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (m, key: string) => values[key] ?? m)

/** Cards released up to `today` (YYYY-MM-DD), newest first, with their release day. */
export function releasedPins(today: string): { cardId: number; date: string }[] {
  const start = Date.parse(`${PIN_START}T00:00:00Z`)
  const days = Math.floor((Date.parse(`${today}T00:00:00Z`) - start) / DAY_MS) + 1
  const count = Math.min(DECK, Math.max(0, days * PINS_PER_DAY))
  return Array.from({ length: count }, (_, cardId) => ({
    cardId,
    date: new Date(start + Math.floor(cardId / PINS_PER_DAY) * DAY_MS).toISOString().slice(0, 10),
  })).reverse()
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export interface PinItem {
  title: string
  link: string
  image: string
  description: string
  date: string
}

export function pinFeedXml(channel: { title: string; link: string; self: string; language: string }, items: PinItem[]): string {
  const body = items.map(
    (i) => `  <item>
    <title>${esc(i.title)}</title>
    <link>${esc(i.link)}</link>
    <guid isPermaLink="false">${esc(i.link)}#pin</guid>
    <pubDate>${new Date(`${i.date}T07:00:00Z`).toUTCString()}</pubDate>
    <description>${esc(i.description)}</description>
    <media:content url="${esc(i.image)}" medium="image" type="image/png" width="1000" height="1500"/>
    <enclosure url="${esc(i.image)}" type="image/png" length="0"/>
  </item>`,
  )
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(channel.title)}</title>
  <link>${esc(channel.link)}</link>
  <atom:link href="${esc(channel.self)}" rel="self" type="application/rss+xml"/>
  <description>${esc(channel.title)}</description>
  <language>${channel.language}</language>
${body.join('\n')}
</channel>
</rss>
`
}
