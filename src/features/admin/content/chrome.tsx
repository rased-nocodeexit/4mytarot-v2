/**
 * Layout pieces shared by the content editors (blog, pages): the two-column editor shell
 * (canvas + sticky settings rail) and sectioned rail cards. Lumen, semantic tokens only.
 */
import type { ReactNode } from 'react'
import { cn } from '@/ui/cn'
import { TONE_TEXT } from '../ui/tones'

/** Main canvas + settings rail (sticky below the 64 px admin header on desktop). */
export function EditorShell({ main, rail, className }: { main: ReactNode; rail: ReactNode; className?: string }) {
  return (
    <div className={cn('grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]', className)}>
      <div className="flex min-w-0 flex-col gap-6">{main}</div>
      <aside className="relative flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:-m-2 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:p-2 lg:[scrollbar-width:thin]">
        {rail}
      </aside>
    </div>
  )
}

/** One card of the settings rail: icon tile + title, then the body. */
export function RailSection({
  icon,
  title,
  description,
  aside,
  children,
  className,
}: {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  aside?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-5', className)}>
      <div className="mb-4 flex items-start gap-3">
        {icon ? (
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent [&_svg]:size-4">
            {icon}
          </span>
        ) : null}
        <h2 className="min-w-0 flex-1 pt-1.5 font-sans text-[0.9rem] leading-5 font-bold tracking-[-0.01em] text-ink">{title}</h2>
        {aside}
      </div>
      {description ? <p className="-mt-2 mb-4 text-xs leading-relaxed text-ink-muted">{description}</p> : null}
      {children}
    </section>
  )
}

/** Small character meter for SEO fields: count + a thin bar that turns amber past the limit. */
export function LengthMeter({ value, max }: { value: string; max: number }) {
  const over = value.length > max
  const pct = Math.min(100, (value.length / max) * 100)
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="h-1 w-16 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line ring-inset">
        <span
          className={cn('block h-full rounded-full', over ? 'bg-sun-500' : 'bg-accent')}
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className={cn('tabular-nums', over && cn('font-semibold', TONE_TEXT.warning))}>
        {value.length}/{max}
      </span>
    </span>
  )
}
