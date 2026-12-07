/**
 * Server-safe admin UI primitives (no hooks, usable from server and client components).
 * The dense "console" flavour of Lumen (docs/DESIGN.md): semantic tokens only, so light
 * (default) and dark both work; status colours come from ./tones.
 */
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/ui/cn'
import { IconTile } from './recipes'
import { DANGER_SOLID, TONE_DOT, TONE_SOFT, type Tone } from './tones'

export type { Tone }
export { IconTile, TABLE, TrendChip } from './recipes'
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'icon'

const VARIANTS: Record<ButtonVariant, string> = {
  // Ultraviolet gradient pill: the main action of a view.
  primary:
    'bg-accent text-accent-ink shadow-[0_6px_20px_-8px_hsl(42_80%_62%/0.7)] hover:brightness-110 active:brightness-95',
  secondary:
    'bg-surface-raised text-ink ring-1 ring-inset ring-line hover:bg-surface-sunken',
  outline: 'text-ink ring-1 ring-inset ring-line hover:bg-ink/[0.04]',
  ghost: 'text-ink-muted hover:bg-ink/[0.06] hover:text-ink',
  danger: DANGER_SOLID,
}
// Mobile (< 640 px) gets ≥ 44 px touch targets; desktop stays dense.
const SIZES: Record<ButtonSize, string> = {
  xs: 'h-9 px-3 text-xs gap-1 sm:h-7 sm:px-2.5 [&_svg]:size-3.5',
  sm: 'h-11 px-3.5 text-[0.8125rem] gap-1.5 sm:h-8 sm:px-3',
  md: 'h-11 px-4.5 text-sm gap-2 sm:h-9 sm:px-4',
  icon: 'size-11 p-0 sm:size-8',
}

export function adminButtonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md', extra?: string) {
  return cn(
    'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md font-medium whitespace-nowrap no-underline transition-colors duration-150',
    'focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45',
    '[&_svg]:size-4 [&_svg]:shrink-0',
    VARIANTS[variant],
    SIZES[size],
    extra,
  )
}

/** Raised white card with the Lumen hairline + soft shadow. */
export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn('rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line', className)}
      {...props}
    />
  )
}

export function PanelHeader({
  title,
  description,
  actions,
  className,
  as: Heading = 'h2',
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
  as?: 'h2' | 'h3'
}) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5', className)}>
      <div className="min-w-0">
        <Heading className="text-[0.9rem] leading-6 text-ink">{title}</Heading>
        {description ? <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-ink-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function PanelBody({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('p-4 sm:p-5', className)} {...props} />
}

/** Page title row (the only <h1> of an admin page). */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[1.5rem] leading-tight hyphens-auto text-ink">{title}</h1>
        {description ? <p className="mt-1 max-w-3xl text-[0.875rem] leading-relaxed text-ink-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function Badge({
  tone = 'neutral',
  dot,
  className,
  children,
  ...props
}: ComponentProps<'span'> & { tone?: Tone; dot?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.72rem] leading-4 font-medium whitespace-nowrap ring-1 ring-inset',
        '[&_svg]:size-3',
        TONE_SOFT[tone],
        className,
      )}
      {...props}
    >
      {dot ? <span aria-hidden className={cn('size-1.5 rounded-full', TONE_DOT[tone])} /> : null}
      {children}
    </span>
  )
}

/** KPI card: icon tile + label, a big serif number, a hint and an optional visual (sparkline). */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone,
  visual,
  className,
}: {
  label: ReactNode
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  tone?: Tone
  /** Small chart under the number (e.g. <Sparkline/>). */
  visual?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-5',
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        {icon ? <IconTile tone={tone ?? 'accent'}>{icon}</IconTile> : null}
        <p className="min-w-0 text-[0.8125rem] leading-snug font-medium text-ink-muted">{label}</p>
      </div>
      <p className="mt-3 text-[1.75rem] leading-none font-semibold tracking-[-0.02em] text-ink tabular-nums">
        {value}
      </p>
      {visual ? <div className="mt-3">{visual}</div> : null}
      {hint ? <div className="mt-2 text-xs leading-relaxed text-ink-muted">{hint}</div> : null}
    </div>
  )
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  icon?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'm-3 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-surface-sunken/40 px-6 py-10 text-center sm:m-4',
        className,
      )}
    >
      {icon ? (
        <span className="mb-1 grid size-11 place-items-center rounded-2xl bg-accent-soft text-accent [&_svg]:size-5" aria-hidden>
          {icon}
        </span>
      ) : null}
      <p className="font-serif text-lg leading-snug text-ink">{title}</p>
      {description ? <p className="max-w-md text-[0.8125rem] leading-relaxed text-ink-muted">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-ink/[0.07]', className)} aria-hidden />
}

/** Loading placeholder for a whole admin page (Suspense fallback). */
export function PageSkeleton({ label = 'Wird geladen…' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">{label}</span>
      <div className="space-y-2">
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-3xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-3xl" />
    </div>
  )
}

export function Alert({
  tone = 'info',
  title,
  children,
  action,
  className,
}: {
  tone?: Tone
  title?: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 text-sm ring-1 ring-inset', TONE_SOFT[tone], className)}
    >
      <span aria-hidden className={cn('size-2 shrink-0 self-start rounded-full', title || children ? 'mt-[0.4rem]' : '', TONE_DOT[tone])} />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-bold">{title}</p> : null}
        {children ? <div className={cn(title && 'mt-0.5', 'text-[0.8125rem] leading-relaxed')}>{children}</div> : null}
      </div>
      {action}
    </div>
  )
}

/** Compact key → value grid. */
export function DefinitionList({ items, className }: { items: [ReactNode, ReactNode][]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-4 gap-y-2.5 text-[0.8125rem]', className)}>
      {items.map(([k, v], i) => (
        <div key={i} className="contents">
          <dt className="font-medium text-ink-muted">{k}</dt>
          <dd className="min-w-0 break-words text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function formatDateTime(value: Date | string | null | undefined, locale = 'de'): string {
  if (!value) return '–'
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return '–'
  return new Intl.DateTimeFormat(locale === 'de' ? 'de-CH' : locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Zurich',
  }).format(d)
}

export function formatDate(value: Date | string | null | undefined, locale = 'de'): string {
  if (!value) return '–'
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return '–'
  return new Intl.DateTimeFormat(locale === 'de' ? 'de-CH' : locale, { dateStyle: 'medium', timeZone: 'Europe/Zurich' }).format(d)
}

export function formatMoney(cents: number, currency = 'eur', locale = 'de'): string {
  return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : locale, { style: 'currency', currency: currency.toUpperCase() }).format(
    cents / 100,
  )
}

