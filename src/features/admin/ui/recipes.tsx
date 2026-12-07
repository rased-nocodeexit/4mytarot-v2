/**
 * Small Lumen recipes shared by server and client admin components: icon tile, trend chip
 * and the table class set (docs/DESIGN.md → "Table").
 */
import type { ReactNode } from 'react'
import { cn } from '@/ui/cn'
import { TONE_SOFT, TONE_TEXT, type Tone } from './tones'

const TILE: Record<Tone, string> = {
  neutral: 'bg-surface-sunken text-ink-muted ring-1 ring-inset ring-line',
  success: TONE_SOFT.success,
  warning: TONE_SOFT.warning,
  danger: TONE_SOFT.danger,
  info: 'bg-accent-soft text-accent',
  accent: 'bg-accent-soft text-accent',
}

/** Icon tile (rounded square with a tinted background). */
export function IconTile({ tone = 'accent', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span aria-hidden className={cn('grid size-8 shrink-0 place-items-center rounded-lg ring-0 [&_svg]:size-4', TILE[tone], className)}>
      {children}
    </span>
  )
}

/** Trend chip (+3.2 %) for KPI hints. */
export function TrendChip({ value, children }: { value: number; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 font-medium tabular-nums', value >= 0 ? TONE_TEXT.success : TONE_TEXT.danger)}>{children}</span>
  )
}

/**
 * Table recipe for server-rendered tables (DataTable uses the same classes): compact rows,
 * a sticky header inside the scroller (on desktop a long table scrolls within the viewport,
 * so the header and the pager stay in sight), faint zebra rows and a hover tint. Phones
 * scroll sideways inside the panel.
 */
export const TABLE = {
  wrap: 'relative overflow-auto overscroll-x-contain lg:max-h-[calc(100dvh-11rem)]',
  table: 'w-full border-collapse text-left text-[0.8125rem] leading-5',
  headRow: '',
  th: 'sticky top-0 z-10 h-9 shadow-[inset_0_-1px_0_var(--line)] bg-[color-mix(in_oklab,var(--surface-sunken)_55%,var(--surface-raised))] px-4 py-0 text-[0.6875rem] font-medium tracking-[0.04em] whitespace-nowrap text-ink-muted uppercase first:pl-4 sm:first:pl-5 sm:last:pr-5',
  row: 'group/row border-b border-line transition-colors last:border-0 even:bg-ink/[0.018] hover:bg-accent/[0.06]',
  td: 'px-4 py-2.5 align-middle text-ink first:pl-4 sm:first:pl-5 sm:last:pr-5',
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
