'use client'

/**
 * Building blocks shared by the dashboard cards (v1 PanelCard / EmptyState / skeleton /
 * lock teaser / toast) in the Lumen look: white bento cards with a soft tone glow, icon
 * tiles, serif titles, dashed empty wells, status chips (docs/DESIGN.md).
 */
import Link from 'next/link'
import { useCallback, useId, useState, type ReactNode } from 'react'
import { AlertCircle, CheckCircle2, ChevronDown, Download, Loader2, Lock, Moon, RefreshCw, Star, Sun } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { successDialog } from '@/ui/dialog'
import { Button, ButtonLink } from '@/ui/primitives'
import type { ApiError } from '../client'
import { IconTile, TONE_GLOW, TONE_TEXT, TONE_WELL, errorText, successText, type Tone } from '../ui'

export type { Tone }

/**
 * A dashboard card. `feature` is the one highlighted card of a group: an ultraviolet wash
 * with an aurora corner instead of the plain white surface.
 */
export function Panel({
  tone = 'accent',
  glow = true,
  feature = false,
  className,
  children,
  labelledBy,
}: {
  tone?: Tone
  glow?: boolean
  feature?: boolean
  className?: string
  children: ReactNode
  labelledBy?: string
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(
        '@container relative isolate overflow-hidden rounded-3xl p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7',
        feature ? 'bg-[linear-gradient(160deg,var(--accent-soft),var(--surface-raised)_55%)]' : 'bg-surface-raised',
        className,
      )}
    >
      {feature ? <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-96 opacity-70 blur-2xl" /> : null}
      {glow && !feature && tone !== 'muted' ? (
        <div aria-hidden className={cn('pointer-events-none absolute -right-20 -top-24 -z-10 size-60 rounded-full blur-3xl', TONE_GLOW[tone])} />
      ) : null}
      {children}
    </section>
  )
}

const SOLID_TILE =
  'bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)] dark:bg-[linear-gradient(135deg,var(--color-uv-300),var(--color-uv-500))] dark:text-ink-950'

export function Crest({ tone = 'accent', solid = false, children }: { tone?: Tone; solid?: boolean; children: ReactNode }) {
  return (
    <IconTile tone={tone} className={solid ? SOLID_TILE : undefined}>
      {children}
    </IconTile>
  )
}

export function PanelHeader({
  id,
  icon,
  tone = 'accent',
  title,
  badges,
  subtitle,
  aside,
  solid,
}: {
  id?: string
  icon: ReactNode
  tone?: Tone
  title: ReactNode
  badges?: ReactNode
  subtitle?: ReactNode
  aside?: ReactNode
  /** Solid ultraviolet icon tile (feature cards). */
  solid?: boolean
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 @xl:flex-row @xl:items-start @xl:justify-between">
      <div className="flex min-w-0 items-start gap-4">
        <Crest tone={tone} solid={solid}>
          {icon}
        </Crest>
        <div className="min-w-0 pt-0.5">
          <h3 id={id} className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xl leading-tight text-ink sm:text-[1.6rem]">
            {title}
            {badges}
          </h3>
          {subtitle ? <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">{subtitle}</div> : null}
        </div>
      </div>
      {aside ? <div className="flex shrink-0 flex-wrap items-center gap-1.5 @xl:max-w-[45%] @xl:justify-end">{aside}</div> : null}
    </header>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-xl bg-ink/[0.06] motion-reduce:animate-none dark:bg-white/[0.06]', className)} />
}

/** Generic loading card (header + text lines + boxes). */
export function LoadingPanel({ lines = 3, boxes = 2 }: { lines?: number; boxes?: number }) {
  const { t } = useI18n()
  return (
    <section className="@container rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7" aria-busy="true">
      <span className="sr-only" role="status">
        {t('common.loading')}
      </span>
      <div className="mb-6 flex items-center gap-4">
        <Skeleton className="size-11 rounded-2xl" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-5 w-48 max-w-full" />
          <Skeleton className="h-3 w-32" />
        </div>
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: lines }, (_, i) => (
          <Skeleton key={i} className={cn('h-3.5', i % 3 === 2 ? 'w-3/4' : i % 2 ? 'w-11/12' : 'w-full')} />
        ))}
      </div>
      {boxes ? (
        <div className="mt-6 grid gap-3 @xl:grid-cols-2">
          {Array.from({ length: boxes }, (_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      ) : null}
    </section>
  )
}

/** Small ultraviolet pill with a lock: marks premium-only content. */
export function PremiumBadge({ label }: { label?: string }) {
  const { t } = useI18n()
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] px-2.5 py-0.5 font-sans text-xs font-bold tracking-normal text-white dark:bg-[linear-gradient(135deg,var(--color-uv-300),var(--color-uv-400))] dark:text-ink-950">
      <Lock className="size-3" aria-hidden />
      {label ?? t('nav.premium')}
    </span>
  )
}

/** v1 locked teaser: blurred preview, lock tile, prompt, primary CTA to the prices page. */
export function LockedTeaser({ prompt, cta, href, preview }: { prompt: string; cta: ReactNode; href: string; preview?: ReactNode }) {
  const lock = (
    <span className="grid size-12 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-float)] ring-1 ring-line">
      <Lock className="size-5" aria-hidden />
    </span>
  )
  return (
    <div className="space-y-5">
      {preview ? (
        <div className="relative overflow-hidden rounded-2xl bg-surface-sunken p-5 ring-1 ring-line">
          <div aria-hidden className="select-none opacity-70 blur-[6px]">
            {preview}
          </div>
          <div aria-hidden className="absolute inset-0 grid place-items-center bg-gradient-to-t from-surface-raised/90 via-surface-raised/30 to-transparent">
            {lock}
          </div>
        </div>
      ) : null}
      <div
        className={cn(
          'flex flex-col gap-4',
          !preview && 'relative isolate items-center overflow-hidden rounded-3xl border border-dashed border-accent/30 bg-accent-soft/40 px-6 py-9 text-center',
        )}
      >
        {!preview ? (
          <>
            <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-70" />
            <span aria-hidden>{lock}</span>
          </>
        ) : null}
        <p className="max-w-prose text-sm leading-relaxed text-ink-muted">{prompt}</p>
        <ButtonLink href={href} size="sm" className="w-fit">
          {cta}
        </ButtonLink>
      </div>
    </div>
  )
}

/** Empty state inside a card: dashed well, icon tile, title, one line, one action. */
export function EmptyBlock({
  icon,
  title,
  description,
  action,
  tone = 'accent',
}: {
  icon: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  tone?: Tone
}) {
  return (
    <div className="relative isolate flex flex-col items-center gap-3 overflow-hidden rounded-3xl border border-dashed border-line px-6 py-10 text-center">
      <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <Crest tone={tone}>{icon}</Crest>
      <p className="max-w-sm font-semibold text-ink">{title}</p>
      {description ? <p className="max-w-sm text-sm leading-relaxed text-ink-muted">{description}</p> : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  )
}

/** User-facing text for an API error (AI not configured, gates, rate limits). */
export function useErrorText() {
  const { t } = useI18n()
  return useCallback(
    (error: ApiError | string | null | undefined): string => {
      if (!error) return ''
      const code = typeof error === 'string' ? error : (error.code ?? '')
      switch (code) {
        case 'AI_UNAVAILABLE':
        case 'AI_RATE_LIMIT':
        case 'AI_PAYMENT_REQUIRED':
        case 'AI_ERROR':
        case 'AI_PARSE_ERROR':
          return t('astroChart.errorAiUnavailable')
        case 'YEARLY_REQUIRED':
          return t('annualReading.yearlyRequired')
        case 'SUBSCRIPTION_REQUIRED':
        case 'NOT_PREMIUM':
          return t('reading.subscriptionRequired')
        case 'RATE_LIMITED':
        case 'rate_limited':
          return t('common.tryAgain')
        default:
          return typeof error === 'string' ? t('common.error') : error.message || t('common.error')
      }
    },
    [t],
  )
}

export const isGateError = (e: ApiError | null | undefined) => !!e && (e.status === 403 || e.code === 'SUBSCRIPTION_REQUIRED' || e.code === 'YEARLY_REQUIRED')

export function ErrorBlock({ error, onRetry }: { error: ApiError | string; onRetry?: () => void }) {
  const { t } = useI18n()
  const text = useErrorText()(error)
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-3xl bg-[hsl(4_90%_97%)] px-6 py-8 text-center ring-1 ring-[hsl(4_70%_40%)]/15 dark:bg-rose-400/[0.08] dark:ring-rose-300/20"
      role="alert"
    >
      <span className="grid size-11 place-items-center rounded-2xl bg-surface-raised text-[hsl(4_70%_45%)] shadow-[var(--shadow-card)] dark:text-rose-300">
        <AlertCircle className="size-5" aria-hidden />
      </span>
      <p className="max-w-prose text-sm text-ink">{text}</p>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden />
          {t('common.retry')}
        </Button>
      ) : null}
    </div>
  )
}

const SIGN_CHIP: Record<'sun' | 'moon' | 'rising', string> = {
  sun: 'bg-sun-200/50 ring-sun-400/30 [&_svg]:text-[hsl(30_80%_34%)] dark:bg-sun-400/10 dark:ring-sun-300/20 dark:[&_svg]:text-sun-300',
  moon: 'bg-accent-soft ring-accent/15 [&_svg]:text-accent',
  rising: 'bg-ember-200/35 ring-ember-400/25 [&_svg]:text-[hsl(11_75%_38%)] dark:bg-ember-500/10 dark:ring-ember-300/20 dark:[&_svg]:text-ember-300',
}

export function SignChip({ kind, sign, size = 'sm' }: { kind: 'sun' | 'moon' | 'rising'; sign: string; size?: 'sm' | 'md' }) {
  const { t } = useI18n()
  const Icon = kind === 'sun' ? Sun : kind === 'moon' ? Moon : Star
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold text-ink ring-1',
        SIGN_CHIP[kind],
        size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-9 px-3.5 text-sm',
      )}
    >
      <Icon className={size === 'sm' ? 'size-3.5' : 'size-4'} aria-hidden />
      <span>{t(`zodiac.${sign}`)}</span>
    </span>
  )
}

export function SignChips({ sun, moon, rising }: { sun?: string | null; moon?: string | null; rising?: string | null }) {
  if (!sun && !moon && !rising) return null
  return (
    <>
      {sun ? <SignChip kind="sun" sign={sun} /> : null}
      {moon ? <SignChip kind="moon" sign={moon} /> : null}
      {rising ? <SignChip kind="rising" sign={rising} /> : null}
    </>
  )
}

/** "New" notification chip: raised pill with a pulsing ember dot (DESIGN-INSPIRATION notification chip). */
export function NewBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-surface-raised py-1 pl-2 pr-3 font-sans text-xs font-bold tracking-normal text-ink shadow-[var(--shadow-float)] ring-1 ring-line">
      <span aria-hidden className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-highlight opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2 rounded-full bg-highlight" />
      </span>
      {label}
    </span>
  )
}

export function ExportButton({ onClick, busy, label, className }: { onClick: () => void; busy: boolean; label: string; className?: string }) {
  return (
    <Button variant="secondary" size="sm" onClick={onClick} disabled={busy} className={cn('h-11 w-fit', className)}>
      {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Download className="size-4" aria-hidden />}
      {label}
    </Button>
  )
}

/** Polite live region styled as an inline toast chip (replaces v1 toasts). */
export function useStatus() {
  const [status, setStatus] = useState<{ text: string; error: boolean } | null>(null)
  const show = useCallback((text: string, error = false) => setStatus({ text, error }), [])
  const node = (
    <p
      role="status"
      aria-live="polite"
      className={cn(
        status ? 'inline-flex max-w-full animate-fade-up items-start gap-2 rounded-2xl px-3.5 py-2 text-sm font-medium ring-1' : 'sr-only',
        status && !status.error && cn('bg-[hsl(152_60%_96%)] ring-[hsl(152_60%_26%)]/15 dark:bg-emerald-400/10 dark:ring-emerald-300/20', successText),
        status?.error && cn('bg-[hsl(4_90%_97%)] ring-[hsl(4_70%_40%)]/15 dark:bg-rose-400/10 dark:ring-rose-300/20', errorText),
      )}
    >
      {status ? (
        status.error ? (
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
        ) : (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
        )
      ) : null}
      <span className="min-w-0">{status?.text ?? ''}</span>
    </p>
  )
  return { show, node }
}

/** Runs a lazy PDF export: the site's "PDF ready" dialog on success, the v1 error message inline. */
export function usePdfExport() {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const status = useStatus()
  const run = useCallback(
    async (fn: () => Promise<void>, success: string, failure: string) => {
      setBusy(true)
      try {
        await fn()
        void successDialog({ icon: 'file', title: t('dialog.pdf.title'), description: t('dialog.pdf.text') })
      } catch (err) {
        console.error('PDF export error:', err)
        status.show(failure, true)
      } finally {
        setBusy(false)
      }
    },
    [status, t],
  )
  return { busy, run, statusNode: status.node }
}

/** Show/hide section (v1 Collapsible / AnimatePresence toggles), CSS-only transition. */
export function Disclosure({
  label,
  icon,
  children,
  className,
  buttonClassName,
  defaultOpen = false,
}: {
  label: ReactNode
  icon?: ReactNode
  children: ReactNode
  className?: string
  buttonClassName?: string
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'group flex min-h-11 w-full items-center justify-between gap-2 rounded-2xl bg-surface-sunken px-4 py-2.5 text-left text-sm font-semibold text-ink ring-1 ring-line transition hover:ring-accent/30',
          open && 'ring-accent/30',
          buttonClassName,
        )}
      >
        <span className="flex items-center gap-2.5 [&_svg]:size-4 [&_svg]:text-accent">
          {icon}
          {label}
        </span>
        <span className="grid size-7 place-items-center rounded-full bg-surface-raised text-ink-muted shadow-[var(--shadow-card)] transition group-hover:text-accent">
          <ChevronDown className={cn('size-4 transition-transform motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
        </span>
      </button>
      <div id={id} hidden={!open} className="pt-5">
        {open ? children : null}
      </div>
    </div>
  )
}

/**
 * Long archive lists: the first `visible` rows stay open, the rest sit behind a native
 * <details> "show all (+n)" (content stays in the DOM). `more` (e.g. "load more") is shown
 * at the end of the expanded list, or right after the list when nothing is collapsed.
 */
export function CollapsibleList<T>({
  items,
  render,
  visible = 3,
  more,
  className = 'space-y-3',
}: {
  items: T[]
  render: (item: T) => ReactNode
  visible?: number
  more?: ReactNode
  className?: string
}) {
  const { t } = useI18n()
  const rest = items.slice(visible)
  return (
    <>
      <ul className={className}>{items.slice(0, visible).map(render)}</ul>
      {rest.length ? (
        <details className="group/more">
          <summary className="mx-auto mt-4 flex h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-full bg-surface-sunken pl-4 pr-1.5 text-sm font-semibold text-ink ring-1 ring-line transition hover:ring-accent/40 group-open/more:mb-4 [&::-webkit-details-marker]:hidden">
            {t('dashboard.viewAllReadings')}
            <span className="rounded-full bg-surface-raised px-2 py-0.5 text-xs font-bold tabular-nums text-accent shadow-[var(--shadow-card)]">
              +{rest.length}
            </span>
            <span className="grid size-8 place-items-center rounded-full bg-surface-raised text-ink-muted shadow-[var(--shadow-card)] transition group-hover/more:text-accent">
              <ChevronDown className="size-4 transition-transform group-open/more:rotate-180 motion-reduce:transition-none" aria-hidden />
            </span>
          </summary>
          <ul className={className}>{rest.map(render)}</ul>
          {more ? <div className="pt-4">{more}</div> : null}
        </details>
      ) : more ? (
        <div className="pt-4">{more}</div>
      ) : null}
    </>
  )
}

/** Short ultraviolet → ember stroke under a section title. */
export function AccentRule() {
  return <div aria-hidden className="h-1 w-10 rounded-full bg-[linear-gradient(90deg,var(--color-uv-500),var(--color-ember-400))]" />
}

/** Overline used inside cards (small caps, tone coloured). */
export function Overline({ tone = 'accent', icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <h4 className={cn('mb-2 flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] [&_svg]:size-3.5', TONE_TEXT[tone], className)}>
      {icon}
      {children}
    </h4>
  )
}

/** Small labelled box (v1 opportunity / challenge / advice tiles). */
export function InfoBox({
  tone = 'muted',
  icon,
  title,
  children,
  className,
}: {
  tone?: Tone
  icon?: ReactNode
  title: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-2xl p-4 ring-1 sm:p-5', TONE_WELL[tone], className)}>
      <Overline tone={tone} icon={icon}>
        {title}
      </Overline>
      {children}
    </div>
  )
}

/** Quote-style highlight: serif text with an ultraviolet → ember left stroke. */
export function Callout({ icon, title, children, className }: { icon?: ReactNode; title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-surface-sunken py-4 pl-6 pr-5 ring-1 ring-line', className)}>
      <span aria-hidden className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-[linear-gradient(180deg,var(--color-uv-500),var(--color-ember-400))]" />
      {title ? <Overline icon={icon}>{title}</Overline> : null}
      {children}
    </div>
  )
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-link">
      {children}
    </Link>
  )
}
