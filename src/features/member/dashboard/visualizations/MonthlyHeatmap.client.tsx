'use client'

/** v1 components/visualizations/MonthlyHeatmap: energy calendar of the month (one-hue ultraviolet ramp). */
import { useMemo } from 'react'
import { Calendar, Moon, Sparkles, Star, Sun } from 'lucide-react'
import type { DailyEnergy } from '@core/types/personalContent'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { INTL_LOCALE, heatmapGrid, heatmapLevel } from '../logic'

/** Calm → powerful: light → dark ultraviolet (light theme), dim → bright (dark theme). Text stays AA on each step. */
const LEVEL_CLASS = [
  'bg-uv-50 text-ink ring-uv-100 dark:bg-uv-900/40 dark:text-ink dark:ring-uv-800/60',
  'bg-uv-100 text-ink ring-uv-200/60 dark:bg-uv-800/60 dark:text-ink dark:ring-uv-700/50',
  'bg-uv-200 text-ink ring-uv-300/50 dark:bg-uv-700/70 dark:text-white dark:ring-uv-600/50',
  'bg-uv-300 text-ink-950 ring-uv-400/40 dark:bg-uv-600 dark:text-white dark:ring-uv-500/50',
  'bg-uv-500 text-white ring-uv-600/40 dark:bg-uv-400 dark:text-ink-950 dark:ring-uv-300/50',
  'bg-uv-700 text-white ring-uv-800/40 dark:bg-uv-200 dark:text-ink-950 dark:ring-uv-100/50',
] as const

function SymbolIcon({ symbol }: { symbol?: string | null }) {
  const cls = 'size-3 opacity-80'
  switch (symbol) {
    case 'sun':
      return <Sun className={cls} aria-hidden />
    case 'moon':
      return <Moon className={cls} aria-hidden />
    case 'star':
      return <Star className={cls} aria-hidden />
    case 'sparkle':
      return <Sparkles className={cls} aria-hidden />
    default:
      return null
  }
}

export function MonthlyHeatmap({ dailyEnergies, monthStart }: { dailyEnergies: DailyEnergy[]; monthStart: string }) {
  const { t, locale } = useI18n()
  const intl = INTL_LOCALE[locale] ?? 'de-DE'
  const grid = useMemo(() => heatmapGrid(monthStart, dailyEnergies), [monthStart, dailyEnergies])
  const weekdays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => t(`weekdays.${d}`))
  const monthName = new Date(grid.year, grid.month, 1).toLocaleDateString(intl, { month: 'long', year: 'numeric' })
  const short = new Date(grid.year, grid.month, 1).toLocaleDateString(intl, {
    month: 'short',
  })
  const rows: (typeof grid.cells)[] = []
  for (let i = 0; i < grid.cells.length; i += 7) rows.push(grid.cells.slice(i, i + 7))

  return (
    <div className="space-y-3 rounded-2xl bg-surface-sunken p-3 ring-1 ring-line sm:p-4">
      <div className="flex items-center gap-2">
        <Calendar className="size-4 text-accent" aria-hidden />
        <span className="text-sm font-bold capitalize text-ink">{monthName}</span>
      </div>
      <table className="w-full table-fixed border-separate border-spacing-1" aria-label={`${t('monthlyOutlook.energyCalendar')} – ${monthName}`}>
        <thead>
          <tr>
            {weekdays.map((d) => (
              <th key={d} scope="col" className="py-1 text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) =>
                cell ? (
                  <td key={cell.date} className="p-0">
                    <div
                      tabIndex={0}
                      title={`${cell.day}. ${short}: ${cell.score}%${cell.label ? ` – ${cell.label}` : ''}`}
                      aria-label={`${cell.day}. ${short}: ${cell.score}%${cell.label ? ` – ${cell.label}` : ''}`}
                      className={cn(
                        'flex aspect-square cursor-default flex-col items-center justify-center gap-0.5 rounded-lg ring-1 transition-transform hover:scale-105 focus-visible:scale-110 motion-reduce:transition-none',
                        LEVEL_CLASS[heatmapLevel(cell.score)],
                      )}
                    >
                      <span className="text-xs font-bold leading-none tabular-nums">{cell.day}</span>
                      <SymbolIcon symbol={cell.symbol} />
                    </div>
                  </td>
                ) : (
                  <td key={`e${r}-${c}`} aria-hidden />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-center gap-2 pt-1" aria-hidden>
        <span className="text-xs font-semibold text-ink-muted">{t('monthlyHeatmap.calm')}</span>
        <div className="flex gap-1">
          {LEVEL_CLASS.map((cls) => (
            <div key={cls} className={cn('size-4 rounded ring-1', cls)} />
          ))}
        </div>
        <span className="text-xs font-semibold text-ink-muted">{t('monthlyHeatmap.powerful')}</span>
      </div>
    </div>
  )
}
