/**
 * The v1 home sections that the first Noir & Or pass had folded into single lines, restored
 * in full as scenes of their own (v1 components/home/*): everything is connected, the
 * "difference" comparison, the sample result, the personal summary, the digital analysis
 * and the decision mirror. Same strings as v1 (all six languages), server-rendered, so every
 * sentence is in the HTML; motion is the scenes' CSS, the only client part is the highlight
 * of the connections diagram.
 */
import Image from 'next/image'
import type { ReactNode } from 'react'
import {
  AlertTriangle,
  Brain,
  Briefcase,
  CalendarOff,
  Calendar,
  Clock,
  Compass,
  Crown,
  Eye,
  Heart,
  Info,
  Layers,
  Lightbulb,
  MessageCircle,
  MessageCircleOff,
  Moon,
  Quote,
  Scale,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  X,
  type LucideIcon,
} from 'lucide-react'
import { CARD_IMAGE_SIZE, cardBack } from '@core/data/tarotCardImages'
import { FiveElementsCycle } from '@/features/reading/FiveElementsCycle'
import type { Translator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { ConnectionsDiagram, type ConnectionExample, type ConnectionPillar } from './ConnectionsDiagram.client'
import { SCENES, sceneNo } from './scenes'
import { card, CardArt, Cta, Heading, meta, Scene, Tick } from './ui'

type T = Translator['t']
interface SectionProps {
  t: T
  locale: Locale
}

/** Small pill for a fact or a tag. */
function Chip({ children, tone = 'plain', className }: { children: ReactNode; tone?: 'plain' | 'gold' | 'foil'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.82rem] font-medium ring-1 ring-inset',
        tone === 'plain' && 'bg-surface-sunken/70 text-ink ring-line',
        tone === 'gold' && 'bg-accent-soft text-accent ring-accent/25',
        tone === 'foil' && 'bg-[linear-gradient(120deg,var(--aura-1),var(--aura-2))] text-[hsl(38_40%_8%)] ring-transparent',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Square icon tile in the gold tint. */
function IconBox({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span aria-hidden className={cn('grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent ring-1 ring-inset ring-accent/20', className)}>
      <Icon className="size-5" strokeWidth={1.75} />
    </span>
  )
}

// ---------------------------------------------------------------------------
// Everything is connected (v1 ConnectionsSection)
// ---------------------------------------------------------------------------

export function Connections({ t, locale }: SectionProps) {
  const pillars: ConnectionPillar[] = [
    {
      key: 'tarot',
      title: t('connections.pillar.tarot.title'),
      description: t('connections.pillar.tarot.desc'),
      nodes: [
        { id: 'major', label: t('connections.tarot.major') },
        { id: 'cups', label: t('connections.tarot.cups') },
        { id: 'wands', label: t('connections.tarot.wands') },
      ],
    },
    {
      key: 'astro',
      title: t('connections.pillar.astro.title'),
      description: t('connections.pillar.astro.desc'),
      nodes: [
        { id: 'sun', label: t('connections.astro.sun') },
        { id: 'moon', label: t('connections.astro.moon') },
      ],
    },
    {
      key: 'life',
      title: t('connections.pillar.life.title'),
      description: t('connections.pillar.life.desc'),
      nodes: [
        { id: 'love', label: t('topics.love') },
        { id: 'career', label: t('topics.career') },
        { id: 'decisions', label: t('topics.decisions') },
      ],
    },
  ]
  /** Same three examples and the same marks as v1 (card → topic, with the sign that colours it). */
  const examples: ConnectionExample[] = [
    {
      card: t('connections.example.lovers'),
      theme: t('topics.love'),
      astro: t('connections.astro.moon'),
      description: t('connections.example.lovers.desc'),
      nodes: ['major', 'moon', 'love'],
    },
    {
      card: t('connections.example.chariot'),
      theme: t('topics.career'),
      astro: t('connections.astro.sun'),
      description: t('connections.example.chariot.desc'),
      nodes: ['wands', 'sun', 'career'],
    },
    {
      card: t('connections.example.wheel'),
      theme: t('topics.decisions'),
      astro: t('connections.astro.sun'),
      description: t('connections.example.wheel.desc'),
      nodes: ['major', 'sun', 'decisions'],
    },
  ]
  const features: { key: string; icon: LucideIcon }[] = [
    { key: 'semantic', icon: Layers },
    { key: 'personalized', icon: Star },
    { key: 'guidance', icon: Compass },
  ]

  return (
    <Scene id="connections" index={sceneNo('connections')} total={SCENES} labelledBy="connections-heading" className="overflow-clip">
      <div aria-hidden className="stars pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <Heading id="connections-heading" eyebrow={t('connections.badge')} title={t('connections.title')} intro={t('connections.subtitle')} />
        <Cta href={href(locale, { key: 'reading' })} className="scene-in shrink-0 self-start md:self-auto">
          {t('connections.cta')}
        </Cta>
      </div>

      <div className="scene-in mt-12 sm:mt-16">
        <ConnectionsDiagram pillars={pillars} examples={examples} hint={t('connections.examples.hover')} influence={t('connections.example.astroInfluence')} />
      </div>

      {/* East meets West: the five-elements cycle beside the explanation. */}
      <div className="scene-in mt-12 grid gap-8 lg:mt-16 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className={cn(card, 'p-6 sm:p-8')}>
          <FiveElementsCycle locale={locale} />
        </div>
        <div>
          <span aria-hidden className="mb-7 grid size-20 place-items-center rounded-full bg-[linear-gradient(135deg,var(--aura-1),var(--aura-2))] text-[hsl(38_40%_8%)] shadow-[0_0_70px_-10px_hsl(42_85%_55%/0.7)]">
            <Sparkles className="size-8" strokeWidth={1.5} />
          </span>
          <h3 className="text-[2rem] leading-tight text-ink sm:text-[2.6rem]">{t('connections.eastWest.title')}</h3>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-muted">{t('connections.explanation')}</p>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {features.map((f) => (
              <li key={f.key} className="flex items-center gap-3 py-3.5 text-[0.97rem] text-ink">
                <f.icon className="size-[1.1rem] shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
                {t(`connections.feature.${f.key}`)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// The difference (v1 ValueProposition)
// ---------------------------------------------------------------------------

export function ValueProposition({ t }: SectionProps) {
  const rows: { key: string; icon: LucideIcon }[] = [
    { key: 'zodiacCalc', icon: Sun },
    { key: 'moonFallback', icon: Moon },
    { key: 'weeklyImpulse', icon: Calendar },
    { key: 'annualReading', icon: Star },
    { key: 'manualChoice', icon: MessageCircle },
  ]
  return (
    <Scene id="value" index={sceneNo('value')} total={SCENES} labelledBy="value-heading">
      <Heading id="value-heading" eyebrow={t('valueProposition.badge')} title={t('valueProposition.title')} intro={t('valueProposition.subtitle')} />
      <div className="scene-in mt-12 grid gap-5 sm:mt-16 lg:grid-cols-2 lg:gap-6">
        {/* Simple tarot sites */}
        <div className="rounded-3xl bg-surface-sunken/50 p-6 ring-1 ring-inset ring-line sm:p-9">
          <h3 className={cn(meta, 'font-sans text-ink-muted')}>{t('valueProposition.generic.title')}</h3>
          <ul className="mt-6 divide-y divide-line">
            {rows.map((row) => (
              <li key={row.key} className="flex items-start gap-3.5 py-4 text-[0.97rem] leading-snug text-ink-muted">
                <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink/10 text-ink-muted">
                  <X className="size-3" strokeWidth={2.5} />
                </span>
                {t(`valueProposition.generic.${row.key}`)}
              </li>
            ))}
          </ul>
        </div>
        {/* 4mytarot: the panel with the foil edge */}
        <div className="aura-ring rounded-3xl bg-surface-raised/70 p-6 shadow-[0_40px_90px_-50px_hsl(42_85%_52%/0.7)] sm:p-9">
          <h3 className={cn(meta, 'font-sans text-accent')}>{t('valueProposition.us.title')}</h3>
          <ul className="mt-6 divide-y divide-line">
            {rows.map((row) => (
              <li key={row.key} className="flex items-start gap-3.5 py-4 text-[0.97rem] font-medium leading-snug text-ink">
                <Tick />
                <span className="flex-1">{t(`valueProposition.us.${row.key}`)}</span>
                <row.icon className="mt-0.5 size-[1.1rem] shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// Sample result (v1 ReadingPreviewSection)
// ---------------------------------------------------------------------------

export function ReadingPreview({ t, locale }: SectionProps) {
  return (
    <Scene id="preview" index={sceneNo('preview')} total={SCENES} labelledBy="preview-heading">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Heading
            id="preview-heading"
            eyebrow={t('readingPreview.badge')}
            title={t('readingPreview.title')}
            intro={t('readingPreview.subtitle')}
            titleClassName="lg:text-[3.4rem]"
          />
          <div className="scene-in mt-8">
            <Cta href={href(locale, { key: 'reading' })}>{t('readingPreview.cta')}</Cta>
            <p className="mt-4 text-sm text-ink-muted">{t('readingPreview.ctaHint')}</p>
          </div>
        </div>

        <div className="scene-in space-y-4">
          {/* Example profile */}
          <div className={cn(card, 'flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6')}>
            <div>
              <p className={cn(meta, 'text-ink-muted')}>{t('readingPreview.exampleProfile')}</p>
              <p className="mt-3 flex flex-wrap gap-2">
                <Chip tone="gold">
                  <Sun className="size-3.5" aria-hidden />
                  {t('readingPreview.sunSign')}
                </Chip>
                <Chip>
                  <Moon className="size-3.5" aria-hidden />
                  {t('readingPreview.moonSign')}
                </Chip>
              </p>
            </div>
            <Chip className="text-ink-muted">{t('readingPreview.exactCalc')}</Chip>
          </div>

          {/* The card and its reading */}
          <div className={cn(card, 'grid overflow-hidden sm:grid-cols-[11rem_minmax(0,1fr)]')}>
            <div className="relative grid place-items-center bg-[radial-gradient(closest-side,hsl(42_80%_52%/0.22),transparent)] p-6">
              <span className="relative block w-28 sm:w-32">
                <CardArt cardId={0} lazy sizes="128px" className="rounded-lg" alt={t('alt.foolCard')} />
                <span aria-hidden className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-[linear-gradient(135deg,var(--aura-1),var(--aura-2))] text-xs font-semibold text-[hsl(38_40%_8%)]">
                  0
                </span>
              </span>
            </div>
            <div className="p-6 sm:p-7">
              <p className={cn(meta, 'text-accent')}>{t('readingPreview.cardPosition')}</p>
              <h3 className="mt-2 text-[1.9rem] leading-tight text-ink">{t('readingPreview.cardName')}</h3>
              <p className="mt-3 leading-relaxed text-ink-muted">{t('readingPreview.interpretation')}</p>
              <p className={cn(meta, 'mb-2.5 mt-5 text-ink-muted')}>{t('readingPreview.keywords')}</p>
              <ul className="flex flex-wrap gap-2">
                {[1, 2, 3].map((n) => (
                  <li key={n}>
                    <Chip>{t(`readingPreview.keyword${n}`)}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Summary */}
          <div className={cn(card, 'flex items-start gap-4 p-5 sm:p-6')}>
            <IconBox icon={Quote} />
            <div>
              <h3 className="font-sans text-[1.05rem] font-semibold tracking-normal text-ink">{t('readingPreview.summaryTitle')}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted">
                <q>{t('readingPreview.summaryExample')}</q>
              </p>
            </div>
          </div>

          {/* Premium parts of the result */}
          <p className="flex items-center gap-4 pt-4">
            <span aria-hidden className="h-px flex-1 bg-[linear-gradient(90deg,transparent,var(--aura-2))]" />
            <Chip tone="gold">
              <Crown className="size-3.5" aria-hidden />
              {t('nav.premium')}
            </Chip>
            <span aria-hidden className="h-px flex-1 bg-[linear-gradient(90deg,var(--aura-2),transparent)]" />
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Lightbulb, title: t('readingPreview.recommendationTitle'), text: t('readingPreview.recommendationTeaser'), quote: t('readingPreview.lockedContent') },
              { icon: Sparkles, title: t('readingPreview.astroSynergy'), text: t('readingPreview.astroPreview'), quote: t('readingPreview.astroLockedContent') },
            ].map((item) => (
              <div key={item.title} className={cn(card, 'p-5 sm:p-6')}>
                <div className="flex items-start gap-3.5">
                  <IconBox icon={item.icon} className="size-10" />
                  <div>
                    <h3 className="font-sans text-[1rem] font-semibold tracking-normal text-accent">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.text}</p>
                  </div>
                </div>
                <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed text-ink-muted">
                  <q>{item.quote}</q>
                </p>
              </div>
            ))}
          </div>

          {/* Personal summary: the featured premium part */}
          <div className="aura-ring rounded-3xl bg-surface-raised/70 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--aura-1),var(--aura-2))] text-[hsl(38_40%_8%)]">
                <Brain className="size-6" strokeWidth={1.6} />
              </span>
              <div>
                <h3 className="flex flex-wrap items-center gap-2.5 text-[1.6rem] leading-tight text-ink">
                  {t('readingPreview.personalSummaryTitle')}
                  <Chip tone="foil" className="px-2.5 py-0.5 font-sans text-[0.7rem]">
                    <Sparkles className="size-3" aria-hidden />
                    {t('readingPreview.aiBadge')}
                  </Chip>
                </h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{t('readingPreview.personalSummaryDesc')}</p>
              </div>
            </div>
            <div className="mt-6 border-t border-line pt-6">
              <p className="leading-relaxed text-ink">
                <q>{t('readingPreview.personalSummaryExample')}</q>
              </p>
              <p className="mt-4 flex flex-wrap gap-2">
                <Chip tone="gold">{t('readingPreview.focusTag1')}</Chip>
                <Chip>{t('readingPreview.focusTag2')}</Chip>
              </p>
            </div>
          </div>
        </div>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// Personal summary (v1 PersonalSummaryTeaser)
// ---------------------------------------------------------------------------

export function PersonalSummary({ t, locale }: SectionProps) {
  const features: { key: string; icon: LucideIcon }[] = [
    { key: 'personalSummaryTeaser.feature1', icon: Star },
    { key: 'personalSummaryTeaser.feature2', icon: TrendingUp },
    { key: 'personalSummaryTeaser.feature3', icon: Lightbulb },
  ]
  return (
    <Scene id="summary" index={sceneNo('summary')} total={SCENES} labelledBy="summary-heading">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div>
          <Heading
            id="summary-heading"
            eyebrow={t('personalSummaryTeaser.badge')}
            title={t('personalSummaryTeaser.title')}
            intro={t('personalSummaryTeaser.description')}
            titleClassName="lg:text-[3.6rem]"
          />
          <ul className="scene-in mt-8 divide-y divide-line border-y border-line">
            {features.map((f) => (
              <li key={f.key} className="flex items-center gap-3.5 py-3.5 text-[0.97rem] text-ink">
                <f.icon className="size-[1.1rem] shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
                {t(f.key)}
              </li>
            ))}
          </ul>
          <Cta href={href(locale, { key: 'premium' })} className="scene-in mt-8">
            {t('personalSummaryTeaser.cta')}
          </Cta>
        </div>

        {/* What the summary looks like */}
        <div className="scene-art">
          <div className="aura-ring relative rounded-3xl bg-surface-raised/70 p-6 shadow-[0_50px_100px_-50px_hsl(42_85%_52%/0.7)] sm:p-8">
            <Chip tone="gold" className="absolute right-5 top-5 px-2.5 py-1 text-[0.72rem]">
              <Sparkles className="size-3" aria-hidden />
              {t('nav.premium')}
            </Chip>
            <div className="flex items-center gap-4 pr-24">
              <IconBox icon={Brain} className="size-12" />
              <div>
                <h3 className="text-[1.5rem] leading-tight text-ink">{t('personalSummaryTeaser.previewTitle')}</h3>
                <p className="mt-0.5 text-sm text-ink-muted">{t('personalSummaryTeaser.previewSubtitle')}</p>
              </div>
            </div>
            <p className="mt-6 rounded-2xl bg-surface-sunken/70 p-5 leading-relaxed text-ink-muted ring-1 ring-inset ring-line">
              <q>{t('personalSummaryTeaser.exampleText')}</q>
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {[1, 2, 3].map((n) => (
                <li key={n}>
                  <Chip tone="gold">{t(`personalSummaryTeaser.focusPoint${n}`)}</Chip>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-2xl bg-accent-soft p-5 ring-1 ring-inset ring-accent/20">
              <p className={cn(meta, 'text-accent')}>{t('personalSummaryTeaser.reflectionLabel')}</p>
              <p className="mt-2 leading-relaxed text-ink">{t('personalSummaryTeaser.reflectionExample')}</p>
            </div>
          </div>
        </div>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// Digital personal analysis (v1 DigitalAnalysisSection)
// ---------------------------------------------------------------------------

export function DigitalAnalysis({ t, locale }: SectionProps) {
  const tarot = [1, 2, 3, 4].map((n) => t(`digitalAnalysis.tarot.item${n}`))
  const astro = [1, 2, 3].map((n) => t(`digitalAnalysis.astro.item${n}`))
  const topics: { key: string; icon: LucideIcon }[] = [
    { key: 'love', icon: Heart },
    { key: 'career', icon: Briefcase },
    { key: 'decisions', icon: Compass },
    { key: 'growth', icon: Lightbulb },
  ]
  const tags: { key: string; icon: LucideIcon }[] = [
    { key: 'instant', icon: Clock },
    { key: 'premium', icon: Crown },
    { key: 'noCall', icon: MessageCircleOff },
    { key: 'noAppointment', icon: CalendarOff },
  ]
  const list = (title: string, icon: LucideIcon, items: string[]) => (
    <div className={cn(card, 'p-6 sm:p-8')}>
      <h4 className="flex items-center gap-3.5 font-serif text-[1.5rem] leading-tight text-ink">
        <IconBox icon={icon} />
        {title}
      </h4>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-[0.95rem] leading-snug text-ink-muted">
            <Tick />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
  return (
    <Scene id="digital" index={sceneNo('digital')} total={SCENES} labelledBy="digital-heading">
      <Heading
        id="digital-heading"
        align="center"
        className="mx-auto"
        eyebrow={t('digitalAnalysis.badge')}
        title={
          <>
            {t('digitalAnalysis.title')} <span className="aura-text">– {t('digitalAnalysis.titleHighlight')}</span>
          </>
        }
        intro={t('digitalAnalysis.leadText')}
        titleClassName="lg:text-[3.6rem]"
      />
      <p className="scene-in mx-auto mt-4 max-w-xl text-center text-[0.95rem] leading-relaxed text-ink-muted">{t('digitalAnalysis.availabilityText')}</p>

      <h3 className={cn(meta, 'scene-in mt-12 text-center font-sans text-accent sm:mt-16')}>{t('digitalAnalysis.whatToExpect')}</h3>
      <div className="scene-in mt-6 grid gap-5 md:grid-cols-2">
        {list(t('digitalAnalysis.tarot.title'), Sparkles, tarot)}
        {list(t('digitalAnalysis.astro.title'), Moon, astro)}
      </div>

      <blockquote className="scene-in mx-auto mt-12 max-w-3xl text-center font-serif text-[1.6rem] leading-snug text-ink sm:text-[2rem]">
        <q>{t('digitalAnalysis.synthesis')}</q>
      </blockquote>

      <div className="scene-in mt-12 text-center">
        <p className="font-medium text-ink-muted">{t('digitalAnalysis.suitableFor')}</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-2.5">
          {topics.map((topic) => (
            <li key={topic.key}>
              <Chip className="px-4 py-2 text-sm">
                <topic.icon className="size-4 text-accent" strokeWidth={1.75} aria-hidden />
                {t(`digitalAnalysis.topic.${topic.key}`)}
              </Chip>
            </li>
          ))}
        </ul>
      </div>

      <p className="scene-in mx-auto mt-10 flex max-w-3xl items-start gap-3 rounded-2xl bg-surface-sunken/60 p-4 text-sm leading-relaxed text-ink-muted ring-1 ring-inset ring-line sm:p-5">
        <Info className="mt-0.5 size-[1.1rem] shrink-0" strokeWidth={1.75} aria-hidden />
        {t('digitalAnalysis.disclaimer')}
      </p>

      <div className="scene-in mt-10 flex flex-col items-center text-center">
        <Chip tone="gold">
          <Crown className="size-3.5" aria-hidden />
          {t('digitalAnalysis.priceBadge')}
        </Chip>
        <ul className="mt-4 flex flex-wrap justify-center gap-2">
          {tags.map((tag) => (
            <li key={tag.key}>
              <Chip className="text-ink-muted">
                <tag.icon className="size-3.5" strokeWidth={1.75} aria-hidden />
                {t(`digitalAnalysis.feature.${tag.key}`)}
              </Chip>
            </li>
          ))}
        </ul>
        <Cta href={href(locale, { key: 'reading' })} className="mt-7">
          {t('digitalAnalysis.cta')}
        </Cta>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// Decision mirror (v1 DecisionMirrorHighlight)
// ---------------------------------------------------------------------------

export function DecisionMirror({ t, locale }: SectionProps) {
  const positions: { key: 'chance' | 'risk' | 'blockade'; icon: LucideIcon; tilt: string }[] = [
    { key: 'chance', icon: Sparkles, tilt: '-rotate-6 translate-y-3' },
    { key: 'risk', icon: AlertTriangle, tilt: '' },
    { key: 'blockade', icon: Eye, tilt: 'rotate-6 translate-y-3' },
  ]
  return (
    <Scene id="mirror" index={sceneNo('mirror')} total={SCENES} labelledBy="mirror-heading">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center lg:gap-20">
        <div>
          <Heading
            id="mirror-heading"
            eyebrow={
              <>
                <Crown className="size-3.5" aria-hidden />
                {t('dashboard.decisionMirror.exclusive')}
              </>
            }
            title={t('dashboard.decisionMirror.title')}
            intro={t('dashboard.decisionMirror.description')}
          />
          <dl className="scene-in mt-8 divide-y divide-line border-y border-line">
            {positions.map((pos) => (
              <div key={pos.key} className="flex items-start gap-4 py-4">
                <IconBox icon={pos.icon} className="size-10" />
                <div>
                  <dt className="font-serif text-[1.35rem] leading-tight text-ink">{t(`dashboard.decisionMirror.${pos.key}`)}</dt>
                  <dd className="mt-0.5 text-[0.95rem] text-ink-muted">{t(`dashboard.decisionMirror.${pos.key}Desc`)}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="scene-in mt-6 max-w-xl leading-relaxed text-ink-muted">{t('dashboard.decisionMirror.subtitle')}</p>
          <Cta href={`${href(locale, { key: 'reading' })}?layout=decisionMirror`} className="scene-in mt-7">
            {t('dashboard.decisionMirror.startNow')}
          </Cta>
        </div>

        <div className="scene-art">
          {/* Three face-down cards, one per position */}
          <ul className="flex items-end justify-center gap-3 py-6 sm:gap-6">
            {positions.map((pos) => (
              <li key={pos.key} className="flex w-[30%] max-w-[9.5rem] flex-col items-center">
                <span className={cn('relative block w-full', pos.tilt)}>
                  <Image
                    src={cardBack}
                    alt=""
                    width={CARD_IMAGE_SIZE.width}
                    height={CARD_IMAGE_SIZE.height}
                    sizes="(min-width: 640px) 152px, 30vw"
                    loading="lazy"
                    className="aspect-[2/3] h-auto w-full rounded-xl object-cover shadow-[0_30px_60px_-28px_rgb(0_0_0/0.95)] ring-1 ring-[hsl(45_80%_80%/0.22)]"
                  />
                  <span aria-hidden className="absolute inset-0 grid place-items-center">
                    <span className="grid size-11 place-items-center rounded-full bg-black/55 text-[var(--aura-1)] ring-1 ring-[hsl(45_80%_80%/0.35)] backdrop-blur-sm sm:size-14">
                      <pos.icon className="size-5 sm:size-6" strokeWidth={1.6} />
                    </span>
                  </span>
                </span>
                <span className={cn(meta, 'mt-6 text-center text-accent')}>{t(`dashboard.decisionMirror.${pos.key}`)}</span>
              </li>
            ))}
          </ul>

          <div className={cn(card, 'mt-6 p-6 sm:p-7')}>
            <h3 className="flex items-center gap-3 font-serif text-[1.35rem] leading-tight text-ink">
              <Scale className="size-5 text-accent" strokeWidth={1.75} aria-hidden />
              {t('dashboard.decisionMirror.exampleQuestions')}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {[1, 2, 3].map((n) => (
                <li key={n} className="rounded-xl bg-surface-sunken/70 px-4 py-3 text-[0.95rem] text-ink ring-1 ring-inset ring-line">
                  <q>{t(`dashboard.decisionMirror.example${n}`)}</q>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Scene>
  )
}
