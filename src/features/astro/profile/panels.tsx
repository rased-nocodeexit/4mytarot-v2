'use client'

/**
 * Result panels of the astro profile, ported from v1 components/astro/*:
 * ElementBalance, SunMoonCompatibility, AscendantSelector, PersonalityInsights,
 * StrengthsWeaknesses, RelationshipProfile and CareerGuidance. CSS transitions instead of
 * framer-motion; the premium teasers link to the prices page.
 */
import { useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  ChevronDown,
  Briefcase,
  Droplets,
  Flame,
  Heart,
  HelpCircle,
  Lightbulb,
  Lock,
  Moon,
  Mountain,
  RefreshCw,
  Scale,
  Sparkles,
  Star,
  Stars,
  Sun,
  Sunrise,
  TrendingUp,
  Users,
  Wind,
  Zap,
} from 'lucide-react'
import { getSynergyProfile, signElements, type SynergyProfile } from '@core/data/astroSynergy'
import { ZODIAC_SIGNS, getZodiacSign, type ZodiacElement } from '@core/data/zodiacSigns'
import type { AstroChartStrength, AstroChartWeakness, AstroChartAnalysis } from '@core/types/personalContent'
import { useI18n } from '@/i18n/client'
import { Glyph, ScoreGauge, fieldClass, textGlyph } from '../lumen'
import { WESTERN_TINTS, scoreTone, type Tint } from '../zodiac/tints'
import { cn } from '@/ui/cn'
import { Button, buttonClass } from '@/ui/primitives'
import {
  ASCENDANT_TEXTS,
  CAREER_TEXTS,
  ELEMENT_BALANCE_TITLE,
  ELEMENT_INTERPRETATIONS,
  ELEMENT_LABELS,
  INSIGHTS_TEXTS,
  RELATIONSHIP_TEXTS,
  STRENGTHS_TEXTS,
  pick,
  type TextPanelTexts,
} from './texts'

export const panelClass = 'rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-8'

const TITLE_TONES = {
  accent: 'bg-accent-soft text-accent',
  sage: 'bg-[hsl(150_45%_93%)] text-[hsl(155_60%_26%)] dark:bg-[hsl(155_30%_12%)] dark:text-[hsl(150_55%_72%)]',
  sun: 'bg-[hsl(40_100%_93%)] text-[hsl(30_85%_30%)] dark:bg-[hsl(34_40%_14%)] dark:text-sun-300',
  ember: 'bg-[hsl(14_100%_95%)] text-[hsl(10_72%_40%)] dark:bg-[hsl(12_38%_14%)] dark:text-ember-300',
  sky: 'bg-[hsl(205_90%_94%)] text-[hsl(208_75%_33%)] dark:bg-[hsl(210_40%_13%)] dark:text-[hsl(200_90%_78%)]',
  muted: 'bg-surface-sunken text-ink-muted',
} as const
type TitleTone = keyof typeof TITLE_TONES

function PanelTitle({ icon, children, tone = 'accent', className }: { icon: ReactNode; children: ReactNode; tone?: TitleTone; className?: string }) {
  return (
    <h3 className={cn('flex items-center gap-3 font-[450] tracking-[-0.01em] text-[1.3rem] leading-tight text-ink sm:text-[1.5rem]', tone === 'muted' && 'text-ink-muted', className)}>
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-5', TITLE_TONES[tone])}>{icon}</span>
      {children}
    </h3>
  )
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-full bg-surface-sunken motion-reduce:animate-none', className)} />
}

// ---- Sign select (native, accessible) ------------------------------------

export function SignSelect({
  id,
  value,
  onChange,
  emptyLabel,
  disabled,
  withElement,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  emptyLabel: string
  disabled?: boolean
  /** v1 showed the element next to each sign in the sun/moon selects. */
  withElement?: boolean
}) {
  const { t } = useI18n()
  const selected = value ? getZodiacSign(value) : undefined
  const tint = selected ? WESTERN_TINTS[selected.element] : undefined
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldClass, 'h-13 cursor-pointer appearance-none pr-11 font-serif text-lg', tint && tint.panel)}
      >
        <option value="">{emptyLabel}</option>
        {ZODIAC_SIGNS.map((sign) => (
          <option key={sign.key} value={sign.key}>
            {textGlyph(sign.symbol)} {t(`zodiac.${sign.key}`)}
            {withElement ? ` · ${t(`moonSignsPage.element.${sign.element}`)}` : ''}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
    </div>
  )
}

// ---- ElementBalance ------------------------------------------------------

const ELEMENT_ICONS: Record<ZodiacElement, typeof Flame> = { fire: Flame, earth: Mountain, air: Wind, water: Droplets }

/** Weighted element share: Sun 50, Moon 35, Ascendant 15, normalised to 100 % (v1). */
export function elementDistribution(sunSign: string, moonSign: string, risingSign?: string): Record<ZodiacElement, number> {
  const weights = { sun: 50, moon: 35, rising: 15 }
  const distribution: Record<ZodiacElement, number> = { fire: 0, earth: 0, air: 0, water: 0 }
  const element = (key: string) => ZODIAC_SIGNS.find((s) => s.key === key)?.element ?? null
  const sun = element(sunSign)
  const moon = element(moonSign)
  const rising = risingSign ? element(risingSign) : null
  if (sun) distribution[sun] += weights.sun
  if (moon) distribution[moon] += weights.moon
  if (rising) distribution[rising] += weights.rising
  const total = Object.values(distribution).reduce((a, b) => a + b, 0)
  if (total > 0) {
    for (const key of Object.keys(distribution) as ZodiacElement[]) {
      distribution[key] = Math.round((distribution[key] / total) * 100)
    }
  }
  return distribution
}

export function ElementBalance({ sunSign, moonSign, risingSign }: { sunSign: string; moonSign: string; risingSign?: string }) {
  const { locale } = useI18n()
  const distribution = useMemo(() => elementDistribution(sunSign, moonSign, risingSign), [sunSign, moonSign, risingSign])
  const sorted = (Object.entries(distribution) as [ZodiacElement, number][]).sort((a, b) => b[1] - a[1])
  const labels = pick(ELEMENT_LABELS, locale)
  const dominant = sorted[0][0]

  return (
    <section className={panelClass} aria-labelledby="element-balance-title">
      <h3 id="element-balance-title" className="flex items-center gap-3 font-[450] tracking-[-0.01em] text-[1.3rem] leading-tight text-ink sm:text-[1.5rem]">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
          <Zap className="size-5" aria-hidden />
        </span>
        {pick(ELEMENT_BALANCE_TITLE, locale)}
      </h3>
      <div aria-hidden className="mt-6 flex h-3 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line">
        {sorted
          .filter(([, p]) => p > 0)
          .map(([element, p]) => (
            <span key={element} className={cn('h-full first:rounded-l-full last:rounded-r-full', WESTERN_TINTS[element].bar)} style={{ width: `${p}%` }} />
          ))}
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-3">
        {sorted.map(([element, percentage]) => {
          const Icon = ELEMENT_ICONS[element]
          const tint = WESTERN_TINTS[element]
          return (
            <li key={element} className={cn('rounded-2xl p-3.5 ring-1', tint.panel, percentage === 0 && 'opacity-60')}>
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className={cn('flex items-center gap-2 font-bold', tint.text)}>
                  <Icon className="size-4" aria-hidden />
                  {labels[element]}
                </span>
                <span className="font-serif text-xl tabular-nums text-ink">{percentage}%</span>
              </div>
              <div
                className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-surface-raised/80 dark:bg-white/10"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percentage}
                aria-label={labels[element]}
              >
                <div className={cn('h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none', tint.bar)} style={{ width: `${percentage}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
      <p className={cn('mt-6 rounded-2xl bg-surface-sunken/70 p-4 text-sm font-medium leading-relaxed ring-1 ring-line', WESTERN_TINTS[dominant].text)}>
        {pick(ELEMENT_INTERPRETATIONS, locale)[dominant]}
      </p>
    </section>
  )
}

// ---- SunMoonCompatibility ------------------------------------------------

const DYNAMIC_STYLE: Record<SynergyProfile['dynamic'], { tone: TitleTone; icon: typeof Heart; score: number; label: string }> = {
  harmonious: { tone: 'sage', icon: Heart, score: 95, label: 'scoreExcellent' },
  complementary: { tone: 'accent', icon: Scale, score: 80, label: 'scoreGood' },
  creative_tension: { tone: 'sun', icon: Zap, score: 65, label: 'scoreModerate' },
  challenging: { tone: 'ember', icon: Flame, score: 50, label: 'scoreChallenging' },
}

export function SunMoonCompatibility({ sunSignKey, moonSignKey }: { sunSignKey: string; moonSignKey: string }) {
  const { t, raw } = useI18n()
  const profile = getSynergyProfile(sunSignKey, moonSignKey)
  const sunSign = getZodiacSign(sunSignKey)
  const moonSign = getZodiacSign(moonSignKey)
  // v1 locked in a random variant of the list texts on mount. This panel only renders after
  // the account has loaded (never on the server), so a per-mount seed cannot mismatch.
  const [seed] = useState(() => Math.random())
  const variantOf = (key: string) => {
    const v = raw(key)
    return Array.isArray(v) ? Math.floor(seed * v.length) : 0
  }

  if (!profile || !sunSign || !moonSign) return null
  const sunElement = signElements[sunSignKey]
  const moonElement = signElements[moonSignKey]
  const sunTint = WESTERN_TINTS[sunElement]
  const moonTint = WESTERN_TINTS[moonElement]
  const style = DYNAMIC_STYLE[profile.dynamic]
  const tone = scoreTone(style.score)
  const DynamicIcon = style.icon

  const signBox = (key: string, symbol: string, tint: Tint, icon: ReactNode, label: string) => (
    <div className={cn('flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-3xl p-4 text-center ring-1', tint.panel)}>
      <span className="flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-muted [&_svg]:size-3.5">
        {icon}
        {label}
      </span>
      <Glyph symbol={symbol} className={cn('my-1 text-4xl', tint.text)} />
      <span className="font-serif text-lg text-ink">{t(`zodiac.${key}`)}</span>
    </div>
  )

  return (
    <section className={panelClass} aria-labelledby="sun-moon-title">
      <h3 id="sun-moon-title" className="flex items-center gap-3 font-[450] tracking-[-0.01em] text-[1.3rem] leading-tight text-ink sm:text-[1.5rem]">
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', TITLE_TONES[style.tone])}>
          <Stars className="size-5" aria-hidden />
        </span>
        {t('astroProfile.compatibility.title')}
      </h3>

      <div className="space-y-5 pt-6">
        <div className="flex items-center gap-2 sm:gap-3">
          {signBox(sunSignKey, sunSign.symbol, sunTint, <Sun aria-hidden />, t('astroProfile.sunSign'))}
          <span className={cn('grid size-10 shrink-0 place-items-center rounded-full shadow-[var(--shadow-card)]', TITLE_TONES[style.tone])}>
            <DynamicIcon className="size-5" aria-hidden />
          </span>
          {signBox(moonSignKey, moonSign.symbol, moonTint, <Moon aria-hidden />, t('astroProfile.moonSign'))}
        </div>

        <div className="flex items-center gap-4 rounded-3xl bg-surface-sunken/70 p-4 ring-1 ring-line">
          <div role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={style.score} aria-label={t('astroProfile.compatibility.scoreLabel')}>
            <ScoreGauge score={style.score} stroke={tone.stroke} textTone={tone.text} size="sm" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink-muted">{t('astroProfile.compatibility.scoreLabel')}</p>
            <p className={cn('mt-0.5 font-serif text-lg', tone.text)}>{t(`astroProfile.compatibility.${style.label}`)}</p>
          </div>
        </div>

        <div className="rounded-3xl bg-surface-sunken/70 p-5 ring-1 ring-line">
          <p className="mb-1 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-accent">{t('astroSynergy.dynamicLabel')}</p>
          <p className="mb-2 font-serif text-xl text-ink">{t(`astroSynergy.dynamic.${profile.dynamic}`)}</p>
          <p className="text-sm leading-relaxed text-ink-muted">{t(`astroSynergy.dynamicDesc.${profile.dynamic}`, undefined, variantOf(`astroSynergy.dynamicDesc.${profile.dynamic}`))}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { element: sunElement, tint: sunTint, Icon: Sun },
            { element: moonElement, tint: moonTint, Icon: Moon },
          ].map(({ element, tint, Icon }, i) => (
            <div key={i} className={cn('rounded-2xl p-4 ring-1', tint.panel)}>
              <p className={cn('mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em]', tint.text)}>
                <Icon className="size-4" aria-hidden />
                {t(`astroSynergy.element.${element}`)}
              </p>
              <p className="text-sm leading-relaxed text-ink">{t(`astroSynergy.elementInfluence.${element}`)}</p>
            </div>
          ))}
        </div>

        <div className="relative isolate overflow-hidden rounded-3xl bg-ink-950 dark:ring-1 dark:ring-white/10 p-5 text-white">
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 -z-10 size-56 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.5),transparent)] blur-2xl" />
          <p className="mb-3 flex items-center gap-2 text-sm font-bold text-uv-200">
            <Sparkles className="size-4" aria-hidden />
            {t('astroProfile.compatibility.analysisTitle')}
          </p>
          <p className="mb-4 text-sm leading-relaxed text-white/85">{t(`astroProfile.compatibility.analysis.${sunElement}_${moonElement}`)}</p>
          <div className="border-t border-white/10 pt-4">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-ember-300">{t('astroProfile.compatibility.tarotTip')}</p>
            <p className="text-sm leading-relaxed text-white/75">{t(`astroSynergy.tarotInfluence.${profile.dynamic}`, undefined, variantOf(`astroSynergy.tarotInfluence.${profile.dynamic}`))}</p>
          </div>
        </div>

        <dl className="grid gap-3 sm:grid-cols-3">
          {(['strength', 'challenge', 'advice'] as const).map((k) => (
            <div key={k} className="rounded-2xl bg-surface-sunken/70 p-4 text-center ring-1 ring-line">
              <dt className="mb-1 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ink-muted">{t(`astroProfile.compatibility.${k}`)}</dt>
              <dd className="text-sm font-semibold text-ink">{t(`astroProfile.compatibility.${k}.${profile.dynamic}`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

// ---- AscendantSelector ---------------------------------------------------

export function AscendantSelector({
  value,
  onChange,
  disabled,
  birthPlace,
  birthTime,
}: {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  birthPlace?: string
  birthTime?: string
}) {
  const { locale } = useI18n()
  const l = pick(ASCENDANT_TEXTS, locale)
  const isMissingData = !birthTime || !birthPlace
  return (
    <section className={panelClass} aria-labelledby="ascendant-title">
      <div className="flex items-start justify-between gap-3">
        <h3 id="ascendant-title" className="flex items-center gap-3 font-[450] tracking-[-0.01em] text-[1.3rem] leading-tight text-ink sm:text-[1.5rem]">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[hsl(14_100%_95%)] text-[hsl(10_72%_40%)] dark:bg-[hsl(12_38%_14%)] dark:text-ember-300"><Sunrise className="size-5" aria-hidden /></span>
          {l.title}
        </h3>
        <details className="group relative">
          <summary className="grid size-11 cursor-pointer list-none place-items-center rounded-full bg-surface-sunken text-ink-muted ring-1 ring-line transition hover:text-accent [&::-webkit-details-marker]:hidden">
            <HelpCircle className="size-4" aria-hidden />
            <span className="sr-only">{l.title}: ?</span>
          </summary>
          <p className="absolute right-0 z-10 mt-2 w-72 max-w-[80vw] rounded-3xl bg-surface-raised p-4 text-sm leading-relaxed text-ink shadow-[var(--shadow-float)] ring-1 ring-line">{l.hint}</p>
        </details>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">{l.description}</p>
      {isMissingData ? (
        <p className="mt-4 rounded-2xl bg-[hsl(40_100%_93%)] px-4 py-3 text-xs font-medium text-[hsl(30_80%_26%)] ring-1 ring-[hsl(38_80%_80%)] dark:bg-[hsl(40_90%_50%/0.12)] dark:text-sun-200 dark:ring-[hsl(40_90%_50%/0.3)]">{l.missingData}</p>
      ) : null}
      {birthPlace ? (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-sunken px-3 py-1 text-xs font-semibold text-ink-muted ring-1 ring-line">
          <span aria-hidden>📍</span>
          <span>{birthPlace}</span>
        </p>
      ) : null}
      <label htmlFor="ascendant-select" className="sr-only">
        {l.placeholder}
      </label>
      <div className="mt-4">
        <SignSelect id="ascendant-select" value={value} onChange={onChange} emptyLabel={l.unknown} disabled={disabled} />
      </div>
    </section>
  )
}

// ---- Premium teaser (shared by the analysis tabs) ------------------------

function PremiumTeaser({ text, cta, pricesHref }: { text: string; cta: string; pricesHref: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-3xl border border-dashed border-line bg-surface/60 px-6 py-10 text-center">
      <span className="mb-3 grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent"><Lock className="size-5" aria-hidden /></span>
      <p className="mb-4 max-w-md text-ink-muted">{text}</p>
      <Link href={pricesHref} className={buttonClass('primary')}>
        {cta}
      </Link>
    </div>
  )
}

// ---- PersonalityInsights -------------------------------------------------

export function PersonalityInsights({
  analysis,
  isLoading,
  isGenerating,
  isPremium,
  onGenerate,
  hasRequiredSigns,
  pricesHref,
}: {
  analysis: AstroChartAnalysis | null
  isLoading: boolean
  isGenerating: boolean
  isPremium: boolean
  onGenerate: () => void
  hasRequiredSigns: boolean
  pricesHref: string
}) {
  const { locale } = useI18n()
  const tx = pick(INSIGHTS_TEXTS, locale)
  const title = (muted = false) => (
    <PanelTitle icon={<Sparkles aria-hidden />} tone={muted ? 'muted' : 'accent'}>
      {tx.title}
    </PanelTitle>
  )

  if (isLoading) {
    return (
      <section className={panelClass} aria-busy="true">
        {title()}
        <div className="mt-5 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </section>
    )
  }
  if (!hasRequiredSigns) {
    return (
      <section className={cn(panelClass, 'border border-dashed border-line bg-surface/60 shadow-none ring-0')}>
        {title(true)}
        <p className="py-4 text-center text-ink-muted">{tx.noSigns}</p>
      </section>
    )
  }
  if (!isPremium) {
    return (
      <section className={cn(panelClass, 'relative overflow-hidden')}>
        {title()}
        <div className="relative mt-4">
          <p className="pointer-events-none select-none text-sm leading-relaxed opacity-60 blur-sm" aria-hidden>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
            minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </p>
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-surface-raised via-surface-raised/85 to-surface-raised/30 px-4 text-center">
            <span className="mb-3 grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent"><Lock className="size-5" aria-hidden /></span>
            <p className="mb-4 text-sm text-ink-muted">{tx.premiumTeaser}</p>
            <Link href={pricesHref} className={buttonClass('primary')}>
              {tx.premiumCta}
            </Link>
          </div>
        </div>
      </section>
    )
  }
  if (!analysis) {
    return (
      <section className={panelClass}>
        {title()}
        <div className="flex flex-col items-center py-8">
          <Button size="lg" onClick={onGenerate} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <RefreshCw className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                {tx.generating}
              </>
            ) : (
              <>
                <Sparkles className="size-4" aria-hidden />
                {tx.generateBtn}
              </>
            )}
          </Button>
        </div>
      </section>
    )
  }
  return (
    <section className={panelClass}>
      <div className="flex items-center justify-between gap-3">
        {title()}
        <Button variant="ghost" size="sm" onClick={onGenerate} disabled={isGenerating} aria-label={tx.regenerateBtn}>
          <RefreshCw className={cn('size-4', isGenerating && 'animate-spin motion-reduce:animate-none')} aria-hidden />
          <span className="hidden sm:inline">{tx.regenerateBtn}</span>
        </Button>
      </div>
      <p className="mt-5 whitespace-pre-line text-[1.05rem] leading-[1.8] text-ink/90">{analysis.personalityAnalysis}</p>
    </section>
  )
}

// ---- StrengthsWeaknesses -------------------------------------------------

export function StrengthsWeaknesses({
  strengths,
  weaknesses,
  isLoading,
  isPremium,
  hasAnalysis,
  pricesHref,
}: {
  strengths: AstroChartStrength[] | null
  weaknesses: AstroChartWeakness[] | null
  isLoading: boolean
  isPremium: boolean
  hasAnalysis: boolean
  pricesHref: string
}) {
  const { locale } = useI18n()
  const tx = pick(STRENGTHS_TEXTS, locale)

  if (isLoading) {
    return (
      <div className="grid gap-5 md:grid-cols-2" aria-busy="true">
        {[0, 1].map((col) => (
          <div key={col} className={panelClass}>
            <Skeleton className="h-6 w-32" />
            <div className="mt-5 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-full" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }
  if (!isPremium) {
    return (
      <section className={panelClass}>
        <PremiumTeaser text={tx.premiumTeaser} cta={tx.premiumCta} pricesHref={pricesHref} />
      </section>
    )
  }
  if (!hasAnalysis || !strengths || !weaknesses) {
    return (
      <section className={cn(panelClass, 'border border-dashed border-line bg-surface/60 shadow-none ring-0')}>
        <p className="py-8 text-center text-ink-muted">{tx.generateFirst}</p>
      </section>
    )
  }
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <section className={panelClass}>
        <PanelTitle icon={<Star aria-hidden />} tone="sage">
          {tx.strengthsTitle}
        </PanelTitle>
        <ul className="mt-5 space-y-4">
          {strengths.map((s, i) => (
            <li key={i} className="rounded-2xl bg-[hsl(150_45%_95%)] p-4 ring-1 ring-[hsl(150_32%_84%)] dark:bg-[hsl(155_30%_10%)] dark:ring-[hsl(155_28%_20%)]">
              <h4 className="mb-1 font-sans font-bold text-[hsl(155_60%_24%)] dark:text-[hsl(150_55%_72%)]">{s.title}</h4>
              <p className="text-sm leading-relaxed text-ink">{s.description}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className={panelClass}>
        <PanelTitle icon={<AlertTriangle aria-hidden />} tone="sun">
          {tx.weaknessesTitle}
        </PanelTitle>
        <ul className="mt-5 space-y-4">
          {weaknesses.map((w, i) => (
            <li key={i} className="rounded-2xl bg-[hsl(40_100%_95%)] p-4 ring-1 ring-[hsl(38_80%_84%)] dark:bg-[hsl(34_40%_11%)] dark:ring-[hsl(34_40%_22%)]">
              <h4 className="mb-1 font-sans font-bold text-[hsl(30_85%_29%)] dark:text-sun-300">{w.title}</h4>
              <p className="mb-3 text-sm leading-relaxed text-ink">{w.description}</p>
              <div className="flex items-start gap-2 border-t border-[hsl(38_80%_84%)] pt-3 dark:border-[hsl(34_40%_22%)]">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-[hsl(30_85%_32%)] dark:text-sun-300" aria-hidden />
                <div>
                  <span className="mb-0.5 block text-xs font-bold text-[hsl(30_85%_29%)] dark:text-sun-300">{tx.growthLabel}:</span>
                  <p className="text-xs leading-relaxed text-ink-muted">{w.growth}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

// ---- RelationshipProfile / CareerGuidance --------------------------------

function TextAnalysisPanel({
  tx,
  text,
  isLoading,
  isPremium,
  hasAnalysis,
  pricesHref,
  icon: Icon,
  subIcon: SubIcon,
  tone,
}: {
  tx: TextPanelTexts
  text: string | null
  isLoading: boolean
  isPremium: boolean
  hasAnalysis: boolean
  pricesHref: string
  icon: typeof Heart
  subIcon: typeof Heart
  tone: TitleTone
}) {
  const muted = <PanelTitle icon={<Icon aria-hidden />} tone="muted">{tx.title}</PanelTitle>
  if (isLoading) {
    return (
      <section className={panelClass} aria-busy="true">
        <Skeleton className="h-6 w-40" />
        <div className="mt-5 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </section>
    )
  }
  if (!isPremium) {
    return (
      <section className={panelClass}>
        {muted}
        <PremiumTeaser text={tx.premiumTeaser} cta={tx.premiumCta} pricesHref={pricesHref} />
      </section>
    )
  }
  if (!hasAnalysis || !text) {
    return (
      <section className={cn(panelClass, 'border border-dashed border-line bg-surface/60 shadow-none ring-0')}>
        {muted}
        <p className="py-8 text-center text-ink-muted">{tx.generateFirst}</p>
      </section>
    )
  }
  return (
    <section className={panelClass}>
      <PanelTitle icon={<Icon aria-hidden />} tone={tone}>
        {tx.title}
      </PanelTitle>
      <p className="mt-2 flex items-center gap-1.5 pl-[3.25rem] text-sm font-semibold text-ink-muted">
        <SubIcon className="size-4" aria-hidden />
        {tx.subtitle}
      </p>
      <p className="mt-5 whitespace-pre-line text-[1.05rem] leading-[1.8] text-ink/90">{text}</p>
    </section>
  )
}

type AnalysisPanelProps = { text: string | null; isLoading: boolean; isPremium: boolean; hasAnalysis: boolean; pricesHref: string }

export function RelationshipProfile(props: AnalysisPanelProps) {
  const { locale } = useI18n()
  return <TextAnalysisPanel {...props} tx={pick(RELATIONSHIP_TEXTS, locale)} icon={Heart} subIcon={Users} tone="ember" />
}

export function CareerGuidance(props: AnalysisPanelProps) {
  const { locale } = useI18n()
  return <TextAnalysisPanel {...props} tx={pick(CAREER_TEXTS, locale)} icon={Briefcase} subIcon={TrendingUp} tone="sky" />
}
