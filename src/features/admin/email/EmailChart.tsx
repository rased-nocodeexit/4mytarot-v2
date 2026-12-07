/**
 * Sent vs. failed per day (v1 recharts BarChart with two bars). Server-safe SVG in the
 * style of ui/charts.tsx: grouped bars, recessive grid, legend in text, native tooltip
 * per bar and the numbers as a table in <details>.
 */
import { TONE_DOT } from '../ui/tones'
import type { DayStat } from './stats'
import { chartDayLabel } from './stats'

/** Failed bars: the danger status hue (status colours are reserved, legend + table carry the meaning). */
const FAILED_FILL = 'fill-[hsl(4_75%_55%)] dark:fill-[hsl(4_90%_68%)]'

export function EmailChart({
  data,
  title,
  sentLabel,
  failedLabel,
  dayLabel,
  tableLabel,
  height = 220,
}: {
  data: DayStat[]
  title: string
  sentLabel: string
  failedLabel: string
  dayLabel: string
  tableLabel: string
  height?: number
}) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.sent, d.failed)))
  const width = 600
  const top = 12
  const bottom = 22
  const left = 24
  const plotH = height - top - bottom
  const slot = (width - left) / Math.max(1, data.length)
  const barW = Math.max(3, Math.min(22, slot * 0.32))
  const ticks = [...new Set([0, Math.round(max / 2), max])]
  const bar = (x: number, value: number, cls: string, label: string) => {
    const h = (value / max) * plotH
    if (h <= 0) return null
    const y = top + plotH - h
    const r = Math.min(4, barW / 2, h)
    return (
      <path
        d={`M${x},${top + plotH} V${y + r} Q${x},${y} ${x + r},${y} H${x + barW - r} Q${x + barW},${y} ${x + barW},${y + r} V${top + plotH} Z`}
        className={cls}
      >
        <title>{label}</title>
      </path>
    )
  }
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="sr-only">{title}</figcaption>
      <ul className="flex flex-wrap gap-2 text-xs font-semibold text-ink-muted" aria-hidden>
        <li className="inline-flex items-center gap-1.5 rounded-md bg-surface-sunken px-2.5 py-1 ring-1 ring-line ring-inset">
          <span className="size-2 rounded-full bg-accent" /> {sentLabel}
        </li>
        <li className="inline-flex items-center gap-1.5 rounded-md bg-surface-sunken px-2.5 py-1 ring-1 ring-line ring-inset">
          <span className={`size-2 rounded-full ${TONE_DOT.danger}`} /> {failedLabel}
        </li>
      </ul>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title} className="h-auto w-full overflow-visible">
        {ticks.map((tick) => {
          const y = top + plotH - (tick / max) * plotH
          return (
            <g key={tick}>
              <line x1={left} x2={width} y1={y} y2={y} className={tick === 0 ? 'stroke-line' : 'stroke-line opacity-70'} strokeWidth={1} strokeDasharray={tick === 0 ? undefined : '2 5'} />
              <text x={0} y={y + 3} className="fill-ink-muted text-[10px] font-medium">
                {tick}
              </text>
            </g>
          )
        })}
        {data.map((d, i) => {
          const x0 = left + i * slot + slot / 2
          const label = chartDayLabel(d.date)
          return (
            <g key={d.date}>
              {bar(x0 - barW - 1, d.sent, 'fill-accent opacity-90', `${label} · ${sentLabel}: ${d.sent}`)}
              {bar(x0 + 1, d.failed, FAILED_FILL, `${label} · ${failedLabel}: ${d.failed}`)}
              <text x={x0} y={height - 6} textAnchor="middle" className="fill-ink-muted text-[10px]">
                {label}
              </text>
            </g>
          )
        })}
      </svg>
      <details className="text-xs text-ink-muted">
        <summary className="inline-flex min-h-8 cursor-pointer items-center rounded-md px-1 font-semibold select-none hover:text-ink">{tableLabel}</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="py-1 font-medium">
                {dayLabel}
              </th>
              <th scope="col" className="py-1 text-right font-medium">
                {sentLabel}
              </th>
              <th scope="col" className="py-1 text-right font-medium">
                {failedLabel}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.date} className="border-b border-line last:border-0">
                <th scope="row" className="py-1 font-normal">
                  {chartDayLabel(d.date)}
                </th>
                <td className="py-1 text-right tabular-nums text-ink">{d.sent}</td>
                <td className="py-1 text-right tabular-nums text-ink">{d.failed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
