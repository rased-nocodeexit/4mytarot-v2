'use client'

/**
 * Daily-card journal for signed-in members: logs the drawn card once per Zurich day and
 * shows the streak next to the result. Anonymous visitors get nothing (no request, no markup).
 */
import { Flame, Trophy } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAccount } from '@/features/session/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { JOURNAL_COPY } from './copy'
import type { DailyDrawResult } from './types'

export function useDailyJournal() {
  const { status } = useAccount()
  const signedIn = useRef(false)
  useEffect(() => {
    signedIn.current = status === 'authenticated'
  }, [status])
  const [result, setResult] = useState<DailyDrawResult | null>(null)
  const record = useCallback((cardId: number, reversed: boolean) => {
    if (!signedIn.current) return
    fetch('/api/journal/daily-card', {
      method: 'POST',
      cache: 'no-store',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardId, reversed }),
    })
      .then(async (r) => (r.ok ? setResult((await r.json()) as DailyDrawResult) : undefined))
      // The journal is an extra: a failed request never disturbs the daily card itself.
      .catch(() => {})
  }, [])
  return { record, result }
}

export function DailyStreakBadge({ locale, result, className }: { locale: Locale; result: DailyDrawResult | null; className?: string }) {
  if (!result) return null
  const c = JOURNAL_COPY[locale].streak
  const { current, best } = result.streak
  return (
    <div className={cn('flex flex-col items-center gap-2 md:items-start', className)}>
      <p className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
        <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-ember-200/45 px-3.5 text-sm font-bold text-[hsl(11_75%_38%)] ring-1 ring-ember-400/25 dark:bg-ember-500/15 dark:text-ember-300 dark:ring-ember-400/20">
          <Flame className="size-4" aria-hidden />
          {c.badge(current)}
        </span>
        <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface-sunken px-3.5 text-sm font-semibold text-ink-muted ring-1 ring-line">
          <Trophy className="size-4" aria-hidden />
          {c.bestShort(best)}
        </span>
      </p>
      {!result.recorded ? <p className="text-xs text-ink-muted">{c.keptFirst}</p> : null}
    </div>
  )
}
