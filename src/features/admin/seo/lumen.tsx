'use client'

/** Lumen pieces of the SEO managers (lexicon + card articles). */
import { Square } from 'lucide-react'
import { Button, Spinner } from '../ui/controls'
import { ProgressBar } from './fields'

/** Live card of a running bulk job: label, count, progress, current item and a stop button. */
export function BulkRunCard({
  label,
  done,
  total,
  current,
  stopLabel,
  onStop,
}: {
  label: string
  done: number
  total: number
  current?: string
  stopLabel: string
  onStop: () => void
}) {
  const pct = total > 0 ? (done / total) * 100 : 0
  return (
    <div className="relative isolate flex flex-col gap-2.5 overflow-hidden rounded-2xl bg-accent-soft/60 p-3.5 ring-1 ring-accent/25">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[0.8125rem]">
        <span className="flex min-w-0 items-center gap-2 font-semibold text-ink" aria-live="polite">
          <Spinner className="text-accent" />
          {label}
        </span>
        <Button size="xs" variant="secondary" onClick={onStop}>
          <Square aria-hidden />
          {stopLabel}
        </Button>
      </div>
      <ProgressBar value={pct} label={label} className="h-2" />
      <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
        <span className="min-w-0 truncate">{current}</span>
        <span className="shrink-0 font-bold text-ink tabular-nums">
          {done} / {total} · {Math.round(pct)}%
        </span>
      </div>
    </div>
  )
}
