'use client'

/** v1 components/visualizations/WeeklyEnergyCurve (recharts AreaChart) as inline SVG, Lumen styling. */
import { useId, useMemo, useState } from 'react'
import { Battery, TrendingDown, TrendingUp, Zap } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { IconTile } from '../../ui'
import { areaPath, chartPoints, smoothPath } from '../logic'
import type { DailyScore } from '../rows'

const W = 320
const H = 192
const PAD = { top: 12, right: 12, bottom: 24, left: 30 }

export function WeeklyEnergyCurve({ dailyScores, actionDays = [], restDays = [] }: { dailyScores: DailyScore[]; actionDays?: string[]; restDays?: string[] }) {
  const { t } = useI18n()
  const gradientId = `wec${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [active, setActive] = useState<number | null>(null)

  const data = useMemo(() => {
    const labels = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => t(`weekdays.${d}`))
    const byDay = new Map(dailyScores.map((d) => [d.day, d]))
    return labels.map((day, i) => {
      const existing = byDay.get(day) ?? dailyScores[i]
      return {
        day,
        score: existing?.score ?? 50,
        label: existing?.label ?? '',
        isActionDay: actionDays.some((a) => a.toLowerCase().includes(day.toLowerCase())),
        isRestDay: restDays.some((r) => r.toLowerCase().includes(day.toLowerCase())),
      }
    })
  }, [dailyScores, actionDays, restDays, t])

  const scores = data.map((d) => d.score)
  const max = Math.max(...scores)
  const min = Math.min(...scores)
  const avg = Math.round(scores.reduce((a, s) => a + s, 0) / scores.length)
  const points = chartPoints(scores, W, H, PAD)
  const baseline = H - PAD.bottom
  const summary = data.map((d) => `${d.day} ${d.score}%`).join(', ')
  const current = active !== null ? data[active] : null

  const stats = [
    {
      icon: TrendingUp,
      label: t('weeklyEnergy.highest'),
      value: max,
      tone: 'success' as const,
    },
    {
      icon: Zap,
      label: t('weeklyEnergy.average'),
      value: avg,
      tone: 'accent' as const,
    },
    {
      icon: TrendingDown,
      label: t('weeklyEnergy.lowest'),
      value: min,
      tone: 'ember' as const,
    },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {stats.map(({ icon: Icon, label, value, tone }) => (
          <div key={label} className="flex flex-col items-center gap-1.5 rounded-2xl bg-surface-sunken px-2 py-3 text-center ring-1 ring-line">
            <IconTile tone={tone} size="sm">
              <Icon />
            </IconTile>
            <p className="text-xs font-semibold text-ink-muted">{label}</p>
            <p className="font-serif text-2xl leading-none tabular-nums text-ink">{value}%</p>
          </div>
        ))}
      </div>

      <div className="relative rounded-2xl bg-surface-sunken p-3 ring-1 ring-line sm:p-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-48 w-full overflow-visible" role="img" aria-label={`${t('weeklyEnergy.showEnergyCurve')}: ${summary}`}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.32} />
              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          {[0, 50, 100].map((v) => {
            const y = PAD.top + (H - PAD.top - PAD.bottom) * (1 - v / 100)
            return (
              <g key={v}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke="var(--color-line)" />
                <text x={PAD.left - 6} y={y} textAnchor="end" dominantBaseline="middle" className="fill-ink-muted text-[10px]">
                  {v}
                </text>
              </g>
            )
          })}
          {active !== null ? (
            <line x1={points[active].x} x2={points[active].x} y1={PAD.top} y2={baseline} stroke="var(--color-ink-muted)" strokeOpacity={0.5} />
          ) : null}
          <path d={areaPath(points, baseline)} fill={`url(#${gradientId})`} />
          <path d={smoothPath(points)} fill="none" stroke="var(--color-accent)" strokeWidth={2} strokeLinecap="round" />
          {points.map((p, i) => {
            const d = data[i]
            const marked = d.isActionDay || d.isRestDay
            return (
              <g key={d.day}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={marked || active === i ? 5.5 : 4}
                  className={
                    d.isActionDay ? 'fill-[hsl(152_60%_36%)] dark:fill-emerald-300' : d.isRestDay ? 'fill-ember-500 dark:fill-ember-300' : 'fill-accent'
                  }
                  stroke="var(--color-surface-raised)"
                  strokeWidth={2}
                />
                <text x={p.x} y={H - 6} textAnchor="middle" className="fill-ink-muted text-[11px] font-semibold">
                  {d.day}
                </text>
                {/* Larger invisible hit area for hover / focus details. */}
                <rect
                  x={p.x - 18}
                  y={PAD.top}
                  width={36}
                  height={H - PAD.top - PAD.bottom}
                  fill="transparent"
                  tabIndex={0}
                  aria-label={`${d.day}: ${d.score}%${d.label ? ` – ${d.label}` : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="cursor-crosshair outline-none"
                />
              </g>
            )
          })}
        </svg>
        {current && active !== null ? (
          <div
            className="pointer-events-none absolute top-1 z-10 w-max max-w-[12rem] -translate-x-1/2 rounded-xl bg-surface-raised p-3 shadow-[var(--shadow-float)] ring-1 ring-line"
            style={{
              left: `${Math.min(80, Math.max(20, (points[active].x / W) * 100))}%`,
            }}
          >
            <p className="text-xs font-bold text-ink-muted">{current.day}</p>
            <p className="font-serif text-2xl leading-tight tabular-nums text-ink">{current.score}%</p>
            {current.label ? <p className="text-sm text-ink-muted">{current.label}</p> : null}
            {current.isActionDay ? (
              <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[hsl(152_60%_28%)] dark:text-emerald-300">
                <TrendingUp className="size-3" aria-hidden />
                {t('weeklyEnergy.actionDay')}
              </p>
            ) : null}
            {current.isRestDay ? (
              <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[hsl(11_75%_38%)] dark:text-ember-300">
                <Battery className="size-3" aria-hidden />
                {t('weeklyEnergy.restDay')}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex justify-center gap-4 text-xs font-semibold text-ink-muted">
        {[
          {
            label: t('weeklyEnergy.actionDay'),
            cls: 'bg-[hsl(152_60%_36%)] dark:bg-emerald-300',
          },
          {
            label: t('weeklyEnergy.restDay'),
            cls: 'bg-ember-500 dark:bg-ember-300',
          },
        ].map((l) => (
          <span key={l.label} className="flex items-center gap-1.5">
            <span className={cn('size-2.5 rounded-full', l.cls)} aria-hidden />
            {l.label}
          </span>
        ))}
      </div>
    </div>
  )
}
