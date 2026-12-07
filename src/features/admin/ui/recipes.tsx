/**
 * Small Lumen recipes shared by server and client admin components: icon tile, trend chip
 * and the table class set (docs/DESIGN.md → "Table").
 */
import type { ReactNode } from 'react'
import { cn } from '@/ui/cn'
import { TONE_SOFT, TONE_TEXT, type Tone } from './tones'

const TILE: Record<Tone, string> = {
  neutral: 'bg-surface-sunken text-ink-muted',
  success: TONE_SOFT.success,
  warning: TONE_SOFT.warning,
  danger: TONE_SOFT.danger,
  info: 'bg-accent-soft text-accent',
  accent: 'bg-accent-soft text-accent',
}

/** Icon tile (rounded square with a tinted background). */
export function IconTile({ tone = 'accent', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-md ring-0 [&_svg]:size-4', TILE[tone], className)}>
      {children}
    </span>
  )
}

/** Trend chip (+3.2 %) for KPI hints. */
export function TrendChip({ value, children }: { value: number; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 font-semibold', value >= 0 ? TONE_TEXT.success : TONE_TEXT.danger)}>{children}</span>
  )
}

/** Lumen table recipe, for server-rendered tables (DataTable uses the same classes). */
export const TABLE = {
  wrap: 'relative overflow-x-auto',
  table: 'w-full border-collapse text-left text-[0.8125rem]',
  headRow: 'border-b border-line bg-surface-sunken/50',
  th: 'px-4 py-2.5 text-[0.75rem] font-medium whitespace-nowrap text-ink-muted',
  row: 'border-b border-line last:border-0 transition-colors hover:bg-surface-sunken/60',
  td: 'px-4 py-3 align-middle text-ink',
}


/**
 * KPI strip (Stripe-style): StatCards joined into one hairline-divided panel. Children are
 * <StatCard>s; their own card chrome is flattened here.
 */
export function StatGrid({ className, children }: { className?: string; children: ReactNode }) {
  // Hairlines: every cell draws its top + left border; the inner grid is pulled up/left by
  // 1 px and the outer frame clips, so only the lines between cells remain (incomplete last
  // rows stay clean).
  return (
    <div className="overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
      <div
        className={cn(
          '-mt-px -ml-px grid',
          '[&>*]:rounded-none [&>*]:border-t [&>*]:border-l [&>*]:border-line [&>*]:shadow-none [&>*]:ring-0 [&>*]:hover:ring-0',
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}
