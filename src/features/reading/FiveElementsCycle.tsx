/**
 * Productive cycle of the five Chinese elements (v1 components/home/FiveElementsCycle.tsx)
 * as static inline SVG in the Lumen palette (currentColor + tone classes); hover brightens
 * it with CSS only.
 */
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { TONE, TONE_TEXT, type Tone } from './ui'

const ELEMENTS: { id: 'wood' | 'fire' | 'earth' | 'metal' | 'water'; angle: number; icon: string; tone: Tone }[] = [
  { id: 'wood', angle: 270, icon: '🌳', tone: 'success' },
  { id: 'fire', angle: 342, icon: '🔥', tone: 'ember' },
  { id: 'earth', angle: 54, icon: '🌍', tone: 'warning' },
  { id: 'metal', angle: 126, icon: '⚔️', tone: 'neutral' },
  { id: 'water', angle: 198, icon: '💧', tone: 'accent' },
]

const at = (angle: number, r: number) => {
  const rad = (angle * Math.PI) / 180
  return { x: 150 + r * Math.cos(rad), y: 150 + r * Math.sin(rad) }
}

function arrow(from: (typeof ELEMENTS)[number], to: (typeof ELEMENTS)[number]) {
  const a = at(from.angle, 100)
  const b = at(to.angle, 100)
  const mid = (from.angle + to.angle) / 2
  const c = at(Math.abs(from.angle - to.angle) > 180 ? mid + 180 : mid, 60)
  const shrink = (p: { x: number; y: number }, q: { x: number; y: number }) => {
    const dx = q.x - p.x
    const dy = q.y - p.y
    const d = Math.hypot(dx, dy)
    return { x: p.x + (dx / d) * 32, y: p.y + (dy / d) * 32 }
  }
  const start = shrink(a, c)
  const end = shrink(b, c)
  return { d: `M ${start.x} ${start.y} Q ${c.x} ${c.y} ${end.x} ${end.y}`, end }
}

export async function FiveElementsCycle({ locale }: { locale: Locale }) {
  const { t } = await getTranslator(locale)
  return (
    <figure className="group">
      <figcaption className="mb-5 text-center">
        <span className="block font-serif text-2xl text-ink">{t('connections.fiveElements.title')}</span>
        <span className="mt-1 block text-sm text-ink-muted">{t('connections.fiveElements.subtitle')}</span>
      </figcaption>
      <svg viewBox="0 0 300 300" className="mx-auto h-auto w-full max-w-[280px]" role="img" aria-label={ELEMENTS.map((e) => t(`elements.${e.id}`)).join(' → ')}>
        <circle cx="150" cy="150" r="100" fill="none" stroke="var(--line)" strokeWidth="1.25" strokeDasharray="3 5" />
        <circle cx="150" cy="150" r="30" fill="var(--accent-soft)" />
        <circle cx="150" cy="150" r="20" fill="none" stroke="var(--accent)" strokeOpacity="0.35" />
        <text x="150" y="150" textAnchor="middle" dominantBaseline="central" fontSize="16">
          ☯️
        </text>
        {ELEMENTS.map((from, i) => {
          const to = ELEMENTS[(i + 1) % ELEMENTS.length]
          const { d, end } = arrow(from, to)
          return (
            <g key={from.id} className={cn('opacity-50 transition-opacity duration-300 group-hover:opacity-100', TONE_TEXT[from.tone])}>
              <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx={end.x} cy={end.y} r="3" fill="currentColor" />
            </g>
          )
        })}
        {ELEMENTS.map((el) => {
          const p = at(el.angle, 100)
          return (
            <g key={el.id} className={TONE_TEXT[el.tone]}>
              <circle cx={p.x} cy={p.y} r="28" fill="var(--surface-raised)" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.25" />
              <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize="20">
                {el.icon}
              </text>
            </g>
          )
        })}
      </svg>
      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {ELEMENTS.map((el) => (
          <li key={el.id} className={cn('flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold', TONE[el.tone])}>
            <span aria-hidden>{el.icon}</span>
            {t(`elements.${el.id}`)}
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-4 max-w-xs text-center text-sm leading-relaxed text-ink-muted">{t('connections.fiveElements.description')}</p>
    </figure>
  )
}
