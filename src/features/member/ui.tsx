/**
 * Server-safe Lumen building blocks of the logged-in product (member area, partner portal,
 * sign-in pages): panels, icon tiles, stat tiles, status pills, notices, form-field
 * classes, empty states, skeletons and dialog surfaces (docs/DESIGN.md recipes). The
 * dashboard cards (./dashboard/ui.client.tsx) and the partner portal build on these.
 */
import type { LucideIcon } from 'lucide-react'
import { AlertTriangle, ArrowUpRight, CheckCircle2, Info, XCircle } from 'lucide-react'
import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'

// ---- Tones ------------------------------------------------------------------------------

/** Accent families of the product UI: ultraviolet (brand), ember, sun, plus status + muted. */
export type Tone = 'accent' | 'ember' | 'sun' | 'success' | 'danger' | 'muted'

/** Icon tile / soft chip colours per tone (icons and text stay AA in both themes). */
export const TONE_SOFT: Record<Tone, string> = {
  accent: 'bg-accent-soft text-accent',
  ember: 'bg-ember-200/45 text-[hsl(11_75%_38%)] dark:bg-ember-500/15 dark:text-ember-300',
  sun: 'bg-sun-200/60 text-[hsl(30_80%_30%)] dark:bg-sun-400/15 dark:text-sun-300',
  success: 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] dark:bg-emerald-400/15 dark:text-emerald-300',
  danger: 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] dark:bg-rose-400/15 dark:text-rose-300',
  muted: 'bg-surface-sunken text-ink-muted',
}

/** Coloured text for small overlines inside a tone (AA on raised/sunken surfaces). */
export const TONE_TEXT: Record<Tone, string> = {
  accent: 'text-accent',
  ember: 'text-[hsl(11_75%_38%)] dark:text-ember-300',
  sun: 'text-[hsl(30_80%_30%)] dark:text-sun-300',
  success: 'text-[hsl(152_60%_26%)] dark:text-emerald-300',
  danger: 'text-[hsl(4_70%_40%)] dark:text-rose-300',
  muted: 'text-ink-muted',
}

/** Decorative glow colour in a panel corner. */
export const TONE_GLOW: Record<Tone, string> = {
  accent: 'bg-uv-400/25 dark:bg-uv-500/20',
  ember: 'bg-ember-300/30 dark:bg-ember-500/15',
  sun: 'bg-sun-300/35 dark:bg-sun-400/12',
  success: 'bg-emerald-300/25 dark:bg-emerald-400/10',
  danger: 'bg-rose-300/25 dark:bg-rose-400/10',
  muted: 'bg-transparent',
}

/** Tinted well (opportunities / advice / info boxes). */
export const TONE_WELL: Record<Tone, string> = {
  accent: 'bg-accent-soft/70 ring-accent/15',
  ember: 'bg-ember-200/25 ring-ember-400/25 dark:bg-ember-500/[0.08] dark:ring-ember-400/20',
  sun: 'bg-sun-200/30 ring-sun-400/30 dark:bg-sun-400/[0.07] dark:ring-sun-400/20',
  success: 'bg-[hsl(152_60%_96%)] ring-emerald-600/15 dark:bg-emerald-400/[0.07] dark:ring-emerald-400/20',
  danger: 'bg-[hsl(4_90%_97%)] ring-rose-600/15 dark:bg-rose-400/[0.07] dark:ring-rose-400/20',
  muted: 'bg-surface-sunken ring-line',
}

// ---- Atoms ------------------------------------------------------------------------------

/** Icon tile (recipe "Icon tile"): rounded square, soft tone background, lucide icon inside. */
export function IconTile({
  tone = 'accent',
  size = 'md',
  className,
  children,
}: {
  tone?: Tone
  size?: 'sm' | 'md' | 'lg'
  className?: string
  children: ReactNode
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center',
        size === 'sm' && 'size-9 rounded-xl [&_svg]:size-4',
        size === 'md' && 'size-11 rounded-2xl [&_svg]:size-5',
        size === 'lg' && 'size-14 rounded-2xl [&_svg]:size-6',
        TONE_SOFT[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export type Status = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

/** Status badge colours (DESIGN.md "Status colours"), each with its dark pair. */
export const STATUS_PILL: Record<Status, string> = {
  success: 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] ring-[hsl(152_60%_26%)]/15 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-300/20',
  warning: 'bg-[hsl(40_100%_93%)] text-[hsl(30_80%_30%)] ring-[hsl(30_80%_30%)]/15 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-300/20',
  danger: 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] ring-[hsl(4_70%_40%)]/15 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-300/20',
  info: 'bg-accent-soft text-accent ring-accent/15',
  neutral: 'bg-surface-sunken text-ink-muted ring-line',
}

/** Small rounded status/category pill with an optional leading dot. */
export function StatusPill({ status = 'neutral', dot, className, children }: { status?: Status; dot?: boolean; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1',
        STATUS_PILL[status],
        className,
      )}
    >
      {dot ? <span aria-hidden className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  )
}

const NOTICE_ICON: Record<Exclude<Status, 'neutral'>, LucideIcon> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
}
const NOTICE_BOX: Record<Exclude<Status, 'neutral'>, string> = {
  success:
    'bg-[hsl(152_60%_96%)] ring-[hsl(152_60%_26%)]/15 [&>svg]:text-[hsl(152_60%_30%)] dark:bg-emerald-400/10 dark:ring-emerald-300/20 dark:[&>svg]:text-emerald-300',
  warning:
    'bg-[hsl(40_100%_95%)] ring-[hsl(30_80%_30%)]/15 [&>svg]:text-[hsl(30_80%_34%)] dark:bg-amber-400/10 dark:ring-amber-300/20 dark:[&>svg]:text-amber-300',
  danger: 'bg-[hsl(4_90%_97%)] ring-[hsl(4_70%_40%)]/15 [&>svg]:text-[hsl(4_70%_45%)] dark:bg-rose-400/10 dark:ring-rose-300/20 dark:[&>svg]:text-rose-300',
  info: 'bg-accent-soft ring-accent/15 [&>svg]:text-accent',
}

/** Inline alert / notice box: icon + content, tinted by status; text stays ink for AA. */
export function Notice({ status = 'info', className, children, ...props }: { status?: Exclude<Status, 'neutral'> } & ComponentProps<'div'>) {
  const Icon = NOTICE_ICON[status]
  return (
    <div className={cn('flex items-start gap-3 rounded-2xl px-4 py-3 text-sm leading-relaxed text-ink ring-1', NOTICE_BOX[status], className)} {...props}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

/** Error text colour of form validation (DESIGN.md form recipe). */
export const errorText = 'text-[hsl(4_70%_45%)] dark:text-[hsl(4_90%_72%)]'
/** Success text colour for inline confirmations. */
export const successText = 'text-[hsl(152_60%_28%)] dark:text-emerald-300'

/** Form field recipe: input / select / textarea. */
export const inputClass =
  'h-12 w-full rounded-xl bg-surface-raised px-4 text-[0.95rem] text-ink ring-1 ring-line transition placeholder:text-ink-muted/70 hover:ring-ink/20 focus:outline-none focus:ring-2 focus:ring-accent/50 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-[hsl(4_70%_45%)]/60 disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-muted disabled:hover:ring-line'
export const labelClass = 'flex items-center gap-2 text-sm font-semibold text-ink'

/** Destructive solid button (pair with buttonClass sizes). */
export const dangerButton =
  'bg-[hsl(4_72%_48%)] text-white shadow-[0_10px_24px_-12px_hsl(4_72%_48%/0.7)] hover:-translate-y-px hover:bg-[hsl(4_72%_44%)] dark:bg-[hsl(4_80%_62%)] dark:text-ink-950 dark:hover:bg-[hsl(4_85%_68%)]'

/** Modal recipe: overlay + panel. */
export const dialogOverlay = 'fixed inset-0 z-50 bg-ink-950/40 backdrop-blur-sm data-[state=open]:animate-[fade-up_.2s_ease-out]'
export const dialogPanel =
  'fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-float)] ring-1 ring-line focus:outline-none sm:p-8'

/** Shimmer-free pulse block (respects reduced motion). */
export function SkeletonBlock({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-xl bg-ink/[0.06] motion-reduce:animate-none dark:bg-white/[0.06]', className)} />
}

/** Initials avatar on an ultraviolet → ember gradient. */
export function Avatar({ name, email, className }: { name?: string | null; email: string; className?: string }) {
  const source = (name?.trim() || email).replace(/[^\p{L}\p{N}\s]/gu, ' ').trim()
  const parts = source.split(/\s+/).filter(Boolean)
  const initials = (parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2)).toUpperCase()
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--color-uv-400),var(--color-uv-600)_55%,var(--color-ember-500))] font-serif text-base text-white shadow-[var(--shadow-glow)] ring-2 ring-surface-raised',
        className,
      )}
    >
      {initials}
    </span>
  )
}

// ---- Panels -----------------------------------------------------------------------------

/** Member page panel: white Lumen card with an optional tone glow in the corner. */
export function MemberPanel({ className, children, tone, labelledBy }: { className?: string; children: ReactNode; tone?: Tone; labelledBy?: string }) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(
        'relative isolate overflow-hidden rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7',
        tone === 'danger' && 'ring-[hsl(4_70%_45%)]/20 dark:ring-rose-300/20',
        className,
      )}
    >
      {tone && tone !== 'muted' ? (
        <div aria-hidden className={cn('pointer-events-none absolute -right-16 -top-20 -z-10 size-56 rounded-full blur-3xl', TONE_GLOW[tone])} />
      ) : null}
      {children}
    </section>
  )
}

export function PanelTitle({
  id,
  icon: Icon,
  children,
  description,
  tone = 'accent',
  as: Tag = 'h2',
  className,
}: {
  id?: string
  icon: LucideIcon
  children: ReactNode
  description?: ReactNode
  tone?: Tone
  as?: 'h2' | 'h3'
  className?: string
}) {
  return (
    <div className={cn('mb-6 flex items-start gap-4', className)}>
      <IconTile tone={tone}>
        <Icon />
      </IconTile>
      <div className="min-w-0 pt-0.5">
        <Tag id={id} className="text-xl text-ink sm:text-2xl">
          {children}
        </Tag>
        {description ? <p className="mt-1 text-sm leading-relaxed text-ink-muted">{description}</p> : null}
      </div>
    </div>
  )
}

/** Stat tile (recipe "Stat"): big serif number, muted label, icon tile. */
export function StatCard({
  title,
  value,
  icon: Icon,
  tone = 'accent',
  hint,
  href,
  className,
}: {
  title: string
  value: ReactNode
  icon: LucideIcon
  tone?: Tone
  hint?: ReactNode
  /** Makes the whole tile a link (e.g. to the list behind the number). */
  href?: string
  className?: string
}) {
  const tileClass = cn(
    'group relative isolate flex min-h-32 flex-col overflow-hidden rounded-3xl bg-surface-raised p-3.5 shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:min-h-36 sm:rounded-3xl sm:p-5',
    href && 'text-ink no-underline hover:ring-accent/30',
    className,
  )
  const body = (
    <>
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute -bottom-16 -right-10 -z-10 size-40 rounded-full opacity-70 blur-2xl transition-opacity group-hover:opacity-100',
          TONE_GLOW[tone],
        )}
      />
      <div
        aria-hidden
        className="lumen-dots pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/2 opacity-40 [mask-image:linear-gradient(to_left,black,transparent)]"
      />
      <IconTile tone={tone} size="sm" className="ring-1 ring-line">
        <Icon />
      </IconTile>
      <p className="mt-auto break-words pt-4 font-serif text-[1.75rem] font-[450] leading-none tracking-[-0.02em] text-ink tabular-nums sm:text-[2.4rem]">
        {value}
      </p>
      <p className="mt-2 text-xs font-semibold leading-snug text-ink-muted sm:text-sm">{title}</p>
      {hint ? <p className="mt-1 text-xs text-ink-muted">{hint}</p> : null}
      {href ? (
        <span
          aria-hidden
          className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-surface-sunken text-ink-muted ring-1 ring-line transition group-hover:text-accent sm:right-4 sm:top-4"
        >
          <ArrowUpRight className="size-4" />
        </span>
      ) : null}
    </>
  )
  return href ? (
    <Link href={href} className={tileClass}>
      {body}
    </Link>
  ) : (
    <div className={tileClass}>{body}</div>
  )
}

/** Empty state (recipe): icon tile + serif title + one sentence + one action in a dashed well. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative isolate flex flex-col items-center gap-3 overflow-hidden rounded-3xl border border-dashed border-line px-6 py-12 text-center sm:py-14',
        className,
      )}
    >
      <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <IconTile tone="accent" size="lg">
        <Icon />
      </IconTile>
      <p className="mt-1 font-serif text-xl text-ink">{title}</p>
      {description ? <p className="max-w-md text-sm leading-relaxed text-ink-muted">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}

// ---- Formatting -------------------------------------------------------------------------

const INTL: Record<Locale, string> = {
  de: 'de-DE',
  en: 'en-GB',
  es: 'es-ES',
  it: 'it-IT',
  fr: 'fr-FR',
  tr: 'tr-TR',
}

/** v1 format(date, 'dd. MMMM yyyy') per locale (Zurich time). */
export const formatDate = (locale: Locale, iso: string | Date) =>
  new Intl.DateTimeFormat(INTL[locale], {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Zurich',
  }).format(new Date(iso))

/** v1 format(date, 'PPp'): date and time. */
export const formatDateTime = (locale: Locale, iso: string | Date) =>
  new Intl.DateTimeFormat(INTL[locale], {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Zurich',
  }).format(new Date(iso))

/** v1 formatCurrency: de-DE for German, en-US otherwise; amounts in cents. */
export const formatCurrency = (locale: Locale, amount: number, currency: string) =>
  new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount / 100)

/**
 * Page header of the member area and partner portal (same composition as the dashboard
 * header): gradient icon tile, the page's one h1, a subtitle, optional meta row and actions,
 * open on the page's aurora instead of boxed in a card.
 */
export function AppPageHeader({
  icon: Icon,
  title,
  subtitle,
  meta,
  actions,
  className,
}: {
  icon?: LucideIcon
  title: ReactNode
  subtitle?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <header className={cn('relative pb-1 pt-1', className)}>
      <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex min-w-0 items-start gap-4 sm:gap-5">
          {Icon ? (
            <span
              aria-hidden
              className="mt-1 grid size-12 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)] sm:size-14 sm:rounded-2xl dark:bg-[linear-gradient(135deg,var(--color-uv-300),var(--color-uv-500))] dark:text-ink-950"
            >
              <Icon className="size-6" />
            </span>
          ) : null}
          <div className="min-w-0">
            <h1 className="hyphens-auto text-[2.1rem] font-[450] leading-[1.05] tracking-[-0.02em] text-ink sm:text-[2.75rem]">{title}</h1>
            {subtitle ? <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">{subtitle}</p> : null}
            {meta ? <div className="mt-4">{meta}</div> : null}
          </div>
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  )
}

/** Ring gauge (DESIGN-INSPIRATION "Ring gauge"): value / max as an ultraviolet → ember arc. */
export function RingGauge({ id, value, max, label, className }: { id: string; value: number; max: number; label: string; className?: string }) {
  const r = 34
  const c = 2 * Math.PI * r
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  return (
    <div role="img" aria-label={label} className={cn('relative grid size-24 shrink-0 place-items-center', className)}>
      <svg viewBox="0 0 80 80" aria-hidden className="absolute inset-0 size-full -rotate-90">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-uv-500)" />
            <stop offset="1" stopColor="var(--color-ember-400)" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-line)" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${c * ratio} ${c}`}
          className="transition-[stroke-dasharray] duration-700 motion-reduce:transition-none"
        />
      </svg>
      <span aria-hidden className="font-serif text-2xl leading-none tabular-nums text-ink">
        {value}
        <span className="text-sm text-ink-muted">/{max}</span>
      </span>
    </div>
  )
}
