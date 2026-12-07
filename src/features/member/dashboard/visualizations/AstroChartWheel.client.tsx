'use client'

/**
 * v1 components/visualizations/AstroChartWheel + ChartWheelSegment: the zodiac wheel with
 * sun / moon / rising markers; each segment links to its sign page.
 */
import { useState } from 'react'
import Link from 'next/link'
import { useI18n } from '@/i18n/client'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { wheelPoint, wheelSegmentPath } from '../logic'
import { SignChip } from '../ui.client'

type Element = 'fire' | 'earth' | 'air' | 'water'
const ELEMENTS: Record<WesternSign, Element> = {
  aries: 'fire',
  taurus: 'earth',
  gemini: 'air',
  cancer: 'water',
  leo: 'fire',
  virgo: 'earth',
  libra: 'air',
  scorpio: 'water',
  sagittarius: 'fire',
  capricorn: 'earth',
  aquarius: 'air',
  pisces: 'water',
}
const ELEMENT_COLORS: Record<Element, { fill: string; stroke: string }> = {
  fire: { fill: 'var(--color-ember-400)', stroke: 'var(--color-ember-600)' },
  earth: { fill: 'var(--color-sun-400)', stroke: 'var(--color-sun-500)' },
  air: { fill: 'var(--color-uv-300)', stroke: 'var(--color-uv-400)' },
  water: { fill: 'var(--color-uv-600)', stroke: 'var(--color-uv-800)' },
}
const SYMBOLS: Record<WesternSign, string> = {
  aries: '♈',
  taurus: '♉',
  gemini: '♊',
  cancer: '♋',
  leo: '♌',
  virgo: '♍',
  libra: '♎',
  scorpio: '♏',
  sagittarius: '♐',
  capricorn: '♑',
  aquarius: '♒',
  pisces: '♓',
}
const MARKER = {
  sun: 'var(--color-sun-300)',
  moon: 'var(--color-uv-100)',
  rising: 'var(--color-ember-300)',
}

const isSign = (s: string | null | undefined): s is WesternSign => !!s && (WESTERN_SIGNS as readonly string[]).includes(s)

export function AstroChartWheel({
  locale,
  sunSign,
  moonSign,
  risingSign,
  size = 300,
}: {
  locale: Locale
  sunSign: string | null
  moonSign: string | null
  risingSign?: string | null
  size?: number
}) {
  const { t } = useI18n()
  const [hovered, setHovered] = useState<WesternSign | null>(null)
  const name = (s: string) => t(`zodiac.${s}`)
  const elementLabel = (e: Element) => t(`element.${e}`)

  return (
    <div className="mx-auto w-full" style={{ maxWidth: size }}>
      <svg
        viewBox="0 0 300 300"
        className="h-auto w-full drop-shadow-[0_18px_30px_hsl(42_80%_30%/0.18)]"
        role="group"
        aria-label={t('astroChart.showChartWheel')}
      >
        <circle cx="150" cy="150" r="112" fill="var(--color-surface-raised)" stroke="var(--color-line)" strokeWidth="1" />
        {WESTERN_SIGNS.map((sign, index) => {
          const element = ELEMENTS[sign]
          const colors = ELEMENT_COLORS[element]
          const marker = sign === sunSign ? 'sun' : sign === moonSign ? 'moon' : sign === risingSign ? 'rising' : null
          const sym = wheelPoint(index, 80)
          return (
            <Link
              key={sign}
              href={href(locale, { key: 'westernSign', sign })}
              aria-label={`${name(sign)} – ${elementLabel(element)}`}
              onMouseEnter={() => setHovered(sign)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(sign)}
              onBlur={() => setHovered(null)}
              className="outline-none [&:focus-visible>path]:stroke-[var(--color-focus)] [&:focus-visible>path]:[stroke-width:3]"
            >
              <path
                d={wheelSegmentPath(index)}
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth={marker ? 2 : 1}
                opacity={marker || hovered === sign ? 1 : 0.55}
                style={{
                  filter: marker ? 'saturate(1.15) drop-shadow(0 0 6px hsl(42 80% 61% / 0.45))' : hovered === sign ? 'saturate(1.2)' : undefined,
                }}
                className="transition-opacity motion-reduce:transition-none"
              />
              <text
                x={sym.x}
                y={sym.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="white"
                fontSize={marker ? 14 : 12}
                fontWeight={marker ? 'bold' : 'normal'}
                style={{
                  pointerEvents: 'none',
                  textShadow: '0 1px 2px hsl(42 80% 6% / 0.45)',
                }}
              >
                {SYMBOLS[sign]}
              </text>
              {marker ? (
                <circle
                  cx={sym.x}
                  cy={sym.y - 18}
                  r={6}
                  fill={MARKER[marker]}
                  stroke="var(--color-ink-950)"
                  strokeWidth={1.5}
                  style={{ pointerEvents: 'none' }}
                />
              ) : null}
            </Link>
          )
        })}
        <circle cx="150" cy="150" r="55" fill="var(--color-surface-raised)" stroke="var(--color-line)" strokeWidth="1" />
        <defs>
          <radialGradient id="astroWheelCenter" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-ember-300)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--color-uv-500)" stopOpacity="0.5" />
          </radialGradient>
        </defs>
        <circle cx="150" cy="150" r="20" fill="url(#astroWheelCenter)" />
        {hovered ? (
          <g style={{ pointerEvents: 'none' }}>
            <rect x={104} y={128} width={92} height={44} rx={14} fill="var(--color-ink-950)" fillOpacity={0.96} stroke="var(--color-uv-400)" strokeWidth={1} />
            <text x={150} y={147} textAnchor="middle" fill="white" fontSize={12} fontWeight="600">
              {name(hovered)}
            </text>
            <text x={150} y={162} textAnchor="middle" fill="var(--color-uv-200)" fontSize={10} fontWeight="600">
              {elementLabel(ELEMENTS[hovered])}
            </text>
          </g>
        ) : null}
      </svg>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {isSign(sunSign) ? <SignChip kind="sun" sign={sunSign} /> : null}
        {isSign(moonSign) ? <SignChip kind="moon" sign={moonSign} /> : null}
        {isSign(risingSign) ? <SignChip kind="rising" sign={risingSign} /> : null}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-3 text-xs font-semibold text-ink-muted">
        {(['fire', 'earth', 'air', 'water'] as const).map((e) => (
          <span key={e} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: ELEMENT_COLORS[e].fill }} aria-hidden />
            {elementLabel(e)}
          </span>
        ))}
      </div>
    </div>
  )
}
