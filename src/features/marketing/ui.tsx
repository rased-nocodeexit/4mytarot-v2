/**
 * Lumen building blocks shared by the home page and the marketing / info / legal / pricing
 * pages (docs/DESIGN.md "Recipes"). Server-safe (no hooks), so client islands can use them
 * too. Colours only through the semantic tokens and the uv / ember / sun / ink scales.
 */
import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { ArrowRight, Check, type LucideIcon } from 'lucide-react'
import { cn } from '@/ui/cn'
import { Eyebrow } from '@/ui/primitives'

// ---------------------------------------------------------------------------
// Tones
// ---------------------------------------------------------------------------

export type Tone = 'accent' | 'ember' | 'sun' | 'ink' | 'success' | 'warning' | 'danger'

/** Soft tile / chip background + readable foreground for each tone (AA in both themes). */
export const TONE_SOFT: Record<Tone, string> = {
  accent: 'bg-accent-soft text-accent',
  ember: 'bg-ember-200/45 text-ember-600 dark:bg-ember-400/15 dark:text-ember-300',
  sun: 'bg-sun-200/60 text-[hsl(30_80%_30%)] dark:bg-sun-400/15 dark:text-sun-300',
  ink: 'bg-ink text-surface',
  success: 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] dark:bg-[hsl(152_60%_45%/0.15)] dark:text-[hsl(152_60%_72%)]',
  warning: 'bg-[hsl(40_100%_93%)] text-[hsl(30_80%_30%)] dark:bg-[hsl(40_100%_55%/0.14)] dark:text-[hsl(40_95%_72%)]',
  danger: 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] dark:bg-[hsl(4_90%_60%/0.14)] dark:text-[hsl(4_90%_76%)]',
}

/** Foreground only (icons, small labels on a neutral surface). */
export const TONE_TEXT: Record<Tone, string> = {
  accent: 'text-accent',
  ember: 'text-ember-600 dark:text-ember-300',
  sun: 'text-[hsl(30_80%_34%)] dark:text-sun-300',
  ink: 'text-ink',
  success: 'text-[hsl(152_60%_28%)] dark:text-[hsl(152_60%_70%)]',
  warning: 'text-[hsl(30_80%_32%)] dark:text-[hsl(40_95%_70%)]',
  danger: 'text-[hsl(4_70%_42%)] dark:text-[hsl(4_90%_74%)]',
}

// ---------------------------------------------------------------------------
// Decoration (CSS only, aria-hidden)
// ---------------------------------------------------------------------------

/** Blurred aurora mesh. Put it inside a `relative isolate` parent. */
export function Aurora({ className }: { className?: string }) {
  return <div aria-hidden className={cn('lumen-aurora pointer-events-none absolute -z-10 opacity-70 blur-2xl', className)} />
}

/** Fine dot grid that fades towards the edges. */
export function Dots({ className }: { className?: string }) {
  return <div aria-hidden className={cn('lumen-dots pointer-events-none absolute -z-10', className)} />
}

/** Radial ultraviolet glow for ink panels. */
export function Glow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.5),transparent)] blur-2xl',
        className,
      )}
    />
  )
}

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

/** A page section with the Lumen rhythm and a centred 6xl column. */
export function Band({
  children,
  className,
  inner,
  id,
  labelledBy,
}: {
  children: ReactNode
  className?: string
  inner?: string
  id?: string
  labelledBy?: string
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('relative py-14 sm:py-24', className)}>
      <div className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8', inner)}>{children}</div>
    </section>
  )
}

/** Eyebrow + h2 + intro. `align="center"` for centred bands. Heading level stays h2 by default. */
export function SectionIntro({
  eyebrow,
  title,
  intro,
  id,
  as: Tag = 'h2',
  align = 'left',
  className,
  titleClassName,
  children,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  id?: string
  as?: 'h2' | 'h3'
  align?: 'left' | 'center'
  className?: string
  titleClassName?: string
  children?: ReactNode
}) {
  return (
    <div className={cn('mb-10 max-w-3xl sm:mb-14', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow ? <Eyebrow className="mb-4">{eyebrow}</Eyebrow> : null}
      <Tag id={id} className={cn('scroll-mt-28 text-[2rem] text-ink sm:text-[2.6rem]', titleClassName)}>
        {title}
      </Tag>
      {intro ? (
        <div className={cn('mt-4 text-lg leading-relaxed text-ink-muted', align === 'center' && 'mx-auto max-w-2xl')}>{intro}</div>
      ) : null}
      {children}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Small pieces
// ---------------------------------------------------------------------------

const TILE_SIZES = {
  sm: ['size-9 rounded-xl', 'size-4'],
  md: ['size-11 rounded-2xl', 'size-5'],
  lg: ['size-14 rounded-2xl', 'size-6'],
} as const

/** Icon tile: rounded square with a lucide icon. */
export function IconTile({
  icon: Icon,
  tone = 'accent',
  size = 'md',
  className,
}: {
  icon: LucideIcon
  tone?: Tone
  size?: keyof typeof TILE_SIZES
  className?: string
}) {
  const [box, glyph] = TILE_SIZES[size]
  return (
    <span aria-hidden className={cn('grid shrink-0 place-items-center', box, TONE_SOFT[tone], className)}>
      <Icon className={glyph} strokeWidth={1.9} />
    </span>
  )
}

/** Small pill label in a tone. */
export function Pill({ tone = 'accent', className, ...props }: ComponentProps<'span'> & { tone?: Tone }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide', TONE_SOFT[tone], className)}
      {...props}
    />
  )
}

/** Neutral chip for tags and non-interactive options. */
export const chipClass =
  'inline-flex min-h-10 items-center gap-2 rounded-full bg-surface-raised px-4 text-sm font-semibold text-ink ring-1 ring-line'

/** Text link with an arrow, 44 px tall hit area. */
export function ArrowLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        'group inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent no-underline transition hover:text-ink',
        className,
      )}
      {...props}
    >
      {children}
      <ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-0.5" />
    </Link>
  )
}

/** Check-mark list. */
export function CheckList({
  items,
  tone = 'accent',
  className,
  itemClassName,
}: {
  items: ReactNode[]
  tone?: Tone
  className?: string
  itemClassName?: string
}) {
  return (
    <ul className={cn('space-y-3', className)}>
      {items.map((item, i) => (
        <li key={i} className={cn('flex items-start gap-3 text-[0.97rem] leading-relaxed text-ink', itemClassName)}>
          <span aria-hidden className={cn('mt-0.5 grid size-6 shrink-0 place-items-center rounded-full', TONE_SOFT[tone])}>
            <Check className="size-3.5" strokeWidth={2.6} />
          </span>
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** Big serif number + muted label. */
export function Stat({ value, label, className }: { value: ReactNode; label: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-3xl bg-surface-sunken p-5 ring-1 ring-line', className)}>
      <p className="font-serif text-4xl leading-none tracking-[-0.03em] text-ink">{value}</p>
      <p className="mt-2 text-sm font-medium text-ink-muted">{label}</p>
    </div>
  )
}

/** Callout / alert box. `role` is left to the caller (alerts in forms pass role="alert"). */
export function Callout({
  tone = 'accent',
  icon: Icon,
  title,
  children,
  className,
  ...props
}: Omit<ComponentProps<'div'>, 'title'> & { tone?: Tone; icon?: LucideIcon; title?: ReactNode }) {
  return (
    <div className={cn('flex gap-4 rounded-3xl p-5 ring-1 ring-line sm:p-6', 'bg-surface-raised', className)} {...props}>
      {Icon ? <IconTile icon={Icon} tone={tone} size="sm" /> : null}
      <div className="min-w-0 flex-1 text-[0.97rem] leading-relaxed text-ink-muted">
        {title ? <p className="mb-1 font-bold text-ink">{title}</p> : null}
        {children}
      </div>
    </div>
  )
}

/** Dark ink panel with an ultraviolet glow (CTA band recipe). Same look in both themes. */
export function InkPanel({ className, children, glow = 'top' }: { className?: string; children: ReactNode; glow?: 'top' | 'corner' | 'none' }) {
  return (
    <div
      className={cn(
        'relative isolate overflow-hidden rounded-3xl bg-ink-950 text-white ring-1 ring-white/10 dark:bg-ink-900',
        className,
      )}
    >
      {glow === 'top' ? <Glow className="-top-40 left-1/2 h-80 w-[56rem] max-w-[200%] -translate-x-1/2" /> : null}
      {glow === 'corner' ? <Glow className="-right-32 -top-32 size-[28rem]" /> : null}
      {children}
    </div>
  )
}

/** Empty state: icon tile + serif title + one sentence + action, in a dashed well. */
export function EmptyState({
  icon,
  title,
  text,
  action,
  className,
}: {
  icon: LucideIcon
  title: ReactNode
  text?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-3xl border border-dashed border-line px-6 py-12 text-center', className)}>
      <IconTile icon={icon} className="mx-auto" />
      <p className="mt-4 font-serif text-2xl text-ink">{title}</p>
      {text ? <p className="mx-auto mt-2 max-w-md text-ink-muted">{text}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Forms and overlays (class recipes)
// ---------------------------------------------------------------------------

export const labelClass = 'mb-2 block text-sm font-semibold text-ink'
export const fieldClass =
  'h-12 w-full rounded-xl bg-surface-raised px-4 text-[1rem] text-ink ring-1 ring-line transition placeholder:text-ink-muted/70 hover:ring-ink/25 focus:outline-none focus:ring-2 focus:ring-accent/50 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-[hsl(4_70%_50%)] disabled:opacity-60'
export const textareaClass = cn(fieldClass, 'h-auto min-h-36 py-3 leading-relaxed')
export const helpClass = 'mt-1.5 text-sm text-ink-muted'
export const errorClass = 'mt-1.5 text-sm font-medium text-[hsl(4_70%_45%)] dark:text-[hsl(4_90%_72%)]'

export const overlayClass = 'fixed inset-0 bg-ink-950/40 backdrop-blur-sm'
export const dialogPanelClass = 'rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-float)] ring-1 ring-line sm:p-8'
/** Round 44 px icon button (close buttons etc.). */
export const iconButtonClass =
  'grid size-11 shrink-0 place-items-center rounded-full text-ink-muted transition hover:bg-ink/[0.06] hover:text-ink'
