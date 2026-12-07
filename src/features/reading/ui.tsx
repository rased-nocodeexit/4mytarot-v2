/**
 * Lumen building blocks of the tarot tools (reading, daily card, first card, yes/no, year
 * card, Rauhnächte), on top of the page kit (src/ui/page.tsx). Server-safe (no hooks), so
 * both the server pages and the client islands use them. Colours only via semantic tokens,
 * the uv · ember · sun · ink scales and the DESIGN.md status pairs.
 */
import type { CSSProperties, ComponentProps, ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/ui/cn'
import { CardArt, h2Class, overlineClass, panelClass } from '@/ui/page'
import { Faq } from '@/ui/primitives'
import { CardBack } from '@/ui/TarotCardImage'
import { styles } from './motion'

/** Status / tone pairs (DESIGN "Status colours"), AA in both themes. */
export const TONE = {
  accent: 'bg-accent-soft text-accent',
  success: 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] dark:bg-[hsl(152_60%_45%/0.15)] dark:text-[hsl(152_55%_70%)]',
  warning: 'bg-[hsl(40_100%_93%)] text-[hsl(30_80%_30%)] dark:bg-sun-500/15 dark:text-sun-300',
  danger: 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] dark:bg-[hsl(4_90%_60%/0.15)] dark:text-[hsl(4_90%_75%)]',
  ember: 'bg-[hsl(14_100%_95%)] text-[hsl(11_75%_38%)] dark:bg-ember-500/15 dark:text-ember-300',
  neutral: 'bg-surface-sunken text-ink-muted',
  ink: 'bg-ink text-surface',
} as const
export type Tone = keyof typeof TONE

/** Text-only variants of the tones (for icons and labels on raised surfaces). */
export const TONE_TEXT: Record<Tone, string> = {
  accent: 'text-accent',
  success: 'text-[hsl(152_60%_28%)] dark:text-[hsl(152_55%_70%)]',
  warning: 'text-[hsl(30_80%_32%)] dark:text-sun-300',
  danger: 'text-[hsl(4_70%_42%)] dark:text-[hsl(4_90%_75%)]',
  ember: 'text-[hsl(11_75%_40%)] dark:text-ember-300',
  neutral: 'text-ink-muted',
  ink: 'text-ink',
}

/** Western elements → Lumen tones (replaces the old per-element rainbow classes). */
export const WESTERN_ELEMENT_TONE: Record<'fire' | 'earth' | 'air' | 'water', Tone> = {
  fire: 'ember',
  earth: 'success',
  air: 'warning',
  water: 'accent',
}
/** Chinese elements → Lumen tones. */
export const CHINESE_ELEMENT_TONE: Record<'wood' | 'fire' | 'earth' | 'metal' | 'water', Tone> = {
  wood: 'success',
  fire: 'ember',
  earth: 'warning',
  metal: 'neutral',
  water: 'accent',
}

/** Raised card used for every result block. */
export const panel = 'rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7'

/** Lumen form field (DESIGN "Form field"). */
export const field =
  'h-12 w-full rounded-xl bg-surface-raised px-4 text-ink ring-1 ring-line transition placeholder:text-ink-muted/70 hover:ring-ink/25 focus:outline-none focus:ring-2 focus:ring-accent/50'

/** Field label. */
export const fieldLabel = 'text-sm font-semibold text-ink'

/** Step heading inside the tools (serif, focusable target for step changes). */
export const stepHeading = 'hyphens-auto text-[1.9rem] font-[450] leading-[1.08] tracking-[-0.02em] text-ink outline-none sm:text-[2.4rem]'

/** Small uppercase label above a block (no dot). */
export const overline = cn(overlineClass, 'text-ink-muted')

/** Keyword chip (results). */
export const keywordChip = 'inline-flex items-center rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent ring-1 ring-accent/10'

/** Error line inside a tool (role="alert" on the element). */
export const alertClass = cn('flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold', TONE.danger)

/**
 * The stage every tool island sits on: the big raised panel of the page with a soft aurora
 * along the top, a fine dot grid and an optional hairline footer (the entertainment notice).
 */
export function ToolStage({
  className,
  bodyClassName,
  children,
  footer,
  ...props
}: ComponentProps<'section'> & { footer?: ReactNode; bodyClassName?: string }) {
  return (
    <section className={cn('relative isolate overflow-clip', panelClass, 'shadow-[var(--shadow-float)]', className)} {...props}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[26rem] overflow-hidden rounded-t-3xl">
        <div className="lumen-aurora absolute -inset-x-24 -top-48 h-96 opacity-40 blur-3xl dark:opacity-55" />
        <div className="lumen-dots absolute inset-0 opacity-45 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
      </div>
      <span
        aria-hidden
        className="absolute inset-x-10 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-uv-400),var(--color-ember-400),transparent)] opacity-60"
      />
      <div className={cn('px-4 py-8 sm:px-10 sm:py-12', bodyClassName)}>{children}</div>
      {footer ? <div className="border-t border-line bg-surface-sunken/50 px-4 py-4 sm:px-10">{footer}</div> : null}
    </section>
  )
}

/**
 * The face-down deck the visitor draws from (only inside the interactive tools): a neat pile
 * of Lumen card backs with depth, a soft glow and a shimmer on the top card.
 */
export function Deck({ className, busy = false }: { className?: string; busy?: boolean }) {
  return (
    <div aria-hidden className={cn('relative mx-auto aspect-[2/3] w-40', className)}>
      <span className="absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.32),transparent)] blur-2xl" />
      <span className="absolute -inset-8 -z-10 translate-x-6 translate-y-8 rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_68%/0.22),transparent)] blur-2xl" />
      {[3, 2, 1].map((depth) => (
        <CardBack
          key={depth}
          className="absolute inset-0 shadow-[var(--shadow-card)] brightness-[0.92]"
          style={{ transform: `translate(${depth * 4}px, ${depth * 5}px) rotate(${depth * 1.6}deg)` }}
        />
      ))}
      <CardBack className={cn('absolute inset-0 -rotate-2 shadow-[0_30px_60px_-28px_hsl(42_80%_25%/0.6)]', busy && 'motion-safe:animate-pulse')} />
      <span className={cn(styles.shimmer, 'absolute inset-0 -rotate-2 rounded-2xl')} />
    </div>
  )
}

/** A small fan of face-down cards: the spread that is about to be drawn (reading tool). */
export function FaceDownFan({ count, className }: { count: number; className?: string }) {
  const mid = (count - 1) / 2
  return (
    <div aria-hidden className={cn('relative mx-auto flex h-44 w-56 items-end justify-center', className)}>
      <span className="absolute inset-x-0 bottom-0 top-6 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.32),transparent)] blur-2xl" />
      {Array.from({ length: count }, (_, i) => (
        <CardBack
          key={i}
          // Ten cards (Celtic Cross) overlap more and fan tighter, so the fan keeps its width.
          className={cn('shrink-0 origin-bottom shadow-[0_24px_48px_-24px_hsl(42_80%_25%/0.6)]', count > 5 ? '-mx-[2.6rem] w-24' : '-mx-5 w-24')}
          style={{ transform: `rotate(${(i - mid) * (count > 5 ? 5 : count > 3 ? 9 : 12)}deg) translateY(${Math.abs(i - mid) * (count > 5 ? 3 : 6)}px)`, zIndex: 10 - Math.abs(i - mid) }}
        />
      ))}
    </div>
  )
}

/** The card that stands for each reading topic (same artwork as the home topic tiles). */
export const TOPIC_CARDS = {
  love: 37,
  career: 71,
  decision: 51,
  personal: 8,
  growth: 8,
  family: 45,
  spiritual: 20,
  general: 2,
} as const

/**
 * A selectable option shown as a tarot card tile: the artwork fills the tile, a dark wash at
 * the bottom carries the icon and the label. Used for the topic steps of the tools.
 */
export function ArtChoice({
  cardId,
  label,
  icon,
  selected = false,
  onClick,
  className,
  style,
  sizes = '(min-width: 1024px) 220px, (min-width: 640px) 30vw, 46vw',
}: {
  cardId: number
  label: ReactNode
  icon?: ReactNode
  selected?: boolean
  onClick: () => void
  className?: string
  style?: CSSProperties
  sizes?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      style={style}
      className={cn(
        'group relative isolate flex min-h-44 w-full flex-col justify-end overflow-hidden rounded-3xl bg-ink-900 p-3.5 text-left shadow-[var(--shadow-card)] ring-1 ring-ink/10 transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-float)] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:hover:translate-y-0 sm:min-h-52 sm:p-4',
        selected && 'ring-[3px] ring-accent',
        className,
      )}
    >
      <CardArt
        cardId={cardId}
        sizes={sizes}
        className="absolute inset-0 -z-20 aspect-auto size-full rounded-none object-cover object-[50%_28%] shadow-none ring-0 transition duration-700 group-hover:scale-105"
      />
      <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,hsl(42_80%_7%/0.96),hsl(42_80%_7%/0.62)_45%,transparent_78%)]" />
      {icon ? (
        <span
          aria-hidden
          className="mb-2.5 grid size-9 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md [&_svg]:size-4"
        >
          {icon}
        </span>
      ) : null}
      <span className="hyphens-auto font-serif text-[1.02rem] font-[450] leading-tight text-white sm:text-[1.2rem]">{label}</span>
      <span
        aria-hidden
        className={cn(
          'absolute right-3 top-3 grid size-8 place-items-center rounded-full transition duration-300',
          selected ? 'bg-accent text-accent-ink' : 'bg-white/15 text-white opacity-0 ring-1 ring-white/30 backdrop-blur-md group-hover:opacity-100',
        )}
      >
        <Check className="size-4" />
      </span>
    </button>
  )
}

/** Inline spinner for busy buttons (respects reduced motion). */
export function Spinner({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('inline-block size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin', className)} />
  )
}

/** FAQ section: the h2 in a sticky left column on desktop, the kit's <Faq> on the right. */
export function FaqBlock({
  title,
  items,
  id = 'faq',
  className,
}: {
  title: string
  items: { question: string; answer: ReactNode }[]
  id?: string
  className?: string
}) {
  return (
    <section className={cn('grid scroll-mt-28 gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-14', className)} aria-labelledby={id}>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <span aria-hidden className="mb-5 grid size-12 place-items-center rounded-2xl bg-accent-soft font-serif text-2xl text-accent ring-1 ring-accent/10">
          ?
        </span>
        <h2 id={id} className={h2Class}>
          {title}
        </h2>
        <span aria-hidden className="mt-6 block h-1 w-16 rounded-full bg-[linear-gradient(90deg,var(--color-uv-500),var(--color-ember-400))]" />
      </div>
      <Faq items={items} />
    </section>
  )
}
