'use client'

/**
 * Building blocks of the reading result (v1 components/tarot/*): astro synergy, Chinese
 * zodiac, suit distribution chart (inline SVG instead of Recharts), premium teaser and
 * the element-harmony badge. Text variants are picked from the reading's seed, so a
 * re-render never swaps a sentence (v1 picked at random on every render).
 */
import Link from 'next/link'
import { useCallback, useMemo, type ReactNode } from 'react'
import {
  Calendar,
  CircleDot,
  Coins,
  Crown,
  Download,
  Droplets,
  Flame,
  Globe,
  Heart,
  Lightbulb,
  Lock,
  Moon,
  Mountain,
  Scale,
  Sparkles,
  Sun,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { getSynergyProfile, signElements, type SynergyProfile } from '@core/data/astroSynergy'
import { getChineseZodiacByYear, type ChineseElement } from '@core/data/chineseZodiacSigns'
import { ZODIAC_SIGNS, type ZodiacElement } from '@core/data/zodiacSigns'
import type { SuitDistribution } from '@core/utils/cardEnergyAnalysis'
import { getSuitFromId } from '@core/utils/cardEnergyAnalysis'
import type { HarmonyType } from '@core/utils/elementHarmony'
import { getZodiacSignFromDate } from '@core/utils/zodiacCalculator'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { hashSeed, parseIsoDate, pickVariant, SUIT_ICONS, type Suit } from './logic'
import { styles } from './motion'
import { CHINESE_ELEMENT_TONE, TONE, TONE_TEXT, WESTERN_ELEMENT_TONE, type Tone } from './ui'

/** `pick(key)`: one variant of a list key, stable for this reading's seed. */
export function useSeededText(seed: number) {
  const { raw } = useI18n()
  return useCallback(
    (key: string, salt = '') => {
      const value = raw(key)
      if (value === undefined) return key
      return pickVariant(value as string | readonly string[], hashSeed(`${seed}:${key}:${salt}`))
    },
    [raw, seed],
  )
}

export { panel } from './ui'

/** Section header used by every result block: tone tile, serif title, muted subtitle. */
export function BlockHeader({
  icon: Icon,
  tone = 'accent',
  title,
  subtitle,
  id,
  as: Tag = 'h3',
  aside,
}: {
  icon: LucideIcon
  tone?: Tone
  title: ReactNode
  subtitle?: ReactNode
  id?: string
  as?: 'h3' | 'h4'
  aside?: ReactNode
}) {
  return (
    <header className="mb-6 flex items-start gap-4">
      <span aria-hidden className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', TONE[tone])}>
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <Tag id={id} className="font-serif text-2xl font-[450] leading-tight tracking-[-0.01em] text-ink">
          {title}
        </Tag>
        {subtitle ? <p className="mt-1 text-sm leading-relaxed text-ink-muted">{subtitle}</p> : null}
      </div>
      {aside}
    </header>
  )
}

// ---------------------------------------------------------------------------
// Premium teaser (v1 PremiumUpgradeTeaser)
// ---------------------------------------------------------------------------

export function PremiumTeaser({ variant = 'full', pricesHref }: { variant?: 'full' | 'compact'; pricesHref: string }) {
  const { t } = useI18n()
  if (variant === 'compact') {
    return (
      <div className="mx-auto w-full max-w-sm rounded-3xl bg-surface-raised/95 p-5 text-center shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl">
        <span aria-hidden className="mx-auto mb-3 grid size-10 place-items-center rounded-2xl bg-accent-soft text-accent">
          <Lock className="size-4" />
        </span>
        <p className="font-bold text-ink">{t('reading.premiumTeaser.locked')}</p>
        <p className="mb-4 mt-1 text-sm leading-relaxed text-ink-muted">{t('reading.premiumTeaser.lockedReason')}</p>
        <Link href={pricesHref} className={buttonClass('primary', 'md')}>
          {t('reading.premiumTeaser.cta')}
        </Link>
      </div>
    )
  }
  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-surface-raised px-6 py-12 text-center shadow-[var(--shadow-card)] ring-1 ring-line sm:px-10">
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-20 -top-32 -z-10 h-72 opacity-60 blur-2xl" />
      <span className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)]">
        <Crown className="size-8" aria-hidden />
      </span>
      <h3 className="mx-auto max-w-lg font-serif text-3xl text-ink">{t('reading.premiumTeaser.title')}</h3>
      <p className="mx-auto mb-7 mt-3 max-w-md leading-relaxed text-ink-muted">{t('reading.premiumTeaser.description')}</p>
      <ul className="mb-8 flex flex-wrap justify-center gap-2">
        {[
          { icon: Calendar, key: 'reading.premiumTeaser.feature1' },
          { icon: Lightbulb, key: 'reading.premiumTeaser.feature2' },
          { icon: Download, key: 'reading.premiumTeaser.feature3' },
        ].map(({ icon: Icon, key }) => (
          <li key={key} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-surface-raised px-4 text-sm font-semibold text-ink ring-1 ring-line">
            <Icon className="size-4 text-accent" aria-hidden />
            {t(key)}
          </li>
        ))}
      </ul>
      <Link href={pricesHref} className={buttonClass('primary', 'lg')}>
        <Crown className="size-4" aria-hidden />
        {t('reading.premiumTeaser.cta')}
      </Link>
      <p className="mt-4 text-sm text-ink-muted">{t('reading.premiumTeaser.note')}</p>
    </div>
  )
}

/**
 * Stand-in for a paid section that is locked or still being unlocked: its title over grey
 * text lines. The real text is never in the page until the server unlocked the reading.
 */
export function LockedPreview({ title, lines = 4, dark = false }: { title: string; lines?: number; dark?: boolean }) {
  const bar = dark ? 'bg-white/15' : 'bg-ink/10'
  return (
    <section
      className={cn(
        'rounded-3xl px-6 py-7 sm:px-8',
        dark ? 'bg-ink-950 text-white ring-1 ring-white/10' : 'bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line',
      )}
    >
      <p className={cn('mb-5 font-serif text-xl', dark ? 'text-white' : 'text-ink')}>{title}</p>
      <div className="space-y-2.5">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className={cn('block h-3 rounded-full', bar)} style={{ width: `${[96, 88, 92, 70, 84, 60][i % 6]}%` }} />
        ))}
      </div>
    </section>
  )
}

/**
 * A paid block. Locked (free reading): `preview` (default: a LockedPreview with `title`)
 * blurred, with the compact teaser over it (v1 pattern; with `quiet` only a small lock
 * pill). Pending (the unlock request is running): the preview pulsing, no teaser.
 */
export function Locked({
  locked,
  pending = false,
  pricesHref,
  children,
  title,
  preview,
  className,
  quiet = false,
}: {
  locked: boolean
  pending?: boolean
  pricesHref: string
  children: ReactNode
  /** Title shown on the default preview. */
  title?: string
  /** What is shown blurred instead of the content (must hold no paid text). */
  preview?: ReactNode
  className?: string
  quiet?: boolean
}) {
  const { t } = useI18n()
  if (!locked && !pending) return <div className={className}>{children}</div>
  const stand = preview ?? <LockedPreview title={title ?? ''} />
  if (pending) {
    return (
      <div aria-hidden className={cn('animate-pulse', className)}>
        {stand}
      </div>
    )
  }
  return (
    <div className={cn('relative', className)}>
      <div aria-hidden inert className="pointer-events-none select-none opacity-70 blur-[6px] saturate-50">
        {stand}
      </div>
      <div className="absolute inset-0 z-10 flex items-center justify-center p-4">
        {quiet ? (
          <Link
            href={pricesHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-raised/95 px-4 text-sm font-semibold text-ink no-underline shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl transition hover:-translate-y-px hover:ring-accent/40"
          >
            <span aria-hidden className="grid size-7 place-items-center rounded-full bg-accent-soft text-accent">
              <Lock className="size-3.5" />
            </span>
            {t('reading.premiumTeaser.locked')}
          </Link>
        ) : (
          <PremiumTeaser variant="compact" pricesHref={pricesHref} />
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Element harmony badge (v1 ElementHarmonyBadge)
// ---------------------------------------------------------------------------

const HARMONY_STYLE: Record<HarmonyType, { icon: LucideIcon; tone: Tone }> = {
  identical: { icon: Sparkles, tone: 'accent' },
  supportive: { icon: Zap, tone: 'success' },
  neutral: { icon: CircleDot, tone: 'neutral' },
  challenging: { icon: Flame, tone: 'warning' },
}

export function ElementHarmonyBadge({ harmonyType, percentage, size = 'md' }: { harmonyType: HarmonyType; percentage?: number; size?: 'sm' | 'md' | 'lg' }) {
  const { t } = useI18n()
  const { icon: Icon, tone } = HARMONY_STYLE[harmonyType]
  const description = t(`dailyFusion.harmonyDescription.${harmonyType}`)
  return (
    <span className="group relative inline-flex">
      <span
        tabIndex={0}
        aria-describedby={`harmony-${harmonyType}`}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full font-bold transition',
          size === 'sm' ? 'px-2.5 py-1 text-xs' : size === 'lg' ? 'px-4 py-1.5 text-base' : 'px-3 py-1 text-sm',
          TONE[tone],
        )}
      >
        <Icon className={size === 'sm' ? 'size-3' : size === 'lg' ? 'size-5' : 'size-4'} aria-hidden />
        {t(`dailyFusion.harmony.${harmonyType}`)}
        {percentage !== undefined ? <span className="font-semibold opacity-80">({percentage}%)</span> : null}
      </span>
      <Tooltip id={`harmony-${harmonyType}`} placement="top">
        {description}
      </Tooltip>
    </span>
  )
}

/** Lumen tooltip: a small popover shown on hover and keyboard focus of its group. */
export function Tooltip({ id, children, placement = 'top', className }: { id: string; children: ReactNode; placement?: 'top' | 'bottom'; className?: string }) {
  return (
    <span
      id={id}
      role="tooltip"
      className={cn(
        'invisible absolute left-1/2 z-30 w-64 -translate-x-1/2 rounded-2xl bg-ink-950 px-3.5 py-3 text-left text-sm font-medium leading-relaxed text-white opacity-0 shadow-[var(--shadow-float)] ring-1 ring-white/10 transition duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100',
        placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
        className,
      )}
    >
      {children}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Astro synergy (v1 AstroSynergySection)
// ---------------------------------------------------------------------------

const SYNERGY_STYLE: Record<SynergyProfile['dynamic'], { icon: LucideIcon; tone: Tone }> = {
  harmonious: { icon: Heart, tone: 'success' },
  creative_tension: { icon: Zap, tone: 'ember' },
  complementary: { icon: Scale, tone: 'accent' },
  challenging: { icon: Flame, tone: 'warning' },
}

export function AstroSynergySection({ sun, moon, pick }: { sun: string; moon: string; pick: (key: string) => string }) {
  const { t } = useI18n()
  const profile = getSynergyProfile(sun, moon)
  if (!profile) return null
  const sunElement = signElements[sun] as ZodiacElement
  const moonElement = signElements[moon] as ZodiacElement
  const style = SYNERGY_STYLE[profile.dynamic]
  const Icon = style.icon

  return (
    <section className="rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7" aria-labelledby="astro-synergy-title">
      <BlockHeader icon={Sparkles} tone={style.tone} id="astro-synergy-title" title={t('astroSynergy.title')} subtitle={t('astroSynergy.subtitle')} />
      <div className="mb-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
        <SignChip icon={Sun} label={t('astroSynergy.sunLabel')} name={t(`zodiac.${sun}`)} tone={WESTERN_ELEMENT_TONE[sunElement]} />
        <span className={cn('mx-auto grid size-10 shrink-0 place-items-center rounded-full sm:mx-0', TONE[style.tone])}>
          <Icon className="size-5" aria-hidden />
        </span>
        <SignChip icon={Moon} label={t('astroSynergy.moonLabel')} name={t(`zodiac.${moon}`)} tone={WESTERN_ELEMENT_TONE[moonElement]} />
      </div>
      <div className="space-y-3">
        <div className="rounded-2xl bg-surface-sunken p-4">
          <p className={cn('mb-1.5 text-xs font-bold uppercase tracking-[0.14em]', TONE_TEXT[style.tone])}>{t('astroSynergy.dynamicLabel')}</p>
          <p className="mb-1 font-semibold text-ink">{t(`astroSynergy.dynamic.${profile.dynamic}`)}</p>
          <p className="text-sm leading-relaxed text-ink-muted">{pick(`astroSynergy.dynamicDesc.${profile.dynamic}`)}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {[sunElement, moonElement].map((element, i) => (
            <div key={i} className="rounded-2xl bg-surface-sunken p-4">
              <p className={cn('mb-1.5 inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold', TONE[WESTERN_ELEMENT_TONE[element]])}>
                {t(`astroSynergy.element.${element}`)}
              </p>
              <p className="text-sm leading-relaxed text-ink">{t(`astroSynergy.elementInfluence.${element}`)}</p>
            </div>
          ))}
        </div>
        <div className="rounded-2xl bg-accent-soft p-4">
          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-accent">{t('astroSynergy.tarotInfluenceLabel')}</p>
          <p className="text-sm leading-relaxed text-ink">{pick(`astroSynergy.tarotInfluence.${profile.dynamic}`)}</p>
        </div>
      </div>
    </section>
  )
}

function SignChip({ icon: Icon, label, name, tone }: { icon: LucideIcon; label: string; name: string; tone: Tone }) {
  return (
    <div className="flex flex-1 items-center gap-3 rounded-2xl bg-surface-sunken px-4 py-3 sm:max-w-60">
      <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-full', TONE[tone])}>
        <Icon className="size-4" />
      </span>
      <div>
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">{label}</p>
        <p className="font-serif text-lg leading-tight text-ink">{name}</p>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Chinese zodiac (v1 ChineseZodiacSection)
// ---------------------------------------------------------------------------

const SUIT_TO_CHINESE: Partial<Record<Suit, ChineseElement>> = { wands: 'fire', cups: 'water', swords: 'metal', pentacles: 'earth' }
const CHINESE_ICONS: Record<ChineseElement, LucideIcon> = { fire: Flame, water: Droplets, wood: Wind, metal: Coins, earth: Mountain }
export const ELEMENT_CYCLE: Record<ChineseElement, { supports: ChineseElement; weakens: ChineseElement }> = {
  wood: { supports: 'fire', weakens: 'earth' },
  fire: { supports: 'earth', weakens: 'metal' },
  earth: { supports: 'metal', weakens: 'water' },
  metal: { supports: 'water', weakens: 'wood' },
  water: { supports: 'wood', weakens: 'fire' },
}
const WESTERN_TO_CHINESE: Record<ZodiacElement, ChineseElement> = { fire: 'fire', earth: 'earth', air: 'metal', water: 'water' }

type EastWest = 'identical' | 'productive' | 'neutral' | 'conflicting'
type CardSynergy = 'same' | 'supports' | 'supported' | 'weakens' | 'weakened'

export function eastWestHarmony(western: ZodiacElement, chinese: ChineseElement): EastWest {
  const mapped = WESTERN_TO_CHINESE[western]
  if (mapped === chinese) return 'identical'
  if (ELEMENT_CYCLE[mapped].supports === chinese || ELEMENT_CYCLE[chinese].supports === mapped) return 'productive'
  if (ELEMENT_CYCLE[mapped].weakens === chinese || ELEMENT_CYCLE[chinese].weakens === mapped) return 'conflicting'
  return 'neutral'
}

/** Dominant card element (≥ 40 % of the minor arcana) and how it relates to the sign's element. */
export function cardElementSynergy(userElement: ChineseElement, cardIds: number[]): { dominant: ChineseElement | null; synergy: CardSynergy | null } {
  const counts: Record<ChineseElement, number> = { fire: 0, water: 0, wood: 0, metal: 0, earth: 0 }
  for (const id of cardIds) {
    const element = SUIT_TO_CHINESE[(getSuitFromId(id) ?? 'major') as Suit]
    if (element) counts[element]++
  }
  let dominant: ChineseElement | null = null
  let max = 0
  for (const [element, count] of Object.entries(counts) as [ChineseElement, number][]) {
    if (count > max) {
      max = count
      dominant = element
    }
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  if (total === 0 || max < total * 0.4) dominant = null
  let synergy: CardSynergy | null = null
  if (dominant) {
    if (dominant === userElement) synergy = 'same'
    else if (ELEMENT_CYCLE[userElement].supports === dominant) synergy = 'supports'
    else if (ELEMENT_CYCLE[dominant].supports === userElement) synergy = 'supported'
    else if (ELEMENT_CYCLE[userElement].weakens === dominant) synergy = 'weakens'
    else if (ELEMENT_CYCLE[dominant].weakens === userElement) synergy = 'weakened'
  }
  return { dominant, synergy }
}

const EAST_WEST_STYLE: Record<EastWest, { tone: Tone; symbol: string }> = {
  identical: { tone: 'accent', symbol: '☯' },
  productive: { tone: 'success', symbol: '⇄' },
  conflicting: { tone: 'danger', symbol: '⊘' },
  neutral: { tone: 'neutral', symbol: '○' },
}

const SYNERGY_MESSAGE: Record<CardSynergy, { tone: Tone; symbol: string }> = {
  same: { tone: 'success', symbol: '=' },
  supports: { tone: 'accent', symbol: '→' },
  supported: { tone: 'accent', symbol: '←' },
  weakens: { tone: 'warning', symbol: '⊗' },
  weakened: { tone: 'danger', symbol: '⊘' },
}

export function ChineseZodiacSection({ birthDate, cardIds, pick }: { birthDate: string; cardIds: number[]; pick: (key: string) => string }) {
  const { t } = useI18n()
  const parsed = parseIsoDate(birthDate)
  if (!parsed) return null
  const chinese = getChineseZodiacByYear(parsed.year)
  const western = ZODIAC_SIGNS.find((s) => s.key === getZodiacSignFromDate(new Date(parsed.year, parsed.month - 1, parsed.day)))
  const tone = CHINESE_ELEMENT_TONE[chinese.element]
  const UserIcon = CHINESE_ICONS[chinese.element]
  const { dominant, synergy } = cardElementSynergy(chinese.element, cardIds)
  const eastWest = western ? eastWestHarmony(western.element, chinese.element) : null
  const ew = eastWest ? EAST_WEST_STYLE[eastWest] : null
  const DominantIcon = dominant ? CHINESE_ICONS[dominant] : null
  const message = synergy ? SYNERGY_MESSAGE[synergy] : null

  return (
    <section className="rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7" aria-labelledby="chinese-zodiac-title">
      <header className="mb-6 flex items-start gap-4">
        <span aria-hidden className={cn('grid size-11 shrink-0 place-items-center rounded-2xl text-2xl', TONE[tone])}>
          {chinese.emoji}
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <h3 id="chinese-zodiac-title" className="font-serif text-2xl font-[450] leading-tight tracking-[-0.01em] text-ink">
            {t('chineseZodiacSection.title')}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">{t('chineseZodiacSection.subtitle')}</p>
        </div>
        <span className="shrink-0 rounded-full bg-surface-sunken px-2.5 py-1 text-xs font-bold text-ink-muted">
          ☯ {chinese.yinYang === 'yin' ? t('chineseZodiac.yin') : t('chineseZodiac.yang')}
        </span>
      </header>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl bg-surface-sunken px-4 py-3">
          <span className="text-3xl" aria-hidden>
            {chinese.emoji}
          </span>
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">{t('chineseZodiacSection.yourSign')}</p>
            <p className="font-serif text-xl leading-tight text-ink">{t(`chineseZodiac.${chinese.key}`)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-surface-sunken px-4 py-3">
          <span aria-hidden className={cn('grid size-9 place-items-center rounded-full', TONE[tone])}>
            <UserIcon className="size-4" />
          </span>
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">{t('chineseZodiacSection.element')}</p>
            <p className="font-semibold text-ink">{t(`chineseZodiacSection.elements.${chinese.element}`)}</p>
          </div>
        </div>
      </div>
      <div className="mb-4 rounded-2xl bg-accent-soft p-4">
        <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-accent">{t('chineseZodiacSection.impulseLabel')}</p>
        <p className="text-sm leading-relaxed text-ink">{pick(`legung.result.chineseZodiac.${chinese.key}`)}</p>
      </div>
      {eastWest && ew && western ? (
        <div className="mb-4 rounded-2xl bg-surface-sunken p-4">
          <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
            <Globe className="size-4" aria-hidden />
            {t('chineseZodiacSection.eastWest.title')}
          </p>
          <div className="mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="flex flex-col items-center gap-1 text-center">
              <span className="text-2xl text-ink" aria-hidden>
                {western.symbol}
              </span>
              <span className="text-sm font-semibold text-ink">{t(`zodiac.${western.key}`)}</span>
              <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[11px] font-semibold text-ink-muted ring-1 ring-line">
                {t(`chineseZodiacSection.elements.${WESTERN_TO_CHINESE[western.element]}`)}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span aria-hidden className={cn('grid size-10 place-items-center rounded-full text-lg', TONE[ew.tone])}>
                {ew.symbol}
              </span>
              <span className={cn('text-[11px] font-bold', TONE_TEXT[ew.tone])}>{t(`chineseZodiacSection.eastWest.types.${eastWest}`)}</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center">
              <span className="text-2xl" aria-hidden>
                {chinese.emoji}
              </span>
              <span className="text-sm font-semibold text-ink">{t(`chineseZodiac.${chinese.key}`)}</span>
              <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[11px] font-semibold text-ink-muted ring-1 ring-line">
                {t(`chineseZodiacSection.elements.${chinese.element}`)}
              </span>
            </div>
          </div>
          <p className="text-center text-sm leading-relaxed text-ink-muted">{t(`chineseZodiacSection.eastWest.messages.${eastWest}`)}</p>
        </div>
      ) : null}
      {message && synergy && dominant && DominantIcon ? (
        <div className="rounded-2xl bg-surface-sunken p-4">
          <p className={cn('mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]', TONE_TEXT[message.tone])}>
            <Sparkles className="size-4" aria-hidden />
            {t('chineseZodiacSection.elementSynergy.title')}
          </p>
          <p className="mb-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-raised px-3 py-1 ring-1 ring-line">
              <UserIcon className={cn('size-4', TONE_TEXT[tone])} aria-hidden />
              {t(`chineseZodiacSection.elements.${chinese.element}`)}
            </span>
            <span aria-hidden className={cn('grid size-7 place-items-center rounded-full text-sm', TONE[message.tone])}>
              {message.symbol}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-raised px-3 py-1 ring-1 ring-line">
              <DominantIcon className={cn('size-4', TONE_TEXT[CHINESE_ELEMENT_TONE[dominant]])} aria-hidden />
              {t(`chineseZodiacSection.elements.${dominant}`)}
            </span>
          </p>
          <p className="text-sm leading-relaxed text-ink-muted">{t(`chineseZodiacSection.elementSynergy.${synergy}`)}</p>
        </div>
      ) : null}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Suit distribution (v1 SuitDistributionPieChart + bars), inline SVG
// ---------------------------------------------------------------------------

const SUIT_ORDER: Suit[] = ['major', 'wands', 'cups', 'swords', 'pentacles']
/** Chart colours from the Lumen palette (CSS variables, both themes). */
const SUIT_FILL: Record<Suit, string> = {
  major: 'var(--color-uv-600)',
  wands: 'var(--color-ember-500)',
  cups: 'var(--color-uv-300)',
  swords: 'var(--color-ink-400)',
  pentacles: 'var(--color-sun-400)',
}

export function SuitDistributionChart({ distribution, totalCards }: { distribution: SuitDistribution; totalCards: number }) {
  const { t } = useI18n()
  const data = useMemo(
    () => SUIT_ORDER.map((key) => ({ key, value: distribution[key], name: t(`legung.suit.${key}`) })).filter((d) => d.value > 0),
    [distribution, t],
  )
  if (!data.length) return null
  const dominant = data.reduce((a, b) => (a.value >= b.value ? a : b))
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const radius = 58
  const circumference = 2 * Math.PI * radius
  const gap = data.length > 1 ? (4 / 360) * circumference : 0
  const offsets = data.map((_, i) => data.slice(0, i).reduce((sum, d) => sum + (d.value / total) * circumference, 0))
  const unit = (n: number) => (n === 1 ? t('legung.pieChart.card') : t('reading.cardCount'))

  return (
    <div className="grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
      <figure className="mx-auto">
        <div className="relative">
          <svg viewBox="0 0 160 160" className="mx-auto size-52" role="img" aria-label={data.map((d) => `${d.name}: ${d.value}`).join(', ')}>
            <circle cx="80" cy="80" r={radius} fill="none" stroke="var(--surface-sunken)" strokeWidth="18" />
            {data.map((d, i) => {
              const dash = Math.max((d.value / total) * circumference - gap, 0.5)
              return (
                <circle
                  key={d.key}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={SUIT_FILL[d.key]}
                  strokeWidth="18"
                  strokeLinecap="butt"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offsets[i]}
                  transform="rotate(-90 80 80)"
                  className={cn(styles.pie, 'hover:opacity-80')}
                >
                  <title>{`${d.name}: ${d.value} ${unit(d.value)} (${Math.round((d.value / totalCards) * 100)}%)`}</title>
                </circle>
              )
            })}
          </svg>
          <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl">{SUIT_ICONS[dominant.key]}</span>
            <span className="mt-1 max-w-[84px] font-serif text-sm leading-tight text-ink">{dominant.name}</span>
          </div>
        </div>
      </figure>
      <ul className="space-y-4">
        {data.map((d) => (
          <li key={d.key}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2 font-semibold text-ink">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: SUIT_FILL[d.key] }} aria-hidden />
                <span aria-hidden>{SUIT_ICONS[d.key]}</span>
                {d.name}
              </span>
              <span className="tabular-nums text-ink-muted">
                <span className="font-bold text-ink">{d.value}</span> · {Math.round((d.value / totalCards) * 100)}%
              </span>
            </div>
            <span className="block h-2 overflow-hidden rounded-full bg-surface-sunken">
              <span
                className="block h-full rounded-full transition-[width] duration-500"
                style={{ width: `${(d.value / totalCards) * 100}%`, backgroundColor: SUIT_FILL[d.key] }}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
