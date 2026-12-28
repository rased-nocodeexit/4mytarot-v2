/**
 * Layout helpers of the home page (Noir & Or, docs/DESIGN.md). The home is a sequence of
 * full-screen scenes. Server-safe.
 */
import Image from 'next/image'
import type { ReactNode } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { CARD_IMAGE_SIZE, getCardImage } from '@core/data/tarotCardImages'
import { cn } from '@/ui/cn'
import { overlinePillClass } from '@/ui/page'
import { ButtonLink } from '@/ui/primitives'

/** Smoked-glass card with a lit edge. */
export const card = 'glass rounded-3xl'
/** Card that rises and catches gold light on hover (links). */
export const cardHover = 'lift'
/** Small uppercase label. */
export const meta = 'text-[0.72rem] font-medium uppercase tracking-[0.2em]'
/** Display h2 of a scene. */
export const h2Class = 'scroll-mt-28 hyphens-auto text-[2.6rem] leading-[1] tracking-[-0.02em] text-ink sm:text-[3.75rem] lg:text-[4.5rem]'

/** The wide site column (header, scenes and footer line up on it). */
export const column = 'mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12'
/** Inner padding of a panel inside the column. */
export const panelPad = 'px-5 py-12 sm:px-12 sm:py-16 lg:px-16'

/**
 * One full-screen scene: at least one viewport high, content centred, a scene counter with a
 * gold rule that draws itself as the scene enters. Content marked `.scene-in` rises in; art
 * marked `.scene-art` glides in from the side (see globals.css).
 */
export function Scene({
  id,
  index,
  total,
  labelledBy,
  className,
  inner,
  children,
}: {
  id: string
  index: number
  total: number
  labelledBy?: string
  className?: string
  inner?: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('scene scroll-mt-0 py-24 sm:py-28', className)}>
      <div className={cn(column, inner)}>
        <p aria-hidden className="scene-in mb-10 flex items-center gap-4 font-serif text-[1.05rem] text-accent tabular-nums sm:mb-14">
          {String(index).padStart(2, '0')}
          <span className="scene-rule block h-px w-24 bg-[linear-gradient(90deg,var(--aura-2),transparent)] sm:w-40" />
          <span className="text-ink-muted">{String(total).padStart(2, '0')}</span>
        </p>
        {children}
      </div>
    </section>
  )
}

/** Kept for older call sites: a plain or panelled band in the column. */
export function HomeSection({
  children,
  labelledBy,
  tone = 'plain',
  className,
  inner,
}: {
  children: ReactNode
  labelledBy?: string
  tone?: 'plain' | 'sunken'
  className?: string
  inner?: string
}) {
  return (
    <section aria-labelledby={labelledBy} className={cn('py-14 sm:py-20', className)}>
      <div className={cn('reveal', column)}>
        {tone === 'sunken' ? <div className={cn('glass rounded-3xl', panelPad, inner)}>{children}</div> : <div className={inner}>{children}</div>}
      </div>
    </section>
  )
}

/** Overline + display h2 + intro. */
export function Heading({
  id,
  eyebrow,
  title,
  intro,
  align = 'left',
  className,
  titleClassName,
}: {
  id: string
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  align?: 'left' | 'center'
  className?: string
  titleClassName?: string
}) {
  return (
    <div className={cn('scene-in max-w-3xl', align === 'center' && 'mx-auto flex flex-col items-center text-center', className)}>
      {eyebrow ? <Overline className="mb-6">{eyebrow}</Overline> : null}
      <h2 id={id} className={cn(h2Class, titleClassName)}>
        {title}
      </h2>
      {intro ? <p className={cn('mt-6 text-lg leading-relaxed text-ink-muted sm:text-[1.2rem]', align === 'center' && 'mx-auto max-w-2xl')}>{intro}</p> : null}
    </div>
  )
}

/** Overline as a small glass pill with a gold dot. */
export function Overline({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn(overlinePillClass, className)}>{children}</p>
}

export function Cta({
  href,
  children,
  variant = 'primary',
  size = 'lg',
  className,
}: {
  href: string
  children: ReactNode
  variant?: 'primary' | 'outline' | 'secondary' | 'ink'
  size?: 'md' | 'lg'
  className?: string
}) {
  return (
    <ButtonLink href={href} variant={variant} size={size} className={cn('group', className)}>
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} aria-hidden />
    </ButtonLink>
  )
}

/** Small gold-foil disc with a check mark. */
export function Tick({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--aura-1),var(--aura-2))] text-[hsl(38_40%_8%)]', className)}
    >
      <Check className="size-3" strokeWidth={3} />
    </span>
  )
}

/** Round arrow at the end of a tile or row link. */
export function Chevron({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-full text-ink-muted ring-1 ring-inset ring-line transition duration-300 group-hover:bg-accent group-hover:text-accent-ink group-hover:ring-accent',
        className,
      )}
    >
      <ArrowRight className="size-4 transition-transform duration-300 group-hover:-rotate-45" strokeWidth={1.5} />
    </span>
  )
}

export { OrbitArt, StarGlyph } from '@/ui/decor'

/**
 * A tarot card image in the display frame (same 2:3 box as TarotCardImage). The hero card loads
 * at once with low fetch priority (it is never the LCP element); cards further down are `lazy`,
 * so a phone does not fetch them before the visitor scrolls near them.
 */
export function CardArt({ cardId, sizes, className, lazy, alt = '' }: { cardId: number; sizes: string; className?: string; lazy?: boolean; alt?: string }) {
  const src = getCardImage(cardId)
  if (!src) return null
  return (
    <Image
      src={src}
      alt={alt}
      width={CARD_IMAGE_SIZE.width}
      height={CARD_IMAGE_SIZE.height}
      sizes={sizes}
      loading={lazy ? 'lazy' : 'eager'}
      fetchPriority="low"
      className={cn('aspect-[2/3] h-auto w-full rounded-xl bg-surface-sunken object-cover [object-view-box:inset(2.6%)] shadow-[0_30px_60px_-28px_rgb(0_0_0/0.95)] ring-1 ring-[hsl(45_80%_80%/0.22)]', className)}
    />
  )
}

/**
 * A card on display: the artwork with the foil edge, a rotating foil halo and a pool of warm
 * light behind it. `w` sets the card width (a Tailwind width class).
 */
export function Display({ cardId, sizes, className, lazy }: { cardId: number; sizes: string; className?: string; lazy?: boolean }) {
  return (
    <div aria-hidden className={cn('relative isolate', className)}>
      <span className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[190%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_52%/0.3),transparent)]" />
      <span className="halo absolute left-1/2 top-1/2 -z-10 aspect-square w-[168%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
      <span className="aura-ring block rounded-xl">
        <CardArt cardId={cardId} sizes={sizes} lazy={lazy} className="shadow-[0_50px_100px_-30px_rgb(0_0_0/1),0_0_80px_-20px_hsl(42_85%_55%/0.45)] ring-0" />
      </span>
    </div>
  )
}
