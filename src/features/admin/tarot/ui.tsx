/** Small server-safe display pieces shared by the tarot admin pages (Lumen). */
import { cn } from '@/ui/cn'
import type { Tone } from '../ui/server'
import { TONE_TEXT } from '../ui/tones'
import type { CompletenessStatus } from './coverage'

export const STATUS_TONE: Record<CompletenessStatus, Tone> = {
  complete: 'success',
  partial: 'warning',
  incomplete: 'danger',
}

const BAR_TONE: Record<CompletenessStatus | 'accent', string> = {
  complete: 'bg-[hsl(152_55%_40%)] dark:bg-[hsl(152_55%_58%)]',
  partial: 'bg-sun-500 dark:bg-sun-400',
  incomplete: 'bg-[hsl(4_75%_55%)] dark:bg-[hsl(4_90%_68%)]',
  accent:
    'bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-600))] dark:bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-300))]',
}

/** Accessible progress bar (role="progressbar"), 0…100. Sunken track, rounded fill. */
export function ProgressBar({
  value,
  label,
  tone = 'accent',
  className,
}: {
  value: number
  label: string
  tone?: CompletenessStatus | 'accent'
  className?: string
}) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line ring-inset', className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none', BAR_TONE[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

/**
 * Heatmap cell of the coverage matrix: one ultraviolet sequential ramp (light → dark =
 * more coverage). The cell always prints its percentage, so colour is never the only cue.
 */
export function cellToneClass(percentage: number): string {
  if (percentage >= 100)
    return 'bg-uv-600 text-white ring-uv-700/40 dark:bg-uv-300 dark:text-ink-950 dark:ring-uv-200/40'
  if (percentage >= 50) return 'bg-uv-200 text-uv-900 ring-uv-300/60 dark:bg-uv-700 dark:text-white dark:ring-uv-500/40'
  if (percentage > 0) return 'bg-uv-50 text-uv-800 ring-uv-200 dark:bg-uv-900/70 dark:text-uv-200 dark:ring-uv-700/50'
  return 'bg-surface-sunken text-ink-muted ring-line'
}

/** Text colour of a status (icons / counts). */
export const STATUS_TEXT: Record<CompletenessStatus, string> = {
  complete: TONE_TEXT.success,
  partial: TONE_TEXT.warning,
  incomplete: TONE_TEXT.danger,
}
