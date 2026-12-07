'use client'

/**
 * Small client widgets shared by the comparison tools, in Lumen: animated score meter,
 * segmented tabs (all panels stay in the DOM), form fields, the step-flow shell with its
 * progress rail, the pair "versus" header and the premium teaser.
 */
import Link from 'next/link'
import { useEffect, useId, useState, useSyncExternalStore, type ReactNode } from 'react'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { GLYPH_CLASS, fieldClass, textGlyph } from '../lumen'
import { scoreTone, type Tint } from '../zodiac/tints'

/** v1 ScoreBar: label + percentage, the bar grows from 0 after mount (CSS transition). */
export function ScoreBar({
  label,
  score,
  icon: Icon,
  size = 'md',
  delay = 0,
}: {
  label: string
  score: number
  icon?: LucideIcon
  /** Kept for callers; Lumen uses one score palette. */
  chinese?: boolean
  size?: 'sm' | 'md'
  delay?: number
}) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [])
  const tone = scoreTone(score)
  return (
    <div className={size === 'md' ? 'space-y-2.5' : 'space-y-1.5'}>
      <div className={cn('flex items-center justify-between gap-3', size === 'sm' ? 'text-sm' : 'text-[0.95rem]')}>
        <span className="flex min-w-0 items-center gap-2.5 font-semibold text-ink">
          {Icon ? (
            <span className={cn('grid shrink-0 place-items-center rounded-lg bg-surface-sunken text-ink-muted ring-1 ring-line', size === 'md' ? 'size-8' : 'size-6')}>
              <Icon className={size === 'md' ? 'size-4' : 'size-3.5'} aria-hidden />
            </span>
          ) : null}
          {label}
        </span>
        <span className={cn('font-bold tabular-nums', size === 'md' ? 'font-serif text-2xl font-normal' : '', tone.text)}>{score}%</span>
      </div>
      <div
        className={cn('relative overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line', size === 'md' ? 'h-2.5' : 'h-2')}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
      >
        <div
          className={cn('absolute inset-y-0 left-0 rounded-full transition-[width] duration-1000 ease-out', tone.bar)}
          style={{ width: shown ? `${score}%` : '0%', transitionDelay: `${delay + 200}ms` }}
        />
      </div>
    </div>
  )
}

/** Segmented tabs; every panel stays rendered (hidden), so its content is in the DOM. */
export function Tabs<T extends string>({
  value,
  onChange,
  tabs,
  label,
  className,
}: {
  value: T
  onChange: (value: T) => void
  tabs: { value: T; label: ReactNode; icon?: LucideIcon; panel: ReactNode }[]
  label: string
  className?: string
}) {
  const base = useId()
  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        className="mx-auto mb-6 grid max-w-xl gap-1 rounded-full bg-surface-raised p-1.5 shadow-[var(--shadow-card)] ring-1 ring-line"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
          const i = tabs.findIndex((t) => t.value === value)
          const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
          onChange(next.value)
          document.getElementById(`${base}-tab-${next.value}`)?.focus()
        }}
      >
        {tabs.map((tab) => {
          const active = tab.value === value
          const Icon = tab.icon
          return (
            <button
              key={tab.value}
              id={`${base}-tab-${tab.value}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${base}-panel-${tab.value}`}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(tab.value)}
              className={cn(
                'flex min-h-11 items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold leading-tight transition sm:text-sm',
                active ? 'bg-ink text-surface shadow-[var(--shadow-card)]' : 'text-ink-muted hover:bg-surface-sunken hover:text-ink',
              )}
            >
              {Icon ? <Icon className={cn('size-4 shrink-0', !active && 'text-accent')} aria-hidden /> : null}
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.value}
          id={`${base}-panel-${tab.value}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${tab.value}`}
          hidden={tab.value !== value}
        >
          {tab.panel}
        </div>
      ))}
    </div>
  )
}

export const inputClass = cn(fieldClass, 'mt-2')

const noopSubscribe = () => () => {}

/** Today as YYYY-MM-DD in the visitor's time zone; undefined on the server (no clock during prerender). */
export function useTodayIso(): string | undefined {
  return useSyncExternalStore(noopSubscribe, todayIso, () => undefined)
}
function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** The current calendar year on the client; undefined on the server. */
export function useCurrentYear(): number | undefined {
  return useSyncExternalStore(noopSubscribe, () => new Date().getFullYear(), () => undefined)
}

/**
 * Editorial "form as a sentence" row (DESIGN-INSPIRATION §4): serif label on the left, the
 * input as a dotted underline on the right; stacked with a boxed input below 400 px.
 */
export function Field({ id, label, hint, children }: { id: string; label: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="min-[400px]:flex min-[400px]:items-end min-[400px]:gap-5">
        <label
          htmlFor={id}
          className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-serif text-xl leading-snug text-ink min-[400px]:w-[42%] min-[400px]:shrink-0 min-[400px]:pb-2.5 [&_span]:font-sans [&_svg]:size-4 [&_svg]:text-accent"
        >
          {label}
        </label>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {hint ? (
        <p id={`${id}-hint`} className="mt-2 text-xs leading-relaxed text-ink-muted min-[400px]:pl-[calc(42%+1.25rem)]">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/** Input of a sentence row: boxed on small phones, a dotted underline from 400 px. */
export const lineInputClass = cn(
  fieldClass,
  'mt-2 min-[400px]:mt-0 min-[400px]:h-12 min-[400px]:rounded-none min-[400px]:border-b-2 min-[400px]:border-dotted min-[400px]:border-ink/30 min-[400px]:bg-transparent min-[400px]:px-1 min-[400px]:font-serif min-[400px]:text-xl min-[400px]:text-accent min-[400px]:ring-0 min-[400px]:placeholder:font-sans min-[400px]:placeholder:text-base min-[400px]:hover:border-ink/50 min-[400px]:focus:border-solid min-[400px]:focus:border-accent min-[400px]:focus:bg-accent-soft/50 min-[400px]:focus:ring-0',
)

/**
 * Card shell of a step flow (quiz): icon tile, title, subtitle and a progress rail of
 * `steps` segments with `step` (0-based) reached. The rail is decorative (aria-hidden).
 */
export function FlowShell({
  icon: Icon,
  title,
  titleId,
  subtitle,
  steps,
  step,
  children,
  as: Tag = 'div',
  className,
}: {
  icon: LucideIcon
  title: ReactNode
  titleId?: string
  subtitle?: ReactNode
  steps: number
  step: number
  children: ReactNode
  as?: 'div' | 'section'
  className?: string
}) {
  return (
    <Tag aria-labelledby={Tag === 'section' ? titleId : undefined} className={cn('relative isolate overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-float)] ring-1 ring-line', className)}>
      <div className="relative isolate overflow-hidden border-b border-line px-6 pb-6 pt-7 sm:px-9 sm:pt-9">
        <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-60 blur-2xl" />
        <div aria-hidden className="lumen-dots pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/2 opacity-40" />
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)]">
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="hyphens-auto text-[1.6rem] font-[450] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[1.95rem]">
              {title}
            </h2>
            {subtitle ? <p className="mt-1 text-sm leading-relaxed text-ink-muted">{subtitle}</p> : null}
          </div>
        </div>
        <div aria-hidden className="mt-6 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps}, minmax(0, 1fr))` }}>
          {Array.from({ length: steps }, (_, i) => (
            <span key={i} className={cn('h-1.5 rounded-full transition-colors duration-300', i <= step ? 'bg-[linear-gradient(90deg,var(--color-uv-500),var(--color-uv-400))]' : 'bg-surface-sunken ring-1 ring-line')} />
          ))}
        </div>
      </div>
      <div className="px-6 py-7 sm:px-9 sm:py-9" aria-live="polite">
        {children}
      </div>
    </Tag>
  )
}

/** Numbered step label inside a flow ("1 Person 1"). */
export function StepLabel({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink font-serif text-lg text-surface">{n}</span>
      <h3 className="font-sans text-lg font-bold tracking-normal text-ink">{children}</h3>
    </div>
  )
}

/** A sign token for the pair header: element orb + glyph (or emoji), optional link. */
export function SignToken({
  symbol,
  tint,
  emoji = false,
  href,
  label,
  size = 'lg',
}: {
  symbol?: string
  tint?: Tint
  emoji?: boolean
  href?: string
  label?: string
  size?: 'md' | 'lg'
}) {
  const box = size === 'lg' ? 'size-20 sm:size-24' : 'size-14'
  const glyph = size === 'lg' ? 'text-4xl sm:text-5xl' : 'text-2xl'
  const inner = (
    <span aria-hidden className={cn(emoji || !symbol ? 'leading-none' : GLYPH_CLASS, glyph, !emoji && tint?.text)}>
      {symbol ? (emoji ? symbol : textGlyph(symbol)) : '?'}
    </span>
  )
  const cls = cn(
    'grid shrink-0 place-items-center rounded-full shadow-[var(--shadow-card)] ring-1 ring-line/60 no-underline transition',
    box,
    tint ? tint.orb : 'bg-surface-sunken text-ink-muted',
  )
  return href ? (
    <Link href={href} aria-label={label} className={cn(cls, 'hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] motion-reduce:transform-none')}>
      {inner}
    </Link>
  ) : (
    <span className={cls}>{inner}</span>
  )
}

/** Small ampersand/heart joint between two sign tokens. */
export function PairJoint({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span aria-hidden className="relative grid size-11 shrink-0 place-items-center rounded-full bg-surface-raised text-highlight shadow-[var(--shadow-card)] ring-1 ring-line">
      <Icon className="size-5" />
    </span>
  )
}

/** Crown/lock teaser linking to premium or prices (v1 premium teaser cards). */
export function PremiumTeaser({
  icon: Icon,
  title,
  description,
  features,
  cta,
  href,
  className,
}: {
  icon: LucideIcon
  title?: string
  description?: string
  features?: string[]
  cta: string
  href: string
  className?: string
}) {
  return (
    <div className={cn('relative isolate overflow-hidden rounded-3xl bg-ink-950 dark:ring-1 dark:ring-white/10 p-6 text-white shadow-[var(--shadow-float)] sm:p-8', className)}>
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.5),transparent)] blur-2xl" />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-uv-200 ring-1 ring-white/15">
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            {title ? <h3 className="font-serif text-xl tracking-[-0.02em] text-white sm:text-2xl">{title}</h3> : null}
            {description ? <p className="mt-2 text-sm leading-relaxed text-white/75">{description}</p> : null}
            {features?.length ? (
              <ul className="mt-3 space-y-1.5 text-sm text-white/80">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span aria-hidden className="text-uv-200">
                      ✦
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
        <Link href={href} className={buttonClass('primary', 'md', 'shrink-0 dark:bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] dark:text-white')}>
          {cta}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  )
}
