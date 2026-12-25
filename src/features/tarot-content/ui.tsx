/**
 * Building blocks of the knowledge pages (lexicon, guide, card articles, card-group hubs, blog)
 * on top of the shared page kit (src/ui/page.tsx). Server-safe (no hooks), so client islands
 * can use them too. Colours only through semantic tokens / the uv · ember · sun · ink scales
 * (docs/DESIGN.md). Every component renders only the strings it is given: no copy of its own.
 */
import Link from 'next/link'
import { ArrowRight, ChevronDown, RotateCcw, Sun } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/ui/cn'
import { OrbitArt } from '@/ui/decor'
import { CardArt, overlineClass, panelClass } from '@/ui/page'
import { TarotCardImage } from '@/ui/TarotCardImage'

/** Raised panel with inner padding (the page kit's `panelClass`). */
export const PANEL = cn(panelClass, 'p-6 sm:p-8')

/** Quiet text link with an accent hover (lists of related links). */
export const QUIET_LINK = 'text-ink-muted no-underline decoration-accent/40 underline-offset-4 transition hover:text-accent hover:underline'

/** Table recipe: wrapper, header row. */
export const TABLE_WRAP = 'relative overflow-x-auto rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line'
export const TABLE_HEAD = 'bg-surface-sunken text-left text-xs font-bold uppercase tracking-wider text-ink-muted'

/** Micro label (eyebrow-like meta text): 11–12 px, uppercase, tracked. */
export const META_LABEL = 'text-[0.72rem] font-bold uppercase tracking-[0.16em] text-ink-muted'

/** Yes / maybe / no as DESIGN status badges (success / warning / danger). */
export const ANSWER_TONE = {
  yes: 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] dark:bg-[hsl(152_60%_40%/0.18)] dark:text-[hsl(152_55%_70%)]',
  maybe: 'bg-[hsl(40_100%_93%)] text-[hsl(30_80%_30%)] dark:bg-[hsl(40_90%_50%/0.16)] dark:text-[hsl(42_90%_70%)]',
  no: 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] dark:bg-[hsl(4_80%_50%/0.18)] dark:text-[hsl(4_90%_75%)]',
} as const

/** Icon tile: rounded square in accent-soft with a lucide icon. */
export function IconTile({ children, className, tone = 'accent' }: { children: ReactNode; className?: string; tone?: 'accent' | 'ink' | 'warm' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-2xl [&_svg]:size-5',
        tone === 'accent' && 'bg-accent-soft text-accent',
        tone === 'ink' && 'bg-white/10 text-white ring-1 ring-white/15',
        tone === 'warm' && 'bg-[hsl(40_100%_93%)] text-[hsl(30_80%_30%)] dark:bg-sun-500/15 dark:text-sun-300',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Light outline pill for use on the dark CTA panel (a second action next to the primary one). */
export const ON_DARK_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[0.95rem] font-semibold text-white no-underline ring-1 ring-white/25 transition duration-200 hover:bg-white/10 hover:ring-white/45'

/** The card shown with each card-group link (the site's own artwork). */
export const GROUP_CARD = { major: 0, minor: 45, wands: 22, cups: 36, swords: 50, pentacles: 64, court: 48 } as const

/** Three cards fanned out, for the aside of a closing CTA panel (decorative, lazy). */
export function CtaSpread({ ids, className }: { ids: [number, number, number]; className?: string }) {
  return (
    <div aria-hidden className={cn('mx-auto flex w-56 justify-center lg:mx-0', className)}>
      <span className="w-[42%] translate-x-3 translate-y-3 -rotate-[10deg]">
        <CardArt cardId={ids[0]} sizes="96px" className="rounded-xl ring-white/15" />
      </span>
      <span className="relative z-10 w-[46%]">
        <CardArt cardId={ids[1]} sizes="104px" className="rounded-xl ring-white/15" />
      </span>
      <span className="w-[42%] -translate-x-3 translate-y-3 rotate-[10deg]">
        <CardArt cardId={ids[2]} sizes="96px" className="rounded-xl ring-white/15" />
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Card tiles and link tiles
// ---------------------------------------------------------------------------

/**
 * A card tile for the 78-card grids (gallery, lexicon): the artwork in a raised frame with a
 * hover lift and a soft zoom, the name in the display face and one calm line of keywords below.
 * Use inside a `group` link.
 */
export function CardTile({
  cardId,
  name,
  keywords,
  sizes = '(min-width: 1280px) 180px, (min-width: 768px) 23vw, 46vw',
  overlay,
  muted = false,
}: {
  cardId: number
  name: string
  /** One line of the card's existing keywords (clamped). */
  keywords?: string
  sizes?: string
  /** Extra layer on the artwork (e.g. "coming soon"). */
  overlay?: ReactNode
  muted?: boolean
}) {
  return (
    <span
      className={cn(
        'flex h-full flex-col rounded-3xl bg-surface-raised p-1.5 shadow-[var(--shadow-card)] ring-1 ring-line transition duration-300',
        !muted && 'group-hover:-translate-y-1 group-hover:shadow-[var(--shadow-float)] group-hover:ring-accent/40 motion-reduce:group-hover:translate-y-0',
      )}
    >
      <span className="relative block overflow-hidden rounded-2xl bg-surface-sunken">
        <TarotCardImage
          cardId={cardId}
          alt={name}
          sizes={sizes}
          className={cn(
            'rounded-2xl shadow-none ring-0 transition duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]',
            muted ? 'opacity-40 grayscale' : 'group-hover:scale-[1.04] motion-reduce:group-hover:scale-100',
          )}
        />
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/15" />
        {overlay}
      </span>
      <span className="flex flex-1 flex-col px-2 pb-2 pt-3">
        <span className="line-clamp-2 min-w-0 hyphens-auto font-serif text-[1.08rem] font-[450] leading-tight text-ink transition group-hover:text-accent">
          {name}
        </span>
        {keywords ? <span className="mt-1 line-clamp-1 text-xs text-ink-muted">{keywords}</span> : null}
      </span>
    </span>
  )
}

/**
 * A link tile with the card's artwork as its background and the title on a dark gradient
 * (the home page's topic tiles). `alt` keeps an existing image description; decorative otherwise.
 */
export function ArtTile({
  href,
  cardId,
  title,
  meta,
  text,
  alt = '',
  titleAs: Title = 'span',
  sizes = '(min-width: 1024px) 200px, 45vw',
  className,
  linkLabel,
  compact = false,
  rel,
}: {
  href: string
  rel?: string
  cardId: number
  /** Smaller title and padding for narrow tiles (about 100 px wide). */
  compact?: boolean
  title: ReactNode
  meta?: ReactNode
  /** One or two lines below the title. */
  text?: ReactNode
  alt?: string
  titleAs?: 'span' | 'h3'
  sizes?: string
  className?: string
  /** Accessible name when the visible title is not enough (e.g. a bare card name). */
  linkLabel?: string
}) {
  return (
    <Link
      href={href}
      rel={rel}
      aria-label={linkLabel}
      title={linkLabel}
      className={cn(
        'group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-3xl bg-ink-950 p-3.5 no-underline shadow-[var(--shadow-card)] ring-1 ring-ink/10 transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-float)] motion-reduce:hover:translate-y-0 sm:p-4',
        compact && 'rounded-2xl p-2 sm:p-2.5',
        className,
      )}
    >
      <TarotCardImage
        cardId={cardId}
        alt={alt}
        sizes={sizes}
        className="absolute inset-0 -z-20 aspect-auto size-full rounded-none object-cover object-[50%_22%] shadow-none ring-0 transition duration-700 group-hover:scale-105 motion-reduce:group-hover:scale-100"
      />
      <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,hsl(42_80%_7%/0.96),hsl(42_80%_7%/0.62)_40%,transparent_74%)]" />
      {meta ? <span className="mb-1 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-white/70">{meta}</span> : null}
      <Title className={cn('hyphens-auto font-serif font-[450] leading-tight text-white', compact ? 'text-[0.82rem]' : 'text-[1rem] sm:text-[1.15rem]')}>
        {title}
      </Title>
      {text ? <span className="mt-1 line-clamp-2 text-xs leading-snug text-white/75">{text}</span> : null}
    </Link>
  )
}

/** A row link with a small card on the left (the home page's tool list). */
export function ArtRow({
  href,
  cardId,
  alt = '',
  title,
  text,
  titleAs: Title = 'span',
  aside,
  className,
}: {
  href: string
  cardId: number
  alt?: string
  title: ReactNode
  text?: ReactNode
  titleAs?: 'span' | 'h3'
  aside?: ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex h-full items-center gap-4 rounded-3xl bg-surface-raised p-2.5 pr-4 no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:hover:translate-y-0 sm:p-3 sm:pr-5',
        className,
      )}
    >
      <span className="w-12 shrink-0 transition duration-500 group-hover:-rotate-3 sm:w-14">
        <TarotCardImage cardId={cardId} alt={alt} sizes="56px" className="rounded-lg shadow-[var(--shadow-card)]" />
      </span>
      <span className="min-w-0 flex-1">
        <Title className="block hyphens-auto font-serif text-[1.08rem] font-[450] leading-snug text-ink transition group-hover:text-accent sm:text-[1.15rem]">
          {title}
        </Title>
        {text ? <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-muted">{text}</span> : null}
        {aside}
      </span>
      <ArrowRight className="size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
    </Link>
  )
}

/** Dashed empty-state well (DESIGN "Empty state"). */
export function EmptyState({ icon, children, className, ...props }: { icon: ReactNode } & ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'mx-auto flex max-w-md flex-col items-center gap-4 rounded-3xl border border-dashed border-line bg-surface-raised/40 px-6 py-12 text-center',
        className,
      )}
      {...props}
    >
      <IconTile>{icon}</IconTile>
      {children}
    </div>
  )
}

/**
 * Prev/next link card, optionally with the card's artwork. DOM text stays "<label>: <title>";
 * the colon is visually a line break.
 */
export function PagerLink({
  href,
  label,
  title,
  dir,
  icon,
  cardId,
  rel,
}: {
  href: string
  rel?: string
  label: ReactNode
  title: ReactNode
  dir: 'prev' | 'next'
  icon?: ReactNode
  cardId?: number
}) {
  return (
    <Link
      href={href}
      rel={rel}
      className={cn(
        'group flex min-h-16 min-w-0 flex-1 items-center gap-3.5 rounded-3xl bg-surface-raised p-2.5 no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:hover:translate-y-0 sm:max-w-sm',
        cardId === undefined && 'px-4 sm:px-5',
        dir === 'next' && 'flex-row-reverse text-right',
      )}
    >
      {cardId !== undefined ? (
        <span className="hidden w-11 shrink-0 transition duration-500 group-hover:-rotate-3 sm:block">
          <TarotCardImage cardId={cardId} alt="" sizes="44px" className="rounded-md shadow-[var(--shadow-card)]" />
        </span>
      ) : null}
      <span className={cn('flex min-w-0 flex-1 flex-col', dir === 'next' && 'items-end')}>
        <span className={cn('flex items-center gap-1.5', META_LABEL, dir === 'next' && 'flex-row-reverse')}>
          {icon}
          {label}
        </span>
        <span className="sr-only">: </span>
        <span className="mt-0.5 line-clamp-2 font-serif text-lg font-[450] leading-tight text-ink group-hover:text-accent">{title}</span>
      </span>
    </Link>
  )
}

// ---------------------------------------------------------------------------
// Card meaning pages (lexicon entry, card × life-area article)
// ---------------------------------------------------------------------------

export interface Neighbour {
  cardId: number
  href: string
  rel?: string
  /** Accessible name, built from existing strings ("Vorherige Karte: Der Magier"). */
  label: string
}

/**
 * Header art of a card page: the card itself, big, in a glass passe-partout on an orbit and a
 * glow. On large screens it is flanked by the previous and next card (dimmed, linking to their
 * pages); those are `display: none` below `lg`, so their lazy images are never fetched on phones.
 */
export function CardPortrait({
  cardId,
  alt,
  prev,
  next,
  className,
}: {
  cardId: number
  alt: string
  prev?: Neighbour | null
  next?: Neighbour | null
  className?: string
}) {
  return (
    <div className={cn('relative isolate mx-auto grid w-full max-w-[28rem] place-items-center py-2 lg:py-6', className)}>
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 -z-10 size-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_72%/0.5),hsl(14_100%_72%/0.16)_62%,transparent)] blur-2xl dark:bg-[radial-gradient(closest-side,hsl(42_80%_55%/0.5),hsl(14_100%_60%/0.12)_62%,transparent)]"
      />
      <OrbitArt
        bare
        rings={3}
        className="absolute left-1/2 top-1/2 -z-10 w-[30rem] max-w-[150%] -translate-x-1/2 -translate-y-1/2 text-ink/[0.09] dark:text-white/[0.1]"
      />
      {prev ? <GhostCard neighbour={prev} side="prev" /> : null}
      {next ? <GhostCard neighbour={next} side="next" /> : null}
      <div className="relative z-10 w-52 rounded-3xl bg-surface-raised/70 p-2 shadow-[0_44px_90px_-34px_hsl(42_80%_30%/0.65)] ring-1 ring-line backdrop-blur-sm sm:w-60 lg:w-64">
        <TarotCardImage
          cardId={cardId}
          alt={alt}
          priority
          sizes="(min-width: 1024px) 256px, (min-width: 640px) 240px, 208px"
          className="rounded-2xl shadow-none ring-1 ring-[hsl(42_80%_55%/0.35)]"
        />
      </div>
    </div>
  )
}

function GhostCard({ neighbour, side }: { neighbour: Neighbour; side: 'prev' | 'next' }) {
  return (
    <Link
      href={neighbour.href}
      rel={neighbour.rel}
      aria-label={neighbour.label}
      title={neighbour.label}
      className={cn(
        'absolute top-1/2 hidden w-36 -translate-y-1/2 rounded-xl opacity-55 saturate-[0.8] transition duration-300 hover:opacity-95 hover:saturate-100 focus-visible:opacity-100 lg:block',
        side === 'prev' ? 'left-0 -rotate-[9deg] hover:-rotate-[5deg]' : 'right-0 rotate-[9deg] hover:rotate-[5deg]',
      )}
    >
      <TarotCardImage cardId={neighbour.cardId} alt="" sizes="144px" className="rounded-xl" />
    </Link>
  )
}

export interface TocItem {
  id: string
  label: string
}

/**
 * Reading layout of the article pages: the text column at a comfortable measure and, on large
 * screens, a sticky table of contents beside it. Below `lg` the contents sit in a native
 * <details> above the text.
 */
export function ReadingLayout({ toc, label, children, className }: { toc: TocItem[]; label: string; children: ReactNode; className?: string }) {
  const hasToc = toc.length >= 3
  return (
    <div className={cn('grid gap-8', hasToc && 'lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_16.5rem] xl:gap-20', className)}>
      {hasToc ? <TocDetails label={label} items={toc} /> : null}
      <div className="min-w-0">{children}</div>
      {hasToc ? <TocAside label={label} items={toc} /> : null}
    </div>
  )
}

/** Sticky table of contents for the right column on `lg`. */
function TocAside({ label, items }: { label: string; items: TocItem[] }) {
  return (
    <nav aria-label={label} className="sticky top-28 hidden max-h-[calc(100dvh-8rem)] self-start overflow-y-auto overscroll-contain pb-4 lg:block">
      <p className={cn(overlineClass, 'mb-4 inline-flex items-center gap-2 text-accent before:size-1.5 before:rounded-full before:bg-highlight')}>{label}</p>
      <ol className="relative space-y-0.5 border-l border-line text-[0.9rem]">
        {items.map((item, i) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="group -ml-px flex gap-3 border-l-2 border-transparent py-1.5 pl-4 leading-snug text-ink-muted no-underline transition hover:border-accent hover:text-ink"
            >
              <span aria-hidden className="w-5 shrink-0 font-serif text-[0.8rem] tabular-nums text-ink-muted/70 transition group-hover:text-accent">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0">{item.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** The table of contents below `lg`: a native, closed <details> panel (no JS). */
function TocDetails({ label, items }: { label: string; items: TocItem[] }) {
  return (
    <details className="group rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line lg:hidden">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 [&::-webkit-details-marker]:hidden">
        <span className={cn(overlineClass, 'inline-flex items-center gap-2 text-accent before:size-1.5 before:rounded-full before:bg-highlight')}>{label}</span>
        <span className="flex items-center gap-2 text-sm font-semibold text-ink-muted">
          <span className="tabular-nums">{items.length}</span>
          <span aria-hidden className="grid size-8 place-items-center rounded-full bg-surface-sunken ring-1 ring-line transition group-open:rotate-180">
            <ChevronDown className="size-4" />
          </span>
        </span>
      </summary>
      <nav aria-label={label} className="border-t border-line px-2 pb-3 pt-2">
        <ol>
          {items.map((item, i) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[0.95rem] leading-snug text-ink no-underline transition hover:bg-accent-soft hover:text-accent"
              >
                <span aria-hidden className="w-5 shrink-0 font-serif text-[0.8rem] tabular-nums text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {item.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  )
}

interface GlanceSide {
  label: string
  text: string
  href?: string
  /** Short keywords of this position, shown above the text. */
  keywords?: string[]
}

/**
 * "At a glance": upright (Sun) and reversed (RotateCcw) side by side, each with a short excerpt
 * of the card's existing text (and a jump to its section), then keywords and a fact row.
 */
export function AtAGlance({
  upright,
  reversed,
  facts,
  keywords,
  className,
}: {
  upright: GlanceSide
  reversed: GlanceSide
  facts: { label: string; value: ReactNode }[]
  keywords?: { label: string; items: string[] }
  className?: string
}) {
  const side = (s: GlanceSide, Icon: typeof Sun, first: boolean) => {
    const body = (
      <>
        <span className="flex items-center gap-3">
          <span
            aria-hidden
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-full ring-1 [&_svg]:size-[1.1rem]',
              first ? 'bg-accent text-accent-ink ring-accent' : 'bg-surface-raised text-ink ring-line',
            )}
          >
            <Icon />
          </span>
          <span className="font-serif text-[1.6rem] font-[450] leading-none tracking-[-0.02em] text-ink">{s.label}</span>
          {s.href ? (
            <ArrowRight className="ml-auto size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
          ) : null}
        </span>
        {s.keywords?.length ? <span className="mt-4 block font-semibold leading-snug text-ink">{s.keywords.join(' · ')}</span> : null}
        <span className={cn('line-clamp-4 text-[1.02rem] leading-relaxed text-ink/80', s.keywords?.length ? 'mt-2' : 'mt-4')}>{s.text}</span>
      </>
    )
    const cls = cn(
      'group block h-full p-6 no-underline transition duration-200 sm:p-8',
      first && 'bg-[linear-gradient(160deg,var(--color-accent-soft),transparent_70%)]',
    )
    return s.href ? (
      <a href={s.href} className={cn(cls, 'hover:bg-surface-sunken/60')}>
        {body}
      </a>
    ) : (
      <div className={cls}>{body}</div>
    )
  }
  return (
    <div className={cn(panelClass, 'overflow-hidden', className)}>
      <div className="grid md:grid-cols-2 md:divide-x md:divide-line max-md:divide-y max-md:divide-line">
        {side(upright, Sun, true)}
        {side(reversed, RotateCcw, false)}
      </div>
      {(keywords && keywords.items.length) || facts.length ? (
        <div className="flex flex-col gap-5 border-t border-line bg-surface-sunken/70 px-6 py-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-10 sm:px-8">
          {facts.length ? (
            <dl className="flex flex-wrap gap-x-10 gap-y-4">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className={META_LABEL}>{f.label}</dt>
                  <dd className="mt-1 font-serif text-lg font-[450] text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {keywords && keywords.items.length ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn(META_LABEL, 'mr-1')}>{keywords.label}</span>
              {keywords.items.map((k) => (
                <span key={k} className="rounded-full bg-surface-raised px-3 py-1 text-xs font-semibold text-ink ring-1 ring-line">
                  {k}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

/** Life areas as a 3-up row: icon, the section's own heading and its first line, linking to the section. */
export function LifeAreas({ items, className }: { items: { id: string; title: string; text: string; icon: ReactNode }[]; className?: string }) {
  if (!items.length) return null
  return (
    <ul className={cn('grid gap-3 md:grid-cols-3', className)}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className="group flex h-full items-start gap-4 rounded-3xl bg-surface-raised p-5 no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:hover:translate-y-0 md:flex-col md:gap-0 md:p-6"
          >
            <IconTile className="size-10 transition group-hover:bg-accent group-hover:text-accent-ink">{item.icon}</IconTile>
            <span className="min-w-0 md:mt-5">
              <span className="block hyphens-auto font-serif text-xl font-[450] leading-snug tracking-[-0.02em] text-ink group-hover:text-accent">
                {item.title}
              </span>
              <span className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">{item.text}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/**
 * Long-form article typography on top of `Prose`: a 68ch measure, h2s with a short gradient
 * rule, serif-italic h3s, pull-quote blockquotes, and FAQ rows (`faqDetails` in ./headings).
 */
export const ARTICLE_PROSE = cn(
  'max-w-[68ch] [&>*:first-child]:mt-0',
  '[&_h2]:scroll-mt-28 [&_h2]:mt-16 [&_h2]:text-[1.8rem] [&_h2]:font-[450] [&_h2]:leading-[1.12] [&_h2]:tracking-[-0.02em] sm:[&_h2]:text-[2.1rem]',
  '[&_h2]:before:mb-5 [&_h2]:before:block [&_h2]:before:h-[2px] [&_h2]:before:w-10 [&_h2]:before:rounded-full [&_h2]:before:bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-ember-300))]',
  '[&_h3]:font-[450] [&_h3]:italic [&_h3]:tracking-[-0.01em]',
  '[&_blockquote]:relative [&_blockquote]:my-10 [&_blockquote]:rounded-none [&_blockquote]:border-l-[3px] [&_blockquote]:border-accent [&_blockquote]:bg-transparent [&_blockquote]:py-1 [&_blockquote]:pl-6 [&_blockquote]:pr-0 [&_blockquote]:text-[1.4rem] [&_blockquote]:italic [&_blockquote]:leading-snug [&_blockquote_p]:my-2',
  // FAQ rows made by faqDetails(): hairline rows, serif question, round +/× toggle.
  '[&_.kd-faq]:my-0 [&_.kd-faq]:border-b [&_.kd-faq]:border-line [&_h2+.kd-faq]:mt-6 [&_h2+.kd-faq]:border-t',
  '[&_.kd-faq>summary]:flex [&_.kd-faq>summary]:min-h-14 [&_.kd-faq>summary]:cursor-pointer [&_.kd-faq>summary]:list-none [&_.kd-faq>summary]:items-center [&_.kd-faq>summary]:justify-between [&_.kd-faq>summary]:gap-5 [&_.kd-faq>summary]:py-4 [&_.kd-faq>summary::-webkit-details-marker]:hidden',
  '[&_.kd-faq>summary]:after:grid [&_.kd-faq>summary]:after:size-9 [&_.kd-faq>summary]:after:shrink-0 [&_.kd-faq>summary]:after:place-items-center [&_.kd-faq>summary]:after:rounded-full [&_.kd-faq>summary]:after:bg-surface-sunken [&_.kd-faq>summary]:after:font-sans [&_.kd-faq>summary]:after:text-lg [&_.kd-faq>summary]:after:not-italic [&_.kd-faq>summary]:after:text-accent [&_.kd-faq>summary]:after:ring-1 [&_.kd-faq>summary]:after:ring-line [&_.kd-faq>summary]:after:transition',
  "[&_.kd-faq>summary]:after:content-['+']",
  '[&_.kd-faq[open]>summary]:after:rotate-45 [&_.kd-faq[open]>summary]:after:bg-accent [&_.kd-faq[open]>summary]:after:text-accent-ink',
  '[&_.kd-faq>summary_h3]:m-0 [&_.kd-faq>summary_h3]:text-[1.2rem] [&_.kd-faq>summary_h3]:not-italic [&_.kd-faq>summary_h3]:leading-snug [&_.kd-faq>summary:hover_h3]:text-accent',
  '[&_.kd-faq>div]:pb-5 [&_.kd-faq>div>p:first-child]:mt-0',
)

/** First paragraph as the article's lead. */
export const LEAD_PROSE = '[&>p:first-child]:text-[1.2rem] [&>p:first-child]:leading-[1.7] [&>p:first-child]:text-ink sm:[&>p:first-child]:text-[1.3rem]'
