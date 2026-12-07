/**
 * Astro-specific building blocks of the astrology area (docs/DESIGN.md). Page composition
 * (header, sections, panels, closing CTA) comes from the shared page kit (`@/ui/page`); this
 * file holds only what is astro-specific: the astrolabe medallions and wheels, sign tiles and
 * chips, fact tiles, the compatibility wheel, score gauge and meters, notices and form classes.
 * Server- and client-safe (no hooks, no 'server-only'). Decoration is CSS and inline SVG only.
 */
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import { cn } from '@/ui/cn'
import { StarGlyph } from '@/ui/decor'
import { h3Class } from '@/ui/page'
import type { Tint } from './zodiac/tints'

// ---- Classes -------------------------------------------------------------

/** Zodiac / planet glyphs in text presentation (never the coloured emoji squares). */
export const GLYPH_CLASS =
  "[font-family:'Segoe_UI_Symbol','Apple_Symbols','Noto_Sans_Symbols_2','Noto_Sans_Symbols','DejaVu_Sans',sans-serif] [font-variant-emoji:text] font-normal not-italic leading-none"

/** Text-style variation selector: keeps ♈ … ♓ as line glyphs on every platform. */
export const textGlyph = (symbol: string) => (/[☀-➿]/.test(symbol) && !symbol.endsWith('︎') ? `${symbol}︎` : symbol)

/** Form field (DESIGN.md recipe). */
export const fieldClass =
  'block h-12 w-full rounded-xl bg-surface-raised px-4 text-base text-ink ring-1 ring-line transition placeholder:text-ink-muted/70 hover:ring-ink/25 focus:outline-none focus:ring-2 focus:ring-accent/50 disabled:opacity-60 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-[hsl(4_70%_45%)]'
export const labelClass = 'flex items-center gap-2 text-sm font-semibold text-ink'

/** Segmented control (DESIGN.md recipe). */
export const segTrackClass = 'inline-flex rounded-full bg-surface-sunken p-1 ring-1 ring-line'
export const segItemClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-ink-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2'
export const segActiveClass = 'bg-surface-raised text-ink shadow-[var(--shadow-card)] ring-1 ring-line'

/** Chips / selectable options (DESIGN.md recipe). */
export const chipClass =
  'inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-raised px-4 text-sm font-semibold text-ink no-underline ring-1 ring-line transition hover:-translate-y-px hover:ring-accent/40 motion-reduce:transform-none'
export const chipActiveClass = 'bg-accent text-accent-ink ring-accent hover:ring-accent'

/** Raised card inside a section (smaller radius than the page kit's section panels). */
export const cardClass = 'rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line'

/** Dashed well for empty and "nothing yet" states. */
export const emptyWellClass = 'rounded-3xl bg-surface/60 p-8 text-center ring-1 ring-dashed ring-line border border-dashed border-line'

/** Small uppercase label above a value or a group. */
export const labelCapsClass = 'font-sans text-[0.7rem] font-bold uppercase tracking-[0.18em] text-ink-muted'

// ---- Small pieces --------------------------------------------------------

export function Glyph({ symbol, className }: { symbol: string; className?: string }) {
  return (
    <span aria-hidden className={cn(GLYPH_CLASS, className)}>
      {textGlyph(symbol)}
    </span>
  )
}

const ICON_TONES = {
  accent: 'bg-accent-soft text-accent',
  ink: 'bg-ink text-surface',
  sun: 'bg-[hsl(40_100%_93%)] text-[hsl(30_85%_30%)] dark:bg-[hsl(34_40%_14%)] dark:text-sun-300',
  ember: 'bg-[hsl(14_100%_95%)] text-[hsl(10_72%_40%)] dark:bg-[hsl(12_38%_14%)] dark:text-ember-300',
  sage: 'bg-[hsl(150_45%_93%)] text-[hsl(155_60%_26%)] dark:bg-[hsl(155_30%_12%)] dark:text-[hsl(150_55%_72%)]',
  sky: 'bg-[hsl(205_90%_94%)] text-[hsl(208_75%_33%)] dark:bg-[hsl(210_40%_13%)] dark:text-[hsl(200_90%_78%)]',
  glass: 'bg-white/10 text-white ring-1 ring-white/15',
} as const
export type IconTone = keyof typeof ICON_TONES

/** DESIGN.md icon tile. */
export function IconTile({ children, tone = 'accent', className }: { children: ReactNode; tone?: IconTone; className?: string }) {
  return <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl [&_svg]:size-5', ICON_TONES[tone], className)}>{children}</span>
}

/** Small pill: element, modality, ruler, dates. */
export function MetaPill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface-raised/85 px-3.5 py-1 text-sm font-semibold text-ink-muted shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Panel heading: icon tile + serif title (+ optional line below and actions on the right). */
export function PanelHeading({
  icon,
  tone,
  title,
  as: Tag = 'h2',
  id,
  sub,
  actions,
  className,
}: {
  icon?: ReactNode
  tone?: IconTone
  title: ReactNode
  as?: 'h2' | 'h3'
  id?: string
  sub?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start gap-4', className)}>
      {icon ? <IconTile tone={tone}>{icon}</IconTile> : null}
      <div className="min-w-0 flex-1 self-center">
        <Tag id={id} className={cn('scroll-mt-28', h3Class)}>
          {title}
        </Tag>
        {sub ? <div className="mt-1 text-sm leading-relaxed text-ink-muted">{sub}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2 self-center">{actions}</div> : null}
    </div>
  )
}

/**
 * Key facts as stat tiles (element, modality, ruler, dates …): small caps label above a serif
 * value. A tile without label shows its icon only. Used in sign and animal headers.
 */
export function FactTiles({
  items,
  className,
}: {
  items: { key: string; label?: ReactNode; value: ReactNode; icon: ReactNode; tint?: Tint; wide?: boolean }[]
  className?: string
}) {
  return (
    <ul className={cn('grid max-w-xl grid-cols-2 gap-2.5', className)}>
      {items.map((item) => (
        <li
          key={item.key}
          className={cn(
            'relative isolate flex min-h-[5.25rem] flex-col justify-between overflow-hidden rounded-2xl p-3.5 shadow-[var(--shadow-card)] ring-1 sm:p-4',
            item.tint ? item.tint.panel : 'bg-surface-raised/90 ring-line backdrop-blur',
            item.wide && 'col-span-2',
          )}
        >
          <span className={cn('flex items-center gap-1.5 [&_svg]:size-3.5', labelCapsClass, item.tint ? item.tint.text : 'text-ink-muted')}>
            <span aria-hidden className="grid shrink-0 place-items-center text-[0.95rem] leading-none text-accent [&_svg]:text-current">
              {item.icon}
            </span>
            {item.label}
          </span>
          <span className={cn('mt-2 block whitespace-nowrap font-serif text-[1.15rem] leading-tight tabular-nums sm:text-[1.25rem]', item.tint ? item.tint.text : 'text-ink')}>{item.value}</span>
        </li>
      ))}
    </ul>
  )
}

// ---- Astrolabe visuals -------------------------------------------------------

type RingItem = { key: string; symbol: string; emoji?: boolean; tint?: Tint; active?: boolean }

const TICKS = Array.from({ length: 72 }, (_, i) => {
  const a = ((i * 5 - 90) * Math.PI) / 180
  const r1 = 191
  const r2 = i % 6 === 0 ? 178 : 184
  return {
    x1: +(200 + r1 * Math.cos(a)).toFixed(2),
    y1: +(200 + r1 * Math.sin(a)).toFixed(2),
    x2: +(200 + r2 * Math.cos(a)).toFixed(2),
    y2: +(200 + r2 * Math.sin(a)).toFixed(2),
    major: i % 6 === 0,
  }
})

const pt = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return { x: +(200 + r * Math.cos(a)).toFixed(2), y: +(200 + r * Math.sin(a)).toFixed(2) }
}

/**
 * The astro area's signature visual: an ink astrolabe (degree ticks, fine rings, a slowly
 * turning outer scale) with an optional ring of the twelve signs or animals and any centre.
 * Same look in both themes, like the header pill. Decorative (aria-hidden), fixed square box.
 */
export function Astrolabe({ ring, center, className }: { ring?: RingItem[]; center: ReactNode; className?: string }) {
  const hasRing = !!ring?.length
  return (
    <div aria-hidden className={cn('@container relative mx-auto aspect-square w-full', className)}>
      <div className="absolute -inset-[8%] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_72%/0.42),transparent)] blur-2xl dark:bg-[radial-gradient(closest-side,hsl(42_80%_55%/0.4),transparent)]" />
      <div className="absolute inset-[4%_-6%_-8%_30%] rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_72%/0.26),transparent)] blur-3xl" />
      <div className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_30%_22%,hsl(42_80%_24%),hsl(42_80%_10%)_58%,hsl(42_80%_5%))] shadow-[0_44px_90px_-34px_hsl(42_80%_25%/0.7),inset_0_0_0_1px_hsl(0_0%_100%/0.1)]">
        <div className="lumen-aurora absolute inset-0 opacity-30 blur-xl" />
      </div>
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full text-white motion-safe:animate-[spin_200s_linear_infinite]">
        <circle cx="200" cy="200" r="194" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.8" />
        {TICKS.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="currentColor" strokeOpacity={t.major ? 0.5 : 0.2} strokeWidth={t.major ? 1.2 : 0.8} />
        ))}
        <circle cx={pt(194, 38).x} cy={pt(194, 38).y} r="3.6" fill="var(--color-ember-400)" />
        <circle cx={pt(194, 212).x} cy={pt(194, 212).y} r="2.6" fill="var(--color-uv-300)" />
      </svg>
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full text-white">
        <circle cx="200" cy="200" r="174" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.8" />
        {hasRing ? (
          <>
            <circle cx="200" cy="200" r="124" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.8" />
            {Array.from({ length: 12 }, (_, i) => {
              const a = pt(124, i * 30 + 15)
              const b = pt(174, i * 30 + 15)
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.8" />
            })}
          </>
        ) : (
          <circle cx="200" cy="200" r="160" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.8" strokeDasharray="1 5" strokeLinecap="round" />
        )}
      </svg>
      {ring?.map((item, i) => {
        const p = pt(149, i * 30)
        return (
          <span
            key={item.key}
            className={cn(
              'absolute grid size-[12.5%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full leading-none transition',
              item.active ? 'bg-white text-ink-950 shadow-[0_0_0_4px_hsl(0_0%_100%/0.14),0_10px_30px_-6px_hsl(42_80%_70%/0.8)]' : '',
              item.emoji ? 'text-[5.6cqw]' : cn(GLYPH_CLASS, 'text-[6.4cqw]'),
              !item.active && (item.emoji ? 'opacity-80 grayscale-[35%]' : cn(item.tint?.onDark ?? 'text-white/70', 'opacity-85')),
            )}
            style={{ left: `${(p.x / 4).toFixed(2)}%`, top: `${(p.y / 4).toFixed(2)}%` }}
          >
            {item.emoji ? item.symbol : textGlyph(item.symbol)}
          </span>
        )
      })}
      <div className={cn('absolute', hasRing ? 'inset-[20%]' : 'inset-[12.5%]')}>{center}</div>
    </div>
  )
}

/** Element orb with the sign glyph (or the animal emoji), sized by its container. */
function SignOrb({ tint, symbol, emoji }: { tint: Tint; symbol: string; emoji?: boolean }) {
  return (
    <div className={cn('@container relative grid size-full place-items-center rounded-full shadow-[0_0_0_1px_hsl(0_0%_100%/0.25),0_24px_50px_-18px_hsl(42_80%_10%/0.9)]', tint.orb)}>
      <div className="absolute inset-[7%] rounded-full bg-[radial-gradient(circle_at_50%_0%,white,transparent_62%)] opacity-60 dark:opacity-15" />
      <div className="absolute inset-[5%] rounded-full ring-1 ring-white/40 dark:ring-white/10" />
      {emoji ? (
        <span className="relative text-[46cqw] leading-none drop-shadow-sm">{symbol}</span>
      ) : (
        <span className={cn('relative text-[52cqw]', GLYPH_CLASS, tint.text)}>{textGlyph(symbol)}</span>
      )}
    </div>
  )
}

/**
 * Sign medallion: the astrolabe with the sign's element orb in the centre. With `ring` the
 * twelve signs (or animals) circle it and the `active` one is lit.
 */
export function Medallion({
  tint,
  symbol,
  emoji = false,
  ring,
  className,
}: {
  tint: Tint
  symbol: string
  /** Chinese animals are emoji; zodiac signs are line glyphs. */
  emoji?: boolean
  ring?: RingItem[]
  className?: string
}) {
  return <Astrolabe ring={ring} className={className} center={<SignOrb tint={tint} symbol={symbol} emoji={emoji} />} />
}

/** Ultraviolet orb with the Lumen star (centre of the overview wheels). */
function StarOrb() {
  return (
    <div className="relative grid size-full place-items-center rounded-full bg-[radial-gradient(circle_at_32%_24%,var(--color-uv-200),var(--color-uv-500)_52%,var(--color-uv-800))] shadow-[0_0_0_1px_hsl(0_0%_100%/0.25),0_24px_50px_-18px_hsl(42_80%_10%/0.9)]">
      <div className="absolute inset-[7%] rounded-full bg-[radial-gradient(circle_at_50%_0%,white,transparent_60%)] opacity-35" />
      <div className="absolute inset-[18%] rounded-full ring-1 ring-white/25" />
      <StarGlyph className="relative size-[46%] text-white drop-shadow-[0_0_18px_hsl(0_0%_100%/0.6)]" />
    </div>
  )
}

/** Zodiac wheel: the twelve glyphs in their element tones around the Lumen star. */
export function ZodiacWheel({ signs, className }: { signs: { key: string; symbol: string; tint: Tint }[]; className?: string }) {
  return <Astrolabe ring={signs.map((s) => ({ key: s.key, symbol: s.symbol, tint: s.tint }))} className={className} center={<StarOrb />} />
}

/** Ring of the twelve Chinese animals around a yin-yang orb. */
export function AnimalRing({ signs, className }: { signs: { key: string; emoji: string; tint: Tint }[]; className?: string }) {
  return (
    <Astrolabe
      ring={signs.map((s) => ({ key: s.key, symbol: s.emoji, emoji: true, tint: s.tint }))}
      className={className}
      center={
        <div className="relative grid size-full place-items-center rounded-full bg-[radial-gradient(circle_at_32%_24%,var(--color-ember-200),var(--color-ember-500)_50%,hsl(352_60%_32%))] shadow-[0_0_0_1px_hsl(0_0%_100%/0.25),0_24px_50px_-18px_hsl(42_80%_10%/0.9)]">
          <div className="absolute inset-[7%] rounded-full bg-[radial-gradient(circle_at_50%_0%,white,transparent_60%)] opacity-35" />
          <svg viewBox="0 0 100 100" className="relative size-[58%] drop-shadow-[0_8px_18px_hsl(42_80%_10%/0.5)]">
            <circle cx="50" cy="50" r="48" fill="white" />
            <path d="M50 2a24 24 0 0 1 0 48a24 24 0 0 0 0 48a48 48 0 0 1 0-96Z" fill="hsl(42 80% 10%)" />
            <circle cx="50" cy="26" r="7" fill="white" />
            <circle cx="50" cy="74" r="7" fill="hsl(42 80% 10%)" />
          </svg>
        </div>
      }
    />
  )
}

/** The Moon as a lit sphere with soft maria (centre of the moon-sign wheel). */
function MoonOrb() {
  return (
    <div className="relative size-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_34%_28%,white,var(--color-uv-100)_42%,var(--color-uv-300)_100%)] shadow-[0_0_0_1px_hsl(0_0%_100%/0.3),0_0_60px_-6px_hsl(42_80%_80%/0.75)]">
      <span className="absolute left-[24%] top-[30%] size-[18%] rounded-full bg-uv-300/45" />
      <span className="absolute left-[56%] top-[20%] size-[11%] rounded-full bg-uv-300/40" />
      <span className="absolute left-[46%] top-[56%] size-[22%] rounded-full bg-uv-300/35" />
      <span className="absolute left-[20%] top-[62%] size-[9%] rounded-full bg-uv-300/45" />
      <span className="absolute left-[70%] top-[46%] size-[7%] rounded-full bg-uv-300/40" />
      <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_82%_78%,hsl(42_80%_25%/0.45),transparent_58%)]" />
    </div>
  )
}

/** Moon-sign wheel: the Moon in the centre, the twelve signs it passes through around it. */
export function MoonWheel({ signs, className }: { signs: { key: string; symbol: string; tint: Tint }[]; className?: string }) {
  return <Astrolabe ring={signs.map((s) => ({ key: s.key, symbol: s.symbol, tint: s.tint }))} className={className} center={<MoonOrb />} />
}

/** Two medallions overlapping (comparison tools). */
export function PairMedallions({
  first,
  second,
  className,
}: {
  first: { tint: Tint; symbol: string; emoji?: boolean }
  second: { tint: Tint; symbol: string; emoji?: boolean }
  className?: string
}) {
  return (
    <div aria-hidden className={cn('relative mx-auto aspect-[5/4] w-full max-w-[26rem]', className)}>
      <Medallion {...first} className="absolute left-0 top-0 w-[64%]" />
      <Medallion {...second} className="absolute bottom-0 right-0 w-[52%]" />
      <span className="absolute left-[56%] top-[48%] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-surface-raised text-highlight shadow-[var(--shadow-float)] ring-1 ring-line">
        <StarGlyph className="size-5" />
      </span>
    </div>
  )
}

/**
 * Compatibility at a glance: the twelve signs on a circle, chords from the current sign to its
 * best (solid green), good (ultraviolet) and challenging (dashed ember) partners. Decorative;
 * the same partners are listed as links next to it.
 */
export function CompatWheel({
  signs,
  current,
  best,
  good,
  challenging,
  className,
}: {
  signs: { key: string; symbol: string; tint: Tint }[]
  current: string
  best: string[]
  good: string[]
  challenging: string[]
  className?: string
}) {
  const at = (r: number, i: number) => pt(r, i * 30)
  const idx = (key: string) => signs.findIndex((s) => s.key === key)
  const ci = idx(current)
  const from = at(118, ci)
  const chords = [
    ...best.map((k) => ({ k, cls: 'stroke-[hsl(155_55%_40%)] dark:stroke-[hsl(150_55%_62%)]', dash: undefined, w: 3 })),
    ...good.map((k) => ({ k, cls: 'stroke-uv-500 dark:stroke-uv-300', dash: undefined, w: 2.2 })),
    ...challenging.map((k) => ({ k, cls: 'stroke-ember-500 dark:stroke-ember-400', dash: '5 6', w: 2 })),
  ]
  const group = (key: string) => (best.includes(key) ? 'best' : good.includes(key) ? 'good' : challenging.includes(key) ? 'hard' : null)
  return (
    <div aria-hidden className={cn('relative mx-auto aspect-square w-full max-w-[22rem]', className)}>
      <div className="absolute inset-[14%] rounded-full bg-[radial-gradient(closest-side,var(--aurora-1),transparent)] blur-2xl" />
      <svg viewBox="0 0 400 400" className="relative size-full">
        <circle cx="200" cy="200" r="190" fill="none" className="stroke-line" strokeWidth="1" strokeDasharray="1 6" strokeLinecap="round" />
        <circle cx="200" cy="200" r="150" className="fill-surface-raised stroke-line" strokeWidth="1" />
        <circle cx="200" cy="200" r="118" fill="none" className="stroke-line" strokeWidth="1" />
        {chords.map((c) => {
          const j = idx(c.k)
          if (j < 0 || ci < 0) return null
          const to = at(118, j)
          const qx = (200 + ((from.x + to.x) / 2 - 200) * 0.35).toFixed(2)
          const qy = (200 + ((from.y + to.y) / 2 - 200) * 0.35).toFixed(2)
          return (
            <path
              key={c.k}
              d={`M${from.x} ${from.y} Q${qx} ${qy} ${to.x} ${to.y}`}
              fill="none"
              className={c.cls}
              strokeWidth={c.w}
              strokeDasharray={c.dash}
              strokeLinecap="round"
            />
          )
        })}
        {signs.map((s, i) => {
          const p = at(170, i)
          const d = at(118, i)
          const g = group(s.key)
          const isCurrent = s.key === current
          return (
            <g key={s.key}>
              <circle
                cx={d.x}
                cy={d.y}
                r={isCurrent ? 7 : g ? 5 : 2.5}
                className={cn(
                  isCurrent
                    ? 'fill-ink'
                    : g === 'best'
                      ? 'fill-[hsl(155_55%_40%)] dark:fill-[hsl(150_55%_62%)]'
                      : g === 'good'
                        ? 'fill-uv-500 dark:fill-uv-300'
                        : g === 'hard'
                          ? 'fill-ember-500 dark:fill-ember-400'
                          : 'fill-line',
                )}
              />
              {isCurrent ? <circle cx={p.x} cy={p.y} r="22" className="fill-ink" /> : null}
              <text
                x={p.x}
                y={p.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isCurrent ? 26 : 22}
                className={cn('fill-current', GLYPH_CLASS, isCurrent ? 'text-surface' : g ? s.tint.text : 'text-ink-muted/50')}
              >
                {textGlyph(s.symbol)}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// ---- Data visuals ----------------------------------------------------------

/** Donut gauge for a 0–100 score; the number is real text in the centre. */
export function ScoreGauge({
  score,
  stroke,
  textTone,
  size = 'lg',
  caption,
  className,
}: {
  score: number
  /** SVG stroke class (tint.stroke / scoreTone().stroke). */
  stroke: string
  /** Text class of the number. */
  textTone?: string
  size?: 'sm' | 'md' | 'lg'
  caption?: ReactNode
  className?: string
}) {
  const r = 52
  const c = 2 * Math.PI * r
  const value = Math.max(0, Math.min(100, score))
  const box = size === 'lg' ? 'size-44 sm:size-52' : size === 'md' ? 'size-32' : 'size-20'
  const num = size === 'lg' ? 'text-5xl sm:text-6xl' : size === 'md' ? 'text-4xl' : 'text-xl'
  const w = size === 'sm' ? 8 : 7
  return (
    <div className={cn('relative grid shrink-0 place-items-center rounded-full', size !== 'sm' && 'bg-surface-raised/70 shadow-[var(--shadow-card)] ring-1 ring-line', box, className)}>
      <svg viewBox="0 0 120 120" aria-hidden className="absolute inset-0 size-full -rotate-90">
        {size !== 'sm' ? (
          <circle cx="60" cy="60" r="58" fill="none" className="stroke-ink/[0.07] dark:stroke-white/10" strokeWidth="0.6" strokeDasharray="0.6 3.2" />
        ) : null}
        <circle cx="60" cy="60" r={r} fill="none" className="stroke-ink/[0.07] dark:stroke-white/10" strokeWidth={w} />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          className={cn('transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none', stroke)}
          strokeWidth={w}
          strokeLinecap="round"
          strokeDasharray={c.toFixed(2)}
          strokeDashoffset={(c * (1 - value / 100)).toFixed(2)}
        />
      </svg>
      <div className="relative text-center">
        <span className={cn('block font-serif leading-none tracking-[-0.03em] tabular-nums', num, textTone ?? 'text-ink')}>
          {score}
          <span className="align-top text-[0.5em]">%</span>
        </span>
        {caption ? <span className="mt-1 block px-3 text-xs font-semibold text-ink-muted">{caption}</span> : null}
      </div>
    </div>
  )
}

/** Labelled horizontal meter (role=meter), static width. */
export function Meter({
  label,
  value,
  bar,
  icon,
  valueTone,
  size = 'md',
}: {
  label: ReactNode
  value: number
  bar: string
  icon?: ReactNode
  valueTone?: string
  size?: 'sm' | 'md'
}) {
  return (
    <div className="space-y-2">
      <div className={cn('flex items-center justify-between gap-3', size === 'sm' ? 'text-sm' : 'text-[0.95rem]')}>
        <span className="flex min-w-0 items-center gap-2 font-semibold text-ink [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-muted">
          {icon}
          {label}
        </span>
        <span className={cn('font-serif text-lg leading-none tabular-nums', valueTone ?? 'text-ink')}>{value}%</span>
      </div>
      <div
        className={cn('overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line', size === 'sm' ? 'h-2' : 'h-2.5')}
        role="meter"
        aria-label={typeof label === 'string' ? label : undefined}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <div className={cn('h-full rounded-full', bar)} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

// ---- Tiles and chips ---------------------------------------------------------

/** Round element orb with the glyph (or emoji) for tiles, chips and lists. */
export function SignBadge({
  tint,
  symbol,
  emoji = false,
  size = 'md',
  className,
}: {
  tint: Tint
  symbol: string
  emoji?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
}) {
  const box = { xs: 'size-7', sm: 'size-10', md: 'size-14', lg: 'size-16 sm:size-[4.5rem]' }[size]
  const text = emoji ? { xs: 'text-base', sm: 'text-xl', md: 'text-[1.7rem]', lg: 'text-[2.1rem]' }[size] : { xs: 'text-base', sm: 'text-xl', md: 'text-[1.9rem]', lg: 'text-[2.3rem] sm:text-[2.5rem]' }[size]
  return (
    <span
      aria-hidden
      className={cn(
        'relative grid shrink-0 place-items-center rounded-full shadow-[var(--shadow-card)] ring-1 ring-ink/[0.06] dark:ring-white/10',
        box,
        tint.orb,
        className,
      )}
    >
      <span className={emoji ? cn('leading-none', text) : cn(GLYPH_CLASS, text, tint.text)}>{emoji ? symbol : textGlyph(symbol)}</span>
    </span>
  )
}

/**
 * Sign tile for the overview grids: raised card with the element orb, a large faint glyph
 * watermark, serif name, meta and a footer line; lifts on hover.
 */
export function SignTile({
  href,
  tint,
  symbol,
  emoji = false,
  name,
  nameAs: Name = 'span',
  meta,
  footer,
  className,
}: {
  href: string
  tint: Tint
  symbol: string
  emoji?: boolean
  name?: ReactNode
  nameAs?: 'span' | 'h2' | 'h3'
  meta?: ReactNode
  footer?: ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group relative isolate flex h-full flex-col overflow-hidden p-4 text-ink no-underline transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:transform-none sm:p-6',
        cardClass,
        className,
      )}
    >
      <span aria-hidden className={cn('absolute -right-14 -top-14 -z-10 size-44 rounded-full opacity-60 blur-2xl transition duration-500 group-hover:opacity-90 dark:opacity-40', tint.orb)} />
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute -bottom-6 -right-2 -z-10 leading-none opacity-[0.07] transition duration-500 group-hover:-translate-y-1 group-hover:opacity-[0.12] dark:opacity-[0.1]',
          emoji ? 'text-[6.5rem] grayscale' : cn(GLYPH_CLASS, 'text-[8rem]', tint.text),
        )}
      >
        {emoji ? symbol : textGlyph(symbol)}
      </span>
      <span className="flex items-start justify-between gap-3">
        <SignBadge tint={tint} symbol={symbol} emoji={emoji} size="lg" className="transition duration-300 group-hover:scale-105 motion-reduce:transform-none" />
        <span aria-hidden className="grid size-8 place-items-center rounded-full text-ink-muted ring-1 ring-line transition group-hover:bg-accent group-hover:text-accent-ink group-hover:ring-accent">
          <ArrowUpRight className="size-4" />
        </span>
      </span>
      {name ? <Name className="mt-5 block font-serif text-[1.35rem] font-[450] leading-tight tracking-[-0.01em] text-ink sm:text-[1.6rem]">{name}</Name> : null}
      {meta ? <span className="mt-1.5 block text-sm font-medium text-ink-muted">{meta}</span> : null}
      {footer ? <span className="mt-auto block pt-5">{footer}</span> : null}
    </Link>
  )
}

/** Compact sign tile: orb + name (+ meta) in a raised card (related signs, quick lists). */
export function SignMedallion({
  href,
  tint,
  symbol,
  emoji = false,
  name,
  meta,
  current,
  label,
}: {
  href: string
  tint: Tint
  symbol: string
  emoji?: boolean
  name?: ReactNode
  meta?: ReactNode
  current?: boolean
  label?: string
  /** Kept for callers. */
  size?: 'sm' | 'md'
}) {
  return (
    <Link
      href={href}
      title={label}
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'group flex h-full min-h-11 flex-col items-center gap-2.5 rounded-3xl px-2 py-4 text-center no-underline transition duration-200 hover:-translate-y-0.5 motion-reduce:transform-none',
        current ? 'bg-ink text-surface shadow-[var(--shadow-float)]' : 'bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line hover:shadow-[var(--shadow-float)] hover:ring-accent/40',
      )}
    >
      <SignBadge tint={tint} symbol={symbol} emoji={emoji} size="md" className="transition duration-300 group-hover:scale-105 motion-reduce:transform-none" />
      {name ? <span className={cn('max-w-full truncate text-sm font-semibold', current ? 'text-surface' : 'text-ink group-hover:text-accent')}>{name}</span> : null}
      {meta ? <span className="-mt-1.5 text-[0.72rem] font-medium text-ink-muted">{meta}</span> : null}
    </Link>
  )
}

/** Sign chip (switchers): small orb + name; the current one is an ink pill. */
export function SignChip({
  href,
  tint,
  symbol,
  emoji = false,
  name,
  current,
  label,
}: {
  href: string
  tint: Tint
  symbol: string
  emoji?: boolean
  name: ReactNode
  current?: boolean
  label?: string
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'group inline-flex min-h-12 w-full items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-semibold no-underline transition duration-200 hover:-translate-y-px motion-reduce:transform-none',
        current ? 'bg-ink text-surface shadow-[var(--shadow-float)]' : 'bg-surface-raised text-ink shadow-[var(--shadow-card)] ring-1 ring-line hover:ring-accent/40',
      )}
    >
      <SignBadge tint={tint} symbol={symbol} emoji={emoji} size="sm" className="size-9 shadow-none" />
      <span className="min-w-0 truncate">{name}</span>
    </Link>
  )
}

/** "Learn more →" line used at the bottom of tiles. */
export function TileMore({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
      {children}
      <ArrowRight className="size-4 transition group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden />
    </span>
  )
}

/** Feature list for the `aside` of the ink CtaPanel. */
export function CtaFeatures({ items }: { items: ReactNode[] }) {
  return (
    <ul className="grid gap-3.5 text-[0.98rem] text-white/85">
      {items.map((f, i) => (
        <li key={i} className="flex items-start gap-3">
          <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-uv-200 ring-1 ring-white/15">
            <Check className="size-3.5" />
          </span>
          <span>{f}</span>
        </li>
      ))}
    </ul>
  )
}

// ---- States ------------------------------------------------------------------

const NOTICE_TONES = {
  info: 'bg-accent-soft text-ink ring-accent/20 [&_svg]:text-accent',
  success:
    'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_22%)] ring-[hsl(152_50%_80%)] dark:bg-[hsl(152_50%_45%/0.14)] dark:text-[hsl(150_60%_80%)] dark:ring-[hsl(152_50%_45%/0.3)]',
  warning: 'bg-[hsl(40_100%_93%)] text-[hsl(30_80%_26%)] ring-[hsl(38_80%_80%)] dark:bg-[hsl(40_90%_50%/0.12)] dark:text-sun-200 dark:ring-[hsl(40_90%_50%/0.3)]',
  danger:
    'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_36%)] ring-[hsl(4_70%_85%)] dark:bg-[hsl(4_90%_60%/0.14)] dark:text-[hsl(4_90%_82%)] dark:ring-[hsl(4_90%_60%/0.3)]',
} as const
export type NoticeTone = keyof typeof NOTICE_TONES

export function Notice({ tone = 'info', icon, children, className, role }: { tone?: NoticeTone; icon?: ReactNode; children: ReactNode; className?: string; role?: string }) {
  return (
    <div role={role} className={cn('flex items-start gap-3 rounded-2xl px-4 py-3 text-sm font-medium leading-relaxed ring-1 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0', NOTICE_TONES[tone], className)}>
      {icon}
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/** DESIGN.md empty state: icon tile, optional serif title, one sentence, optional action. */
export function EmptyState({ icon, title, children, action, className }: { icon?: ReactNode; title?: ReactNode; children?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn(emptyWellClass, 'flex flex-col items-center gap-3', className)}>
      {icon ? <IconTile>{icon}</IconTile> : null}
      {title ? <p className="font-serif text-2xl text-ink">{title}</p> : null}
      {children ? <div className="max-w-md text-ink-muted">{children}</div> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}

/** Skeleton line for loading states. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-full bg-surface-sunken motion-reduce:animate-none', className)} />
}
