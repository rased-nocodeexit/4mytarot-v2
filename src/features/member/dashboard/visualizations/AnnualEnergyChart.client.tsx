'use client'

/** v1 components/visualizations/AnnualEnergyChart (recharts) as inline SVG, Lumen styling. */
import { useId, useMemo, useState } from 'react'
import { BarChart3, Moon, Sparkles } from 'lucide-react'
import type { AnnualCard } from '@core/types/personalContent'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { areaPath, cardEnergyScore, chartPoints, energyBand, smoothPath, type EnergyBand } from '../logic'

/** Month names by language (verbatim from v1). */
export const MONTH_NAMES: Record<string, string[]> = {
  de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  fr: ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  it: ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'],
  tr: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
}

/** Energy bands: one ultraviolet ramp, dark = more energy (sequential, never a rainbow). */
const BAND_FILL: Record<EnergyBand, string> = {
  high: 'fill-uv-700 dark:fill-uv-200',
  balanced: 'fill-uv-500 dark:fill-uv-300',
  reflective: 'fill-uv-300 dark:fill-uv-500',
  deep: 'fill-uv-200 dark:fill-uv-700',
}
const BAND_DOT: Record<Exclude<EnergyBand, 'deep'>, string> = {
  high: 'bg-uv-700 dark:bg-uv-200',
  balanced: 'bg-uv-500 dark:bg-uv-300',
  reflective: 'bg-uv-300 dark:bg-uv-500',
}

const W = 340
const H = 192
const PAD = { top: 12, right: 12, bottom: 24, left: 28 }

export function AnnualEnergyChart({ cards }: { cards: AnnualCard[] }) {
  const { t, locale } = useI18n()
  const gradientId = `aec${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [active, setActive] = useState<number | null>(null)
  const monthNames = MONTH_NAMES[locale] ?? MONTH_NAMES.de
  const currentMonth = new Date().getMonth() + 1

  const data = useMemo(
    () =>
      cards
        .map((c) => ({
          month: c.month,
          monthName: monthNames[c.month - 1],
          energy: cardEnergyScore(c.card_id, c.reversed),
          isCurrent: c.month === currentMonth,
        }))
        .sort((a, b) => a.month - b.month),
    [cards, monthNames, currentMonth],
  )
  if (!data.length) return null
  const avg = Math.round(data.reduce((a, d) => a + d.energy, 0) / data.length)
  const high = data.filter((d) => d.energy >= 75).map((d) => d.monthName)
  const low = data.filter((d) => d.energy < 45).map((d) => d.monthName)
  const points = chartPoints(
    data.map((d) => d.energy),
    W,
    H,
    PAD,
  )
  const innerH = H - PAD.top - PAD.bottom
  const avgY = PAD.top + innerH * (1 - avg / 100)
  const currentIdx = data.findIndex((d) => d.isCurrent)
  const label = `${t('annualReading.energyChart.title')}: ${data.map((d) => `${d.monthName} ${d.energy}%`).join(', ')}`

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="flex items-center gap-2 text-sm font-bold text-ink">
          <BarChart3 className="size-4 text-accent" aria-hidden />
          {t('annualReading.energyChart.title')}
        </h4>
        <span className="rounded-full bg-surface-sunken px-2.5 py-0.5 text-xs font-bold tabular-nums text-ink-muted ring-1 ring-line">Ø {avg}%</span>
      </div>
      <div className="relative rounded-2xl bg-surface-sunken p-3 ring-1 ring-line sm:p-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-48 w-full overflow-visible" role="img" aria-label={label}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.32} />
              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          {[0, 50, 100].map((v) => {
            const y = PAD.top + innerH * (1 - v / 100)
            return (
              <g key={v}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke="var(--color-line)" />
                <text x={PAD.left - 6} y={y} textAnchor="end" dominantBaseline="middle" className="fill-ink-muted text-[10px]">
                  {v}
                </text>
              </g>
            )
          })}
          <line x1={PAD.left} x2={W - PAD.right} y1={avgY} y2={avgY} stroke="var(--color-ink-muted)" strokeOpacity={0.6} strokeDasharray="3 4" />
          {currentIdx >= 0 ? (
            <rect x={points[currentIdx].x - 11} y={PAD.top} width={22} height={innerH} rx={11} fill="var(--color-accent)" fillOpacity={0.1} />
          ) : null}
          {active !== null ? (
            <line x1={points[active].x} x2={points[active].x} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--color-ink-muted)" strokeOpacity={0.5} />
          ) : null}
          <path d={areaPath(points, H - PAD.bottom)} fill={`url(#${gradientId})`} />
          <path d={smoothPath(points)} fill="none" stroke="var(--color-accent)" strokeWidth={2} strokeLinecap="round" />
          {points.map((p, i) => {
            const d = data[i]
            return (
              <g key={d.month}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={d.isCurrent || active === i ? 5.5 : 4}
                  className={BAND_FILL[energyBand(d.energy)]}
                  stroke="var(--color-surface-raised)"
                  strokeWidth={2}
                />
                <text x={p.x} y={H - 6} textAnchor="middle" className={cn('text-[10px]', d.isCurrent ? 'fill-accent font-bold' : 'fill-ink-muted')}>
                  {d.monthName}
                </text>
                <rect
                  x={p.x - 12}
                  y={PAD.top}
                  width={24}
                  height={innerH}
                  fill="transparent"
                  tabIndex={0}
                  aria-label={`${d.monthName}: ${d.energy}% ${t('annualReading.energyChart.energy')}`}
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
        {active !== null ? (
          <div
            className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-xl bg-surface-raised px-3 py-2 text-xs shadow-[var(--shadow-float)] ring-1 ring-line"
            style={{ left: `${(points[active].x / W) * 100}%` }}
          >
            <p className="font-bold text-ink">{data[active].monthName}</p>
            <p className="tabular-nums text-ink-muted">
              {t('annualReading.energyChart.energy')}: <span className="font-bold text-ink">{data[active].energy}%</span>
            </p>
          </div>
        ) : null}
      </div>
      <div className="grid gap-3 text-xs sm:grid-cols-2">
        {high.length ? (
          <div className="rounded-2xl bg-accent-soft p-3 ring-1 ring-accent/15">
            <span className="flex items-center gap-1.5 font-bold text-accent">
              <Sparkles className="size-3.5" aria-hidden />
              {t('annualReading.energyChart.highEnergy')}
            </span>
            <p className="mt-1 text-ink-muted">{high.join(', ')}</p>
          </div>
        ) : null}
        {low.length ? (
          <div className="rounded-2xl bg-surface-sunken p-3 ring-1 ring-line">
            <span className="flex items-center gap-1.5 font-bold text-ink">
              <Moon className="size-3.5 text-accent" aria-hidden />
              {t('annualReading.energyChart.lowEnergy')}
            </span>
            <p className="mt-1 text-ink-muted">{low.join(', ')}</p>
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-ink-muted">
        {(['high', 'balanced', 'reflective'] as const).map((b) => (
          <span key={b} className="flex items-center gap-1.5">
            <span className={cn('size-2.5 rounded-full', BAND_DOT[b])} aria-hidden />
            {t(`annualReading.energyChart.${b}`)}
          </span>
        ))}
      </div>
    </div>
  )
}
