/**
 * Minimal single-series charts for the dashboard (server-rendered SVG, no chart lib).
 * One hue (ultraviolet via the theme's accent), recessive dashed grid, 4 px rounded bar
 * tops anchored to the baseline, a native hover tooltip per bar (<title>) with a larger
 * hit target, and a table view in <details> so the numbers are never colour/shape-only.
 */
import { cn } from '@/ui/cn'

export interface BarDatum {
  label: string
  value: number
}

export function BarChart({
  data,
  title,
  tableLabel,
  format = (n) => n.toLocaleString('de-CH'),
  height = 160,
  className,
}: {
  data: BarDatum[]
  title: string
  tableLabel: string
  format?: (n: number) => string
  height?: number
  className?: string
}) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const width = 600
  const top = 14
  const bottom = 24
  const plotH = height - top - bottom
  const slot = width / Math.max(1, data.length)
  const barW = Math.max(3, Math.min(30, slot * 0.58))
  const ticks = [0, 0.5, 1].map((f) => Math.round(max * f))
  const labelEvery = Math.ceil(data.length / 8)
  const lastIndex = data.length - 1

  return (
    <figure className={cn('flex flex-col gap-3', className)}>
      <figcaption className="sr-only">{title}</figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title} className="h-auto w-full overflow-visible">
        {ticks.map((tick) => {
          const y = top + plotH - (tick / max) * plotH
          return (
            <g key={tick}>
              <line
                x1={0}
                x2={width}
                y1={y}
                y2={y}
                className={tick === 0 ? 'stroke-line' : 'stroke-line opacity-70'}
                strokeWidth={1}
                strokeDasharray={tick === 0 ? undefined : '2 5'}
              />
              <text x={0} y={y - 4} className="fill-ink-muted text-[10px] font-medium">
                {format(tick)}
              </text>
            </g>
          )
        })}
        {data.map((d, i) => {
          const h = (d.value / max) * plotH
          const x = i * slot + (slot - barW) / 2
          const y = top + plotH - h
          const r = Math.min(4, barW / 2, h)
          const latest = i === lastIndex
          return (
            <g key={d.label} className="group">
              <title>{`${d.label}: ${format(d.value)}`}</title>
              <rect x={i * slot} y={top} width={slot} height={plotH} rx={6} className="fill-transparent transition group-hover:fill-accent/[0.06]" />
              {h > 0 ? (
                <path
                  d={`M${x},${top + plotH} V${y + r} Q${x},${y} ${x + r},${y} H${x + barW - r} Q${x + barW},${y} ${x + barW},${y + r} V${top + plotH} Z`}
                  className={cn('fill-accent transition-opacity', latest ? 'opacity-100' : 'opacity-55 group-hover:opacity-90')}
                />
              ) : null}
              {i % labelEvery === 0 || latest ? (
                <text
                  x={i * slot + slot / 2}
                  y={height - 6}
                  textAnchor="middle"
                  className={cn('text-[10px]', latest ? 'fill-ink font-semibold' : 'fill-ink-muted')}
                >
                  {d.label}
                </text>
              ) : null}
            </g>
          )
        })}
      </svg>
      <details className="group/table text-xs text-ink-muted">
        <summary className="inline-flex min-h-8 cursor-pointer items-center rounded-md px-1 font-semibold select-none hover:text-ink">
          {tableLabel}
        </summary>
        <table className="mt-2 w-full text-left">
          <tbody>
            {data.map((d) => (
              <tr key={d.label} className="border-b border-line last:border-0">
                <th scope="row" className="py-1.5 font-normal">
                  {d.label}
                </th>
                <td className="py-1.5 text-right text-ink tabular-nums">{format(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

/**
 * Tiny trend line for KPI cards (decorative: the card states the number in text, so the
 * SVG is aria-hidden). 2 px accent line over a soft area, last point marked.
 */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) return null
  const w = 120
  const h = 32
  const pad = 3
  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => [pad + (i / (values.length - 1)) * (w - pad * 2), pad + (1 - (v - min) / span) * (h - pad * 2)] as const)
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${h} L${pts[0][0].toFixed(1)},${h} Z`
  const [lx, ly] = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden className={cn('h-8 w-full overflow-visible', className)} preserveAspectRatio="none">
      <path d={area} className="fill-accent/10" />
      <path d={line} className="fill-none stroke-accent" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <circle cx={lx} cy={ly} r={3} className="fill-accent stroke-surface-raised" strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Horizontal share bars (e.g. purchases per product) — label and value always in text. */
export function ShareBars({ data, format = (n) => n.toLocaleString('de-CH') }: { data: BarDatum[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const total = data.reduce((sum, d) => sum + d.value, 0)
  return (
    <ul className="flex flex-col gap-4">
      {data.map((d) => (
        <li key={d.label} className="text-[0.8125rem]">
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate font-semibold text-ink">{d.label}</span>
            <span className="text-ink-muted tabular-nums">
              <span className="font-semibold text-ink">{format(d.value)}</span>
              {total > 0 ? <span className="ml-1.5 text-xs">{Math.round((d.value / total) * 100)}%</span> : null}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line ring-inset" aria-hidden>
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-600))] dark:bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-300))]"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
