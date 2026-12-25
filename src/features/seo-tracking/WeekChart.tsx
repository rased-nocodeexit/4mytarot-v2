'use client'

import { ChartColumn } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import type { SeoSnapshot } from '@/db/schemas/seo'
import { PanelTitle } from '@/features/admin/site/blocks'
import { Segmented } from '@/features/admin/ui/controls'
import { Panel, PanelBody, PanelHeader } from '@/features/admin/ui/server'
import { cn } from '@/ui/cn'
import { useSeoFormat } from './useSeoFormat'

type Measure = 'impressions' | 'clicks'

const STEP_KEYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

/**
 * One column per week. The line above the columns always says what the marked week means, so
 * the chart works by hover, tap and arrow keys; "Alle Zahlen" at the end of the page is its table.
 */
export function WeekChart({ snapshots }: { snapshots: SeoSnapshot[] }) {
  const f = useSeoFormat()
  const [measure, setMeasure] = useState<Measure>('impressions')
  const last = snapshots.length - 1
  const [picked, setPicked] = useState<number | null>(null)
  const active = Math.min(picked ?? last, last)
  const week = snapshots[active]
  const max = Math.max(1, ...snapshots.map((s) => s.week[measure]))
  const describe = (s: SeoSnapshot) =>
    s.week.impressions
      ? f.tr('weekReadout', { impressions: f.num(s.week.impressions), clicks: f.num(s.week.clicks), place: f.place(s.week.position) })
      : f.tr('weekReadoutNone')

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = STEP_KEYS[e.key]
    if (!step) return
    e.preventDefault()
    const next = Math.min(last, Math.max(0, active + step))
    setPicked(next)
    e.currentTarget.querySelectorAll('button')[next]?.focus()
  }

  return (
    <Panel className="flex flex-col">
      <PanelHeader
        title={<PanelTitle icon={<ChartColumn />}>{f.tr('chartTitle')}</PanelTitle>}
        actions={
          <Segmented<Measure>
            label={f.tr('chartMeasure')}
            value={measure}
            onChange={setMeasure}
            options={[
              { value: 'impressions', label: f.tr('chartImpressions') },
              { value: 'clicks', label: f.tr('chartClicks') },
            ]}
          />
        }
      />
      <PanelBody className="flex flex-1 flex-col">
        <p className="min-h-10 text-[0.8125rem] leading-5 text-ink-muted sm:min-h-5">
          <span className="font-semibold text-ink">{f.range(week.weekStart, week.weekEnd)}:</span> {describe(week)}
        </p>
        <div role="group" aria-label={f.tr('chartTitle')} className="mt-4 flex h-44 border-b border-[var(--line-strong)] lg:h-auto lg:min-h-44 lg:flex-1" onKeyDown={onKeyDown} onPointerLeave={(e) => e.pointerType === 'mouse' && setPicked(null)}>
          {snapshots.map((s, i) => {
            const value = s.week[measure]
            const marked = i === active
            return (
              <button
                key={s._id}
                type="button"
                tabIndex={marked ? 0 : -1}
                aria-pressed={marked}
                aria-label={`${f.range(s.weekStart, s.weekEnd)}: ${describe(s)}`}
                onPointerEnter={() => setPicked(i)}
                onFocus={() => setPicked(i)}
                onClick={() => setPicked(i)}
                className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-end rounded-t-md outline-offset-[-2px] focus-visible:outline-2"
              >
                <span aria-hidden className={cn('pb-1 text-xs font-medium tabular-nums', marked ? 'text-ink' : 'text-transparent')}>
                  {f.num(value)}
                </span>
                {/* 80 %: the number above the highest column keeps its room. */}
                <span
                  aria-hidden
                  className={cn('w-3/5 max-w-6 rounded-t bg-accent transition-opacity duration-150', marked ? 'opacity-100' : 'opacity-45')}
                  style={{ height: value ? `max(${(value / max) * 80}%, 3px)` : 0 }}
                />
              </button>
            )
          })}
        </div>
        <div aria-hidden className="mt-2 flex justify-between text-xs text-ink-muted">
          <span>{f.dayMonth(snapshots[0].weekStart)}</span>
          {snapshots.length > 2 ? <span>{f.dayMonth(snapshots[Math.floor(last / 2)].weekStart)}</span> : null}
          <span>{f.dayMonth(snapshots[last].weekEnd)}</span>
        </div>
      </PanelBody>
    </Panel>
  )
}
