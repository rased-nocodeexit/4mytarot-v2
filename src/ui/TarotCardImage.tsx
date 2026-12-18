import Image from 'next/image'
import type { CSSProperties } from 'react'
import { CARD_IMAGE_SIZE, getCardImage } from '@core/data/tarotCardImages'
import { cn } from './cn'

/** Atelier card frame: a print on the wall — fine hairline, a quiet contact shadow. */
const FRAME = 'aspect-[2/3] h-auto w-full rounded-xl shadow-[0_24px_50px_-24px_hsl(40_8%_2%/0.9)] ring-1 ring-white/15'

/**
 * A tarot card face (1909 Rider-Waite-Smith deck, 2:3; paths in tarotCardImages.ts). `priority` for the one LCP card on a page.
 * `sizes` keeps the responsive download small; reversed cards are rotated with CSS.
 * `cardId === null` renders the card back (warm black, bronze frame, star), drawn with CSS
 * and inline SVG (no image request, same 2:3 box, so no shift).
 */
export function TarotCardImage({
  cardId,
  alt,
  reversed = false,
  priority = false,
  sizes = '(min-width: 1024px) 280px, 45vw',
  className,
}: {
  cardId: number | null
  alt: string
  reversed?: boolean
  priority?: boolean
  sizes?: string
  className?: string
}) {
  const src = cardId === null ? undefined : getCardImage(cardId)
  if (!src) return <CardBack alt={alt} className={className} />
  return (
    <Image
      src={src}
      alt={alt}
      width={CARD_IMAGE_SIZE.width}
      height={CARD_IMAGE_SIZE.height}
      sizes={sizes}
      // Next 16: `preload` replaces `priority`; the LCP card also loads eagerly with high priority.
      preload={priority}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      className={cn(FRAME, 'bg-surface-sunken object-cover', reversed && 'rotate-180', className)}
    />
  )
}

/**
 * The card back (also the face-down card in the reading tools): warm black with a bronze
 * hairline frame and the four-point star. Same 2:3 box as a card face.
 */
export function CardBack({ alt = '', className, style }: { alt?: string; className?: string; style?: CSSProperties }) {
  return (
    <span
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      style={style}
      className={cn(FRAME, 'relative isolate block overflow-hidden bg-[linear-gradient(160deg,hsl(42_80%_24%),hsl(40_8%_7%)_70%)] text-sun-300 ring-white/15', className)}
    >
      <span aria-hidden className="absolute inset-[6%] rounded-[3px] opacity-60 ring-1 ring-current" />
      <span aria-hidden className="absolute inset-[9%] rounded-[2px] opacity-25 ring-1 ring-current" />
      <svg viewBox="0 0 100 150" aria-hidden className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor">
        <circle cx="50" cy="75" r="22" strokeOpacity="0.55" strokeWidth="0.5" />
        <circle cx="50" cy="75" r="30" strokeOpacity="0.3" strokeWidth="0.4" strokeDasharray="1.2 2.6" />
        <path
          d="M50 58c1.3 11.2 5.5 15.6 16.7 16.9-11.2 1.3-15.4 5.7-16.7 16.9-1.3-11.2-5.5-15.6-16.7-16.9 11.2-1.3 15.4-5.7 16.7-16.9Z"
          fill="currentColor"
          stroke="none"
        />
        <path d="M50 20l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="currentColor" stroke="none" fillOpacity="0.7" />
        <path d="M50 122l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="currentColor" stroke="none" fillOpacity="0.7" />
      </svg>
    </span>
  )
}
