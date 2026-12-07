'use client'

/**
 * Lumen building blocks for the commerce screens (users, coupons, partners): avatars,
 * filter tabs with counts, workspace tabs, sectioned detail wells and code chips.
 * Colours only through semantic tokens / ../ui/tones.
 */
import { useId, useRef, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/ui/cn'

export function initialsOf(text: string) {
  const parts = text.replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean)
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : (parts[0] ?? text).slice(0, 2)
  return letters.toUpperCase() || '–'
}

/** Gradient initials avatar (decorative; the name/e-mail is always shown next to it). */
export function Avatar({ label, size = 'md', className }: { label: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-ink/[0.07] font-medium tracking-wide text-ink',
        size === 'sm' && 'size-7 text-[0.6rem]',
        size === 'md' && 'size-9 text-[0.7rem]',
        size === 'lg' && 'size-14 text-base',
        className,
      )}
    >
      {initialsOf(label)}
    </span>
  )
}

/** Count pill next to a label. */
export function Count({ children, active }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      className={cn(
        'inline-grid min-w-5 place-items-center rounded-md px-1.5 text-[0.68rem] leading-[1.15rem] font-bold tabular-nums',
        active ? 'bg-accent-soft text-accent' : 'bg-ink/[0.07] text-ink-muted',
      )}
    >
      {children}
    </span>
  )
}

/**
 * View filter as a segmented radio group with counts (replaces filter selects). Scrolls
 * horizontally inside its own wrapper on narrow screens.
 */
export function FilterTabs<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: ReactNode; count?: number }[]
  label: string
  className?: string
}) {
  return (
    <div className={cn('relative -mx-1 max-w-full overflow-x-auto px-1 py-0.5 [scrollbar-width:none]', className)}>
      <div role="radiogroup" aria-label={label} className="inline-flex gap-0.5 rounded-md bg-surface-sunken p-1">
        {options.map((o) => {
          const active = o.value === value
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={cn(
                'inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded px-3 text-[0.8125rem] font-medium whitespace-nowrap transition duration-150 focus-visible:outline-2 sm:h-7',
                active ? 'bg-surface-raised text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)]' : 'text-ink-muted hover:text-ink',
              )}
            >
              {o.label}
              {o.count !== undefined ? <Count active={active}>{o.count}</Count> : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Workspace tabs (ARIA tabs pattern, arrow keys move between tabs). */
export function WorkspaceTabs<T extends string>({
  value,
  onChange,
  tabs,
  label,
  children,
}: {
  value: T
  onChange: (value: T) => void
  tabs: { value: T; label: ReactNode; icon?: ReactNode; count?: number }[]
  label: string
  children: ReactNode
}) {
  const base = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + dir + tabs.length) % tabs.length
    onChange(tabs[next].value)
    refs.current[next]?.focus()
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="relative overflow-x-auto border-b border-line [scrollbar-width:none]">
        <div role="tablist" aria-label={label} className="flex min-w-max gap-1">
          {tabs.map((tab, i) => {
            const active = tab.value === value
            return (
              <button
                key={tab.value}
                ref={(el) => {
                  refs.current[i] = el
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${tab.value}`}
                aria-selected={active}
                aria-controls={`${base}-panel`}
                tabIndex={active ? 0 : -1}
                onClick={() => onChange(tab.value)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  'relative inline-flex h-12 cursor-pointer items-center gap-2 rounded-t-xl px-3.5 text-[0.875rem] font-semibold whitespace-nowrap transition focus-visible:outline-2 focus-visible:-outline-offset-2 sm:h-11',
                  active ? 'text-ink' : 'text-ink-muted hover:text-ink',
                  '[&_svg]:size-4',
                )}
              >
                {tab.icon ? <span className={cn(active ? 'text-accent' : 'text-ink-muted')}>{tab.icon}</span> : null}
                {tab.label}
                {tab.count !== undefined ? <Count active={active}>{tab.count}</Count> : null}
                <span
                  aria-hidden
                  className={cn('absolute inset-x-2 -bottom-px h-0.5 rounded-full transition', active ? 'bg-accent' : 'bg-transparent')}
                />
              </button>
            )
          })}
        </div>
      </div>
      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${value}`}>
        {children}
      </div>
    </div>
  )
}

/** Titled block inside a detail dialog. */
export function DetailSection({
  id,
  title,
  count,
  action,
  children,
  className,
}: {
  id: string
  title: ReactNode
  count?: number
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section aria-labelledby={id} className={cn('flex flex-col gap-2.5', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={id} className="inline-flex items-center gap-2 font-sans text-[0.8125rem] font-bold tracking-[-0.005em] text-ink">
          {title}
          {count !== undefined ? <Count>{count}</Count> : null}
        </h3>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Sunken well grouping related facts or form fields. */
export function Well({ title, className, children, ...props }: ComponentProps<'div'> & { title?: ReactNode }) {
  return (
    <div className={cn('rounded-2xl bg-surface-sunken/55 p-4 ring-1 ring-line', className)} {...props}>
      {title ? (
        <p aria-hidden className="mb-3 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">
          {title}
        </p>
      ) : null}
      {children}
    </div>
  )
}

/** Divided list inside a raised hairline card (subscriptions, payments, ledgers). */
export const LIST = {
  ul: 'divide-y divide-line overflow-hidden rounded-2xl bg-surface-raised ring-1 ring-line',
  li: 'flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-[0.8125rem]',
  empty: 'rounded-2xl border border-dashed border-line bg-surface-sunken/40 px-4 py-5 text-center text-[0.8125rem] text-ink-muted',
}

/** Coupon / partner code as a ticket chip. */
export function CodeChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code
      className={cn(
        'inline-flex items-center rounded-lg border border-dashed border-accent/45 bg-accent-soft px-2 py-1 font-mono text-xs font-bold tracking-[0.08em] whitespace-nowrap text-accent',
        className,
      )}
    >
      {children}
    </code>
  )
}

/** Identity row at the top of a confirm dialog: avatar + primary + secondary line. */
export function EntityRow({ title, subtitle, avatar = true }: { title: ReactNode; subtitle?: ReactNode; avatar?: string | boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface-sunken/55 px-3.5 py-3 ring-1 ring-line">
      {avatar ? <Avatar label={avatar === true ? String(title) : avatar} /> : null}
      <div className="min-w-0">
        <p className="text-sm font-semibold break-all text-ink">{title}</p>
        {subtitle ? <p className="mt-0.5 text-xs break-all text-ink-muted">{subtitle}</p> : null}
      </div>
    </div>
  )
}

/** Usage meter (redemptions of a limited coupon). */
export function Meter({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <span aria-hidden className="mt-1 block h-1.5 w-20 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line ring-inset">
      <span
        className={cn(
          'block h-full rounded-full',
          pct >= 100 ? 'bg-ink-muted/60' : 'bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-600))] dark:bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-300))]',
        )}
        style={{ width: `${pct}%` }}
      />
    </span>
  )
}
