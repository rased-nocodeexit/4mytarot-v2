/**
 * Small Lumen building blocks for the admin e-mail and site pages (server-safe, no hooks):
 * serif section titles, panel titles with an icon tile, inline code chips and an info
 * callout. Shared primitives live in ../ui; these only compose them.
 */
import type { ReactNode } from 'react'
import { cn } from '@/ui/cn'
import { IconTile } from '../ui/recipes'
import type { Tone } from '../ui/tones'

/** Section heading inside a page (h2, serif) with an optional description and actions. */
export function SectionTitle({
  id,
  title,
  description,
  actions,
  className,
}: {
  id?: string
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3', className)}>
      <div className="min-w-0">
        <h2 id={id} className="text-[1.4rem] leading-tight text-ink sm:text-[1.55rem]">
          {title}
        </h2>
        {description ? <p className="mt-1 text-[0.84rem] text-ink-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

/** Panel title with a small icon tile in front (for PanelHeader `title`). */
export function PanelTitle({ icon, tone = 'accent', children }: { icon: ReactNode; tone?: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <IconTile tone={tone} className="size-7 rounded-lg [&_svg]:size-3.5">
        {icon}
      </IconTile>
      {children}
    </span>
  )
}

/** Inline monospace chip (tag ids, placements, cron expressions). */
export const codeChip =
  'inline-flex items-center rounded-md bg-surface-sunken px-1.5 py-0.5 font-mono text-[0.72rem] whitespace-nowrap text-ink ring-1 ring-line ring-inset'

/** Explanatory note with an icon (info = ultraviolet soft surface). */
export function InfoCallout({ icon, children, className }: { icon: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex gap-3 rounded-2xl bg-accent-soft/70 p-4 text-[0.84rem] leading-relaxed text-ink ring-1 ring-accent/15 ring-inset', className)}>
      <span aria-hidden className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-surface-raised text-accent ring-1 ring-accent/15 [&_svg]:size-3.5">
        {icon}
      </span>
      <div className="min-w-0 pt-0.5">{children}</div>
    </div>
  )
}
