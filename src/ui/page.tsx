/**
 * The shared page kit of the front site (docs/DESIGN.md, "Page kit"). Every public page is
 * built from these pieces so all pages share one composition, rhythm and look:
 *
 *   <Container>
 *     <Breadcrumbs … />
 *     <PageHeader eyebrow title intro actions art={<CardFan ids={[…]} />} />
 *     <PageSection eyebrow title intro action tone="plain | panel | tint">…</PageSection>
 *     …
 *     <CtaPanel title text action />
 *   </Container>
 *
 * Nocturne: a night sky. Headers sit in aurora light under a star field, panels are glass,
 * and the imagery is the site's own tarot artwork, fanned out and glowing (CardFan / CardArt).
 * Server-safe; all decoration is CSS and aria-hidden.
 */
import Image from 'next/image'
import type { ReactNode } from 'react'
import { CARD_IMAGE_SIZE, getCardImage } from '@core/data/tarotCardImages'
import { cn } from './cn'

// ---------------------------------------------------------------------------
// Type scale (one place for every display heading on the site)
// ---------------------------------------------------------------------------

/** Page h1 (one per page). */
export const h1Class = 'hyphens-auto text-[2.75rem] leading-[1] tracking-[-0.02em] text-ink sm:text-[4rem] lg:text-[5rem]'
/** Section h2. */
export const h2Class = 'scroll-mt-28 hyphens-auto text-[2.1rem] leading-[1.06] tracking-[-0.015em] text-ink sm:text-[2.9rem]'
/** Panel / card h3. */
export const h3Class = 'hyphens-auto text-[1.45rem] leading-tight tracking-[-0.01em] text-ink sm:text-[1.65rem]'
/** Small uppercase overline text. */
export const overlineClass = 'text-[0.72rem] font-medium uppercase tracking-[0.18em]'
/** Overline as a small glass pill with an aura dot. */
export const overlinePillClass = cn(
  overlineClass,
  'inline-flex w-fit items-center gap-2 rounded-full bg-ink/[0.05] px-3.5 py-1.5 text-ink ring-1 ring-inset ring-line backdrop-blur-md',
  'before:size-1.5 before:shrink-0 before:rounded-full before:bg-accent before:shadow-[0_0_10px_var(--aura-2)]',
)

/** Raised panel: glass with a lit edge. */
export const panelClass = 'glass rounded-[2rem]'
/** Tinted panel. */
export const tintClass = 'rounded-[2rem] bg-surface-sunken/60 ring-1 ring-inset ring-line'
/** Inner padding of a panel. */
export const panelPadClass = 'p-6 sm:p-9 lg:p-12'
/** Card that answers a hover (for links): rises and catches violet light. */
export const liftClass = 'lift'

// ---------------------------------------------------------------------------
// Overline
// ---------------------------------------------------------------------------

export function OverlinePill({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn(overlinePillClass, className)}>{children}</p>
}

// ---------------------------------------------------------------------------
// Page header
// ---------------------------------------------------------------------------

/**
 * The page's title block: overline pill, the one h1, intro, actions and a meta row, in aurora
 * light under a star field. With `art` the artwork floats on the right (below the text on
 * phones, or hidden with `artOnMobile={false}`). The h1 stays the LCP element.
 */
export function PageHeader({
  eyebrow,
  title,
  intro,
  actions,
  meta,
  art,
  artOnMobile = true,
  align = 'left',
  className,
  titleClassName,
  children,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  actions?: ReactNode
  meta?: ReactNode
  art?: ReactNode
  artOnMobile?: boolean
  align?: 'left' | 'center'
  className?: string
  titleClassName?: string
  children?: ReactNode
}) {
  const centered = align === 'center' && !art
  // The half-screen minimum height only from lg up: on phones and tablets it centred a short title block in empty space and pushed the page's tool below the fold.
  return (
    <header className={cn('relative isolate flex flex-col justify-center border-b border-line pb-12 pt-10 sm:pb-20 sm:pt-14 lg:min-h-[52svh]', className)}>
      <div aria-hidden className="aurora pointer-events-none absolute -inset-x-40 -top-40 bottom-0 -z-10 blur-3xl" />
      <div aria-hidden className="stars pointer-events-none absolute -inset-x-40 -top-32 bottom-0 -z-10" />
      <div className={cn(art ? 'grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12' : 'max-w-4xl', centered && 'mx-auto text-center')}>
        <div className={cn(centered && 'flex flex-col items-center')}>
          {eyebrow ? <OverlinePill className="mb-6">{eyebrow}</OverlinePill> : null}
          <h1 className={cn(h1Class, titleClassName)}>{title}</h1>
          {intro ? <div className={cn('mt-6 max-w-2xl text-lg leading-relaxed text-ink-muted sm:text-[1.2rem]', centered && 'mx-auto')}>{intro}</div> : null}
          {actions ? <div className={cn('mt-8 flex flex-wrap gap-3', centered && 'justify-center')}>{actions}</div> : null}
          {meta ? (
            <div className={cn('mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-muted', centered && 'justify-center')}>{meta}</div>
          ) : null}
          {children}
        </div>
        {art ? <div className={cn('relative', !artOnMobile && 'hidden lg:block')}>{art}</div> : null}
      </div>
    </header>
  )
}

// ---------------------------------------------------------------------------
// Card art
// ---------------------------------------------------------------------------

/**
 * One tarot card image (the site's artwork) in the Nocturne frame. Decorative (alt="").
 * Lazy by default; `eager` for cards in a header (low priority, never the LCP).
 */
export function CardArt({ cardId, sizes, eager, className }: { cardId: number; sizes: string; eager?: boolean; className?: string }) {
  const src = getCardImage(cardId)
  if (!src) return null
  return (
    <Image
      src={src}
      alt=""
      width={CARD_IMAGE_SIZE.width}
      height={CARD_IMAGE_SIZE.height}
      sizes={sizes}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority="low"
      className={cn('aspect-[2/3] h-auto w-full rounded-xl bg-surface-sunken object-cover shadow-[0_24px_50px_-24px_hsl(40_8%_2%/0.9)] ring-1 ring-white/15', className)}
    />
  )
}

/**
 * Header art: three real cards fanned out over a pool of aura light; the middle one is raised
 * and wears the luminous edge. They spread on hover. Fixed box, so nothing shifts on load.
 */
export function CardFan({ ids, className }: { ids: [number, number, number]; className?: string }) {
  const [left, middle, right] = ids
  const side = 'absolute top-[14%] w-[31%] transition duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]'
  return (
    <div aria-hidden data-cosmos-anchor className={cn('group relative mx-auto aspect-[5/4] w-full max-w-[27rem]', className)}>
      <div className="absolute inset-[4%] -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_66%/0.5),transparent)] blur-2xl" />
      <div className="absolute inset-[20%_4%_0_34%] -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(38_75%_66%/0.3),transparent)] blur-3xl" />
      <span className={cn(side, 'left-[10%] -rotate-[12deg] group-hover:-translate-x-3 group-hover:-rotate-[16deg]')}>
        <CardArt cardId={left} eager sizes="(min-width: 1024px) 135px, 29vw" />
      </span>
      <span className={cn(side, 'right-[10%] rotate-[12deg] group-hover:translate-x-3 group-hover:rotate-[16deg]')}>
        <CardArt cardId={right} eager sizes="(min-width: 1024px) 135px, 29vw" />
      </span>
      <span className="aura-ring absolute left-1/2 top-[3%] z-10 w-[37%] -translate-x-1/2 rounded-xl transition duration-700 group-hover:-translate-y-3">
        <CardArt cardId={middle} eager sizes="(min-width: 1024px) 165px, 35vw" className="shadow-[0_40px_80px_-28px_hsl(42_80%_55%/0.75)] ring-0" />
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

/** Overline + h2 + intro, with an optional action on the right (desktop). */
export function SectionTitle({
  id,
  eyebrow,
  title,
  intro,
  action,
  as: Tag = 'h2',
  align = 'left',
  className,
  titleClassName,
}: {
  id?: string
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  action?: ReactNode
  as?: 'h2' | 'h3'
  align?: 'left' | 'center'
  className?: string
  titleClassName?: string
}) {
  const centered = align === 'center'
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-5 sm:mb-10',
        action && !centered && 'md:flex-row md:items-end md:justify-between',
        centered && 'items-center text-center',
        className,
      )}
    >
      <div className={cn('max-w-3xl', centered && 'mx-auto')}>
        {eyebrow ? <p className={cn(overlineClass, 'mb-4 text-accent')}>{eyebrow}</p> : null}
        <Tag id={id} className={cn(Tag === 'h2' ? h2Class : h3Class, titleClassName)}>
          {title}
        </Tag>
        {intro ? <div className={cn('mt-4 text-lg leading-relaxed text-ink-muted', centered && 'mx-auto max-w-2xl')}>{intro}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

/**
 * A page section inside the page's Container. `plain` sits on the page; `panel` (glass) and
 * `tint` wrap the whole section in a rounded panel. The section is labelled by its h2.
 */
export function PageSection({
  id,
  eyebrow,
  title,
  intro,
  action,
  tone = 'plain',
  align,
  className,
  bodyClassName,
  titleClassName,
  children,
}: {
  id?: string
  eyebrow?: ReactNode
  title?: ReactNode
  intro?: ReactNode
  action?: ReactNode
  tone?: 'plain' | 'panel' | 'tint'
  align?: 'left' | 'center'
  className?: string
  bodyClassName?: string
  titleClassName?: string
  children: ReactNode
}) {
  const headingId = id ? `${id}-title` : undefined
  const body = (
    <>
      {title ? (
        <SectionTitle id={headingId} eyebrow={eyebrow} title={title} intro={intro} action={action} align={align} titleClassName={titleClassName} />
      ) : null}
      <div className={bodyClassName}>{children}</div>
    </>
  )
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={cn('reveal relative scroll-mt-28 py-12 sm:py-20', className)}>
      {tone === 'plain' ? body : <div className={cn('relative', tone === 'panel' ? panelClass : tintClass, panelPadClass)}>{body}</div>}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Closing call to action
// ---------------------------------------------------------------------------

/**
 * The closing panel of a page: a deep night panel with its own aurora, a luminous edge, a
 * serif headline, text and action(s). It is a dark island (`data-theme="dark"`), so it looks
 * the same in both themes. Without an `aside`, a fan of real cards (`cards`, lazy) fills the
 * right side on large screens; pass `cards={null}` for none.
 */
export function CtaPanel({
  eyebrow,
  title,
  titleId,
  titleAs: Title = 'h2',
  text,
  action,
  aside,
  cards = [10, 21, 19],
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  /** id of the headline (for aria-labelledby targets). */
  titleId?: string
  titleAs?: 'h2' | 'h3' | 'p'
  text?: ReactNode
  action?: ReactNode
  aside?: ReactNode
  cards?: [number, number, number] | null
  className?: string
}) {
  const side =
    aside ??
    (cards ? (
      <div aria-hidden className="relative mx-auto hidden h-64 w-full max-w-sm lg:block">
        <span className="absolute left-[12%] top-[16%] w-[30%] -rotate-[11deg]">
          <CardArt cardId={cards[0]} sizes="120px" />
        </span>
        <span className="absolute right-[12%] top-[16%] w-[30%] rotate-[11deg]">
          <CardArt cardId={cards[2]} sizes="120px" />
        </span>
        <span className="aura-ring absolute left-1/2 top-0 z-10 w-[35%] -translate-x-1/2 rounded-xl">
          <CardArt cardId={cards[1]} sizes="140px" className="shadow-[0_30px_70px_-20px_hsl(42_80%_60%/0.7)] ring-0" />
        </span>
      </div>
    ) : null)
  const framed = Boolean(aside)
  return (
    <div data-theme="dark" className={cn('aura-ring relative isolate my-10 overflow-hidden rounded-[2rem] bg-[hsl(40_8%_6%)] text-white sm:my-16', className)}>
      <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 -z-10 size-[40rem] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_52%/0.25),transparent)]" />
      <div aria-hidden className="stars pointer-events-none absolute inset-0 -z-10" />
      <div className={cn('grid gap-10 px-6 py-12 sm:px-12 sm:py-16 lg:px-16', side && 'lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-14')}>
        <div>
          {eyebrow ? <p className={overlinePillClass}>{eyebrow}</p> : null}
          <Title id={titleId} className={cn('hyphens-auto font-serif text-[2.4rem] leading-[1.04] tracking-[-0.015em] text-white sm:text-[3.4rem]', eyebrow && 'mt-5')}>
            {title}
          </Title>
          {text ? <div className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">{text}</div> : null}
          {action ? <div className="mt-9 flex flex-wrap gap-3">{action}</div> : null}
        </div>
        {side ? framed ? <div className="border-t border-white/10 pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">{side}</div> : side : null}
      </div>
    </div>
  )
}
