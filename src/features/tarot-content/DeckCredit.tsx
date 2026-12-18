import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'

/** Wikimedia Commons category of the scans the card faces are built from (scripts/maintenance/build-rws-cards.mts). */
export const DECK_SOURCE_URL = 'https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies)'

/** Credit line text, before the source link. The 1909 deck is in the public domain; the credit is courtesy. */
const CREDIT: Record<Locale, { text: string; source: string }> = {
  de: { text: 'Kartenbilder: Rider-Waite-Smith-Tarot, gezeichnet von Pamela Colman Smith, erschienen 1909 (gemeinfrei).', source: 'Scans: Wikimedia Commons' },
  en: { text: 'Card images: the Rider-Waite-Smith deck, drawn by Pamela Colman Smith, published 1909 (public domain).', source: 'Scans: Wikimedia Commons' },
  es: { text: 'Imágenes de las cartas: tarot Rider-Waite-Smith, dibujado por Pamela Colman Smith, publicado en 1909 (dominio público).', source: 'Escaneos: Wikimedia Commons' },
  it: { text: 'Immagini delle carte: tarocchi Rider-Waite-Smith, disegnati da Pamela Colman Smith, pubblicati nel 1909 (pubblico dominio).', source: 'Scansioni: Wikimedia Commons' },
  fr: { text: 'Images des cartes : tarot Rider-Waite-Smith, dessiné par Pamela Colman Smith, publié en 1909 (domaine public).', source: 'Numérisations : Wikimedia Commons' },
  tr: { text: 'Kart görselleri: Pamela Colman Smith’in çizdiği, 1909’da yayımlanan Rider-Waite-Smith destesi (kamu malı).', source: 'Taramalar: Wikimedia Commons' },
}

/** One quiet line under a page that shows the deck: who drew the cards and where the scans come from. */
export function DeckCredit({ locale, className }: { locale: Locale; className?: string }) {
  const { text, source } = CREDIT[locale]
  return (
    <p className={cn('text-sm leading-relaxed text-ink-muted', className)}>
      {text}{' '}
      <a href={DECK_SOURCE_URL} rel="noopener" className="underline decoration-line underline-offset-4 hover:text-ink">
        {source}
      </a>
    </p>
  )
}
