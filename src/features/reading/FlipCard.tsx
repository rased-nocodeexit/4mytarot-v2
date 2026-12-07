'use client'

/**
 * A tarot card that turns over (CSS 3D flip, instant with reduced motion). The back is the
 * Lumen card back (CSS, no request); the front is only mounted once the card id is known,
 * so nothing about the drawn card is in the DOM before it is revealed.
 */
import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { cn } from '@/ui/cn'
import { CardBack, TarotCardImage } from '@/ui/TarotCardImage'
import { styles } from './motion'

export function FlipCard({
  cardId,
  revealed,
  reversed = false,
  frontAlt,
  backAlt,
  onClick,
  ariaLabel,
  sizes = '(min-width: 768px) 180px, 30vw',
  overlay,
  className,
  priority = false,
}: {
  cardId: number | null
  revealed: boolean
  reversed?: boolean
  frontAlt: string
  backAlt: string
  onClick?: () => void
  ariaLabel?: string
  sizes?: string
  /** Name/keywords strip on the front face. */
  overlay?: ReactNode
  className?: string
  priority?: boolean
}) {
  const interactive = Boolean(onClick) && !revealed
  const inner = (
    <span className={cn(styles.flipInner, revealed && styles.flipped, 'block')}>
      <span className={cn(styles.face, 'block')}>
        <CardBack alt={backAlt} className="h-full" />
        {interactive ? <span aria-hidden className={cn(styles.shimmer, 'absolute inset-0 rounded-2xl')} /> : null}
      </span>
      <span
        className={cn(styles.face, styles.faceFront, 'block overflow-hidden rounded-2xl bg-surface-sunken shadow-[var(--shadow-float)] ring-1 ring-ink/10')}
      >
        {cardId !== null ? (
          <>
            <TarotCardImage
              cardId={cardId}
              alt={frontAlt}
              reversed={reversed}
              sizes={sizes}
              priority={priority}
              className="h-full rounded-none shadow-none ring-0"
            />
            {reversed ? (
              <span aria-hidden className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-ink text-surface shadow-[var(--shadow-card)]">
                <RotateCcw className="size-3.5" />
              </span>
            ) : null}
            {overlay ? (
              <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-ink-950/90 via-ink-950/60 to-transparent px-2 pb-2.5 pt-8 text-center text-white">
                {overlay}
              </span>
            ) : null}
          </>
        ) : null}
      </span>
    </span>
  )

  const base = cn(styles.flipCard, 'relative block aspect-[2/3] w-full', className)
  if (!onClick) return <div className={base}>{inner}</div>
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={revealed}
      aria-label={ariaLabel}
      className={cn(
        base,
        'rounded-2xl transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-4',
        revealed
          ? 'cursor-default'
          : 'cursor-pointer hover:-translate-y-1.5 hover:shadow-[0_24px_48px_-18px_hsl(42_80%_61%/0.6)] motion-reduce:hover:translate-y-0',
      )}
    >
      {inner}
    </button>
  )
}
