'use client'

import { ArrowDownRight, ArrowUpRight, Equal, Hourglass } from 'lucide-react'
import type { ReactNode } from 'react'
import type { SeoSnapshot } from '@/db/schemas/seo'
import { IconTile, StatGrid } from '@/features/admin/ui/recipes'
import { Panel } from '@/features/admin/ui/server'
import { TONE_TEXT, type Tone } from '@/features/admin/ui/tones'
import { cn } from '@/ui/cn'
import { countTrend, dominantWeek, fourWeeksBefore, placeTrend, type Trend } from './insights'
import { useSeoFormat } from './useSeoFormat'

const TREND: Record<Trend, { tone: Tone; icon: ReactNode }> = {
  up: { tone: 'success', icon: <ArrowUpRight /> },
  down: { tone: 'danger', icon: <ArrowDownRight /> },
  same: { tone: 'neutral', icon: <Equal /> },
  none: { tone: 'neutral', icon: <Hourglass /> },
}

const indexedCount = (s: SeoSnapshot) => s.index.filter((r) => r.indexed).length

/** The answer first ("is it getting better?"), then the four steps from Google to a visitor. */
export function Overview({ snapshots, latest, latestFull }: { snapshots: SeoSnapshot[]; latest: SeoSnapshot; latestFull: SeoSnapshot | null }) {
  const f = useSeoFormat()
  const before = fourWeeksBefore(snapshots, latest)
  const start = snapshots.find((s) => !s.backfilled) ?? null
  const showStart = start && start._id !== latest._id ? start : null
  const { impressions, clicks, position } = latest.last28

  const trend = countTrend(impressions, before?.last28.impressions ?? null)
  const spike = before ? dominantWeek(snapshots, before) : null
  // Only a week with an index check can be compared with another one.
  const indexedBefore = latestFull ? fourWeeksBefore(snapshots, latestFull) : null
  const indexedPast = indexedBefore?.index.length ? indexedCount(indexedBefore) : null

  return (
    <div className="space-y-4">
      <Panel className="flex items-start gap-4 p-4 sm:p-5">
        <IconTile tone={TREND[trend].tone} className="size-10 rounded-xl [&_svg]:size-5">
          {TREND[trend].icon}
        </IconTile>
        <div className="min-w-0">
          <h2 className="text-lg leading-7 font-semibold tracking-[-0.015em] text-ink">{f.tr(`verdict.${trend}`)}</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-ink-muted">
            {f.tr('summaryNow', { impressions: f.num(impressions), clicks: f.num(clicks) })}{' '}
            {before ? f.tr('summaryBefore', { impressions: f.num(before.last28.impressions), clicks: f.num(before.last28.clicks) }) : null}{' '}
            {spike ? f.tr('summarySpike', { count: f.num(spike.week.impressions), week: f.range(spike.weekStart, spike.weekEnd) }) : null}
            {trend === 'same' ? ` ${f.tr('summarySame')}` : null}
          </p>
        </div>
      </Panel>

      <h2 className="sr-only">{f.tr('stepsTitle')}</h2>
      <StatGrid className="sm:grid-cols-2 xl:grid-cols-4">
        <Step
          number={1}
          title={f.tr('step1Title')}
          value={latestFull ? f.tr('ofTotal', { count: f.num(indexedCount(latestFull)), total: f.num(latestFull.index.length) }) : '–'}
          meter={latestFull?.index.length ? indexedCount(latestFull) / latestFull.index.length : undefined}
          text={f.tr('step1Text')}
          before={indexedPast === null ? null : { trend: countTrend(latestFull ? indexedCount(latestFull) : 0, indexedPast), value: f.num(indexedPast) }}
          start={showStart ? f.num(indexedCount(showStart)) : null}
        />
        <Step
          number={2}
          title={f.tr('step2Title')}
          value={f.tr('times', { count: f.num(impressions) })}
          text={f.tr('step2Text')}
          before={before ? { trend, value: f.num(before.last28.impressions) } : null}
          start={showStart ? f.num(showStart.last28.impressions) : null}
        />
        <Step
          number={3}
          title={f.tr('step3Title')}
          value={position ? f.placeWithPage(position) : '–'}
          text={f.tr('step3Text')}
          before={before ? { trend: placeTrend(position, before.last28.position), value: f.place(before.last28.position) } : null}
          start={showStart ? f.place(showStart.last28.position) : null}
        />
        <Step
          number={4}
          title={f.tr('step4Title')}
          value={f.num(clicks)}
          text={f.tr('step4Text')}
          before={before ? { trend: countTrend(clicks, before.last28.clicks), value: f.num(before.last28.clicks) } : null}
          start={showStart ? f.num(showStart.last28.clicks) : null}
        />
      </StatGrid>
    </div>
  )
}

function Step({
  number,
  title,
  value,
  text,
  meter,
  before,
  start,
}: {
  number: number
  title: string
  value: string
  text: string
  /** Share 0..1, drawn as a bar under the number. */
  meter?: number
  before: { trend: Trend; value: string } | null
  start: string | null
}) {
  const f = useSeoFormat()
  return (
    <div className="flex flex-col p-4 sm:p-5">
      <h3 className="flex items-center gap-2 text-[0.8125rem] leading-5 font-medium text-ink">
        <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
          {number}
        </span>
        {title}
      </h3>
      <p className="mt-3 text-[1.625rem] leading-8 font-semibold tracking-[-0.03em] text-ink">{value}</p>
      {meter !== undefined ? (
        <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-accent/15">
          <div className="h-full rounded-full bg-accent" style={{ width: `${meter * 100}%` }} />
        </div>
      ) : null}
      <p className="mt-2 text-[0.8125rem] leading-5 text-ink-muted">{text}</p>
      {before || start ? (
        <div className="mt-auto space-y-0.5 pt-3 text-xs leading-5 text-ink-muted">
          {before ? (
            <p className="flex flex-wrap items-center gap-x-2">
              <span className={cn('inline-flex items-center gap-1 font-medium [&_svg]:size-3.5', TONE_TEXT[TREND[before.trend].tone])}>
                <span aria-hidden>{TREND[before.trend].icon}</span>
                {f.tr(`trend.${before.trend}`)}
              </span>
              {f.tr('before', { value: before.value })}
            </p>
          ) : null}
          {start ? <p>{f.tr('atStart', { value: start })}</p> : null}
        </div>
      ) : null}
    </div>
  )
}
