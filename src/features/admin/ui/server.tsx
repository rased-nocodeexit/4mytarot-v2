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
  // Solid accent: the main action of a view. A lit top edge instead of a glow.
  primary:
    'bg-accent text-accent-ink shadow-[inset_0_1px_0_hsl(0_0%_100%/0.22),var(--sh-pop)] hover:brightness-[1.08] active:brightness-95',
  secondary:
    'bg-surface-raised text-ink shadow-[var(--sh-pop)] ring-1 ring-inset ring-line hover:bg-surface-sunken hover:ring-[var(--line-strong)]',
  outline: 'text-ink ring-1 ring-inset ring-line hover:bg-ink/[0.045] hover:ring-[var(--line-strong)]',
  ghost: 'text-ink-muted hover:bg-ink/[0.06] hover:text-ink',
  danger: DANGER_SOLID,
}
// Mobile (< 640 px) gets ≥ 44 px touch targets; desktop stays dense.
const SIZES: Record<ButtonSize, string> = {
  xs: 'h-9 px-3 text-xs gap-1 sm:h-7 sm:px-2.5 [&_svg]:size-3.5',
  sm: 'h-11 px-3.5 text-[0.8125rem] gap-1.5 sm:h-8 sm:px-3',
  md: 'h-11 px-4 text-[0.8125rem] gap-2 sm:h-9 sm:px-3.5',
  icon: 'size-11 p-0 sm:size-8',
}

export function adminButtonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md', extra?: string) {
  return cn(
    'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg font-medium whitespace-nowrap no-underline select-none',
    'transition-[background-color,box-shadow,filter,color] duration-150',
    'focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45',
    '[&_svg]:size-4 [&_svg]:shrink-0',
    VARIANTS[variant],
    SIZES[size],
    extra,
  )
}

/** Panel: a flat raised surface with a hairline. */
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
    <div className={cn('flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3 sm:px-5', className)}>
      <div className="min-w-0">
        <Heading className="text-[0.875rem] leading-5 font-semibold tracking-[-0.006em] text-ink">{title}</Heading>
        {description ? <p className="mt-0.5 text-[0.8125rem] leading-5 text-ink-muted">{description}</p> : null}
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
    <div className="mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[1.375rem] leading-7 font-semibold tracking-[-0.022em] hyphens-auto text-ink">{title}</h1>
        {description ? <p className="mt-1 max-w-3xl text-[0.8125rem] leading-5 text-ink-muted sm:text-[0.875rem]">{description}</p> : null}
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
        'inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-[0.6875rem] leading-none font-medium whitespace-nowrap ring-1 ring-inset',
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

/** KPI card: a quiet label with a small icon, one large number, an optional visual and hint. */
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
        'group relative flex flex-col overflow-hidden rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line sm:px-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 pt-0.5 text-[0.8125rem] leading-5 font-medium text-ink-muted">{label}</p>
        {icon ? (
          <IconTile tone={tone ?? 'neutral'} className="size-7 rounded-lg [&_svg]:size-3.5">
            {icon}
          </IconTile>
        ) : null}
      </div>
      <p className="mt-2 text-[1.625rem] leading-8 font-semibold tracking-[-0.03em] text-ink tabular-nums">{value}</p>
      {visual ? <div className="mt-2">{visual}</div> : null}
      {hint ? <div className="mt-1 text-xs leading-5 text-ink-muted">{hint}</div> : null}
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
    <div className={cn('relative isolate flex flex-col items-center justify-center gap-1 overflow-hidden px-6 py-10 text-center', className)}>
      <div
        aria-hidden
        className="admin-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_40%,#000_10%,transparent_75%)]"
      />
      {icon ? (
        <span
          className="mb-2 grid size-10 place-items-center rounded-xl bg-surface-raised text-ink-muted shadow-[var(--sh-pop)] ring-1 ring-line [&_svg]:size-[1.125rem]"
          aria-hidden
        >
          {icon}
        </span>
      ) : null}
      <p className="text-[0.875rem] leading-5 font-semibold text-ink">{title}</p>
      {description ? <p className="max-w-sm text-[0.8125rem] leading-5 text-ink-muted">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('admin-skeleton rounded-lg', className)} aria-hidden />
}

/** Loading placeholder for a whole admin page (Suspense fallback): the page's outline. */
export function PageSkeleton({ label = 'Wird geladen…' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="mb-6 space-y-2.5 border-b border-line pb-5">
        <Skeleton className="h-7 w-56 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid overflow-hidden rounded-3xl bg-surface-raised ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-3 border-b border-line p-5 last:border-b-0 sm:border-r lg:border-b-0 lg:last:border-r-0">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-3 w-32 max-w-full" />
          </div>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-3xl bg-surface-raised ring-1 ring-line">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-28" />
        </div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4 border-b border-line px-5 py-3.5 last:border-0">
            <Skeleton className="size-7 shrink-0 rounded-full" />
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="ml-auto h-3.5 w-16" />
            <Skeleton className="hidden h-3.5 w-24 sm:block" />
          </div>
        ))}
      </div>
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
      className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl px-3.5 py-2.5 text-[0.8125rem] ring-1 ring-inset', TONE_SOFT[tone], className)}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span aria-hidden className={cn('mt-[0.4375rem] size-1.5 shrink-0 rounded-full', TONE_DOT[tone])} />
        <div className="min-w-0 flex-1">
          {title ? <p className="leading-5 font-semibold">{title}</p> : null}
          {children ? <div className={cn(title && 'mt-0.5', 'leading-5')}>{children}</div> : null}
        </div>
      </div>
      {action}
    </div>
  )
}

/** Compact key → value grid. */
export function DefinitionList({ items, className }: { items: [ReactNode, ReactNode][]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-4 gap-y-2 text-[0.8125rem] leading-5', className)}>
      {items.map(([k, v], i) => (
        <div key={i} className="contents">
          <dt className="text-ink-muted">{k}</dt>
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

