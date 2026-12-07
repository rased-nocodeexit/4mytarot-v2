/**
 * "Warum 4mytarot" (v1 pages/WhyUs.tsx + components/whyus/*), fully server-rendered.
 *
 * Page kit: PageHeader with a card fan and the stats strip → the maths (lilac panel) →
 * contexts → styles → fusion → elements → east & west → synthesis → comparison →
 * versus a human reader → the ink CtaPanel.
 */
import type { Metadata } from 'next'
import {
  ArrowRight,
  Briefcase,
  Calculator,
  CircleDot,
  Clock,
  Droplet,
  Flame,
  Globe,
  Heart,
  Languages,
  Layers,
  Minus,
  Moon,
  Mountain,
  Palette,
  Shield,
  Sparkles,
  Star,
  Sun,
  TreePine,
  TrendingUp,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { notFound } from 'next/navigation'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { CheckList, IconTile, TONE_SOFT, type Tone } from '@/features/marketing/ui'
import { FiveElementsCycle } from '@/features/reading/FiveElementsCycle'
import { withoutBrand } from '@/features/reading/server'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CardFan, CtaPanel, h3Class, overlineClass, PageHeader, PageSection, panelClass, tintClass } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/why-4mytarot'>

const STATS: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'variants', icon: Layers, tone: 'accent' },
  { key: 'cards', icon: Star, tone: 'sun' },
  { key: 'contexts', icon: Palette, tone: 'ember' },
  { key: 'languages', icon: Languages, tone: 'success' },
]
/** Each reading context with the card that speaks to it (the site's own artwork). */
const CONTEXTS: { key: string; icon: LucideIcon; cardId: number }[] = [
  { key: 'upright', icon: Sun, cardId: 19 },
  { key: 'reversed', icon: Moon, cardId: 12 },
  { key: 'advice', icon: Zap, cardId: 9 },
  { key: 'love', icon: Heart, cardId: 6 },
  { key: 'career', icon: Briefcase, cardId: 71 },
  { key: 'spiritual', icon: Sparkles, cardId: 10 },
]
const STYLES: { key: string; bar: string }[] = [
  { key: 'direct', bar: 'from-uv-500 to-uv-300' },
  { key: 'flowing', bar: 'from-uv-400 to-ember-300' },
  { key: 'reflective', bar: 'from-sun-400 to-sun-200' },
  { key: 'mystic', bar: 'from-uv-700 to-uv-400' },
  { key: 'contemporary', bar: 'from-ember-400 to-sun-300' },
  { key: 'empathic', bar: 'from-ember-500 to-uv-400' },
]
const COMPARE = [
  { key: 'variants', others: false },
  { key: 'styles', others: false },
  { key: 'astroFusion', others: false },
  { key: 'chineseZodiac', others: false },
  { key: 'sixLanguages', others: false },
  { key: 'moonSign', others: false },
  { key: 'saveReadings', others: false },
  { key: 'freeStart', others: true },
] as const
const MATH: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'cards', icon: Star, tone: 'sun' },
  { key: 'contexts', icon: Palette, tone: 'accent' },
  { key: 'styles', icon: Layers, tone: 'ember' },
  { key: 'languages', icon: Globe, tone: 'success' },
]
const FUSION: { key: string; icon: LucideIcon; tone: Tone; cardId: number }[] = [
  { key: 'sun', icon: Sun, tone: 'sun', cardId: 19 },
  { key: 'moon', icon: Moon, tone: 'accent', cardId: 18 },
  { key: 'chinese', icon: Sparkles, tone: 'ember', cardId: 10 },
]
const WESTERN_ELEMENTS: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'fire', icon: Flame, tone: 'ember' },
  { key: 'earthEl', icon: Mountain, tone: 'sun' },
  { key: 'air', icon: Wind, tone: 'accent' },
  { key: 'water', icon: Droplet, tone: 'accent' },
]
const CHINESE_ELEMENTS: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'wood', icon: TreePine, tone: 'success' },
  { key: 'fireCn', icon: Flame, tone: 'ember' },
  { key: 'earthCn', icon: Mountain, tone: 'sun' },
  { key: 'metal', icon: CircleDot, tone: 'accent' },
  { key: 'waterCn', icon: Droplet, tone: 'accent' },
]
const HARMONY = [
  { key: 'identical', bar: 'bg-[linear-gradient(90deg,var(--color-sun-400),var(--color-ember-400))]', width: 'w-full', percent: '100%' },
  { key: 'supportive', bar: 'bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-600))]', width: 'w-3/4', percent: '75%' },
  { key: 'neutral', bar: 'bg-[linear-gradient(90deg,var(--color-uv-200),var(--color-uv-400))]', width: 'w-1/2', percent: '50%' },
  { key: 'challenging', bar: 'bg-[linear-gradient(90deg,var(--color-ink-300),var(--color-ink-500))]', width: 'w-1/4', percent: '25%' },
] as const
const SYNTHESIS_STEPS = ['🎴', '♈', '🔥', '🤖', '📜']
const SYNTHESIS_FEATURES = ['narrative', 'astro', 'trends', 'pdf'] as const
const VS_HUMAN: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'availability', icon: Clock, tone: 'accent' },
  { key: 'consistency', icon: Shield, tone: 'success' },
  { key: 'depth', icon: Layers, tone: 'ember' },
  { key: 'objectivity', icon: TrendingUp, tone: 'sun' },
]
const WESTERN_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓']
const CHINESE_GLYPHS = ['🐀', '🐂', '🐅', '🐇', '🐉', '🐍', '🐎', '🐐', '🐒', '🐓', '🐕', '🐖']

/** Raised card inside a section. */
const card = 'rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7'

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  return pageMetadata({
    locale,
    route: { key: 'whyUs' },
    title: t('whyUs.meta.title'),
    description: t('whyUs.meta.description'),
  })
}

export default async function WhyUsPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const url = href(locale, { key: 'whyUs' })
  const reading = href(locale, { key: 'reading' })
  const premium = href(locale, { key: 'premium' })

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: CARD_LINK_LABELS[locale].home, href: href(locale, { key: 'home' }) },
          { name: withoutBrand(t('whyUs.meta.title')), href: url },
        ]}
      />

      <PageHeader
        eyebrow={t('whyUs.hero.badge')}
        title={t('whyUs.hero.title')}
        intro={
          <>
            <p>{t('whyUs.hero.subtitle')}</p>
            <p className="mt-5 border-l-2 border-highlight pl-4 text-base font-medium text-ink sm:text-lg">{t('whyUs.hero.clarification')}</p>
          </>
        }
        actions={
          <>
            <ButtonLink href={reading} size="lg">
              <Sparkles className="size-4" aria-hidden />
              {t('whyUs.cta.tryNow')}
            </ButtonLink>
            <ButtonLink href={premium} size="lg" variant="secondary">
              <TrendingUp className="size-4" aria-hidden />
              {t('whyUs.cta.seePremium')}
            </ButtonLink>
          </>
        }
        art={<CardFan ids={[7, 1, 14]} />}
        artOnMobile={false}
        className="pb-6 sm:pb-8"
      />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-line shadow-[var(--shadow-card)] ring-1 ring-line lg:grid-cols-4">
        {STATS.map(({ key, icon, tone }) => (
          <div key={key} className="flex flex-col gap-3 bg-surface-raised p-5 sm:p-7">
            <IconTile icon={icon} tone={tone} size="sm" />
            <dd className="order-1 font-serif text-4xl font-[450] leading-none tracking-[-0.02em] text-ink sm:text-5xl">{t(`whyUs.stats.${key}.value`)}</dd>
            <dt className="order-2 text-sm font-semibold text-ink">{t(`whyUs.stats.${key}.label`)}</dt>
            <dd className="order-3 -mt-2 text-[0.82rem] leading-snug text-ink-muted">{t(`whyUs.stats.${key}.desc`)}</dd>
          </div>
        ))}
      </dl>

      {/* The maths */}
      <PageSection id="why-math" eyebrow={t('whyUs.math.badge')} title={t('whyUs.math.title')} intro={t('whyUs.math.subtitle')} className="pt-14 sm:pt-20">
        <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-5">
          <div className={cn(tintClass, 'relative isolate flex flex-col justify-center overflow-hidden p-6 sm:p-10')}>
            <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-32 -top-32 -z-10 size-96 opacity-50 blur-3xl" />
            <span aria-hidden className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-ink shadow-[var(--shadow-glow)]">
              <Calculator className="size-6" />
            </span>
            <div className="mt-8 space-y-3 font-mono text-base text-ink sm:text-lg">
              <p className="rounded-2xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line">
                78 × 6 × 6 = <span className="font-bold text-accent">2.808</span> <span className="text-ink-muted">{t('whyUs.math.perLanguage')}</span>
              </p>
              <p className="rounded-2xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line">
                2.808 × 6 = <span className="text-xl font-bold text-accent">16.848</span>{' '}
                <span className="text-ink-muted">{t('whyUs.math.cardInterpretations')}</span>
              </p>
              <p className="rounded-2xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-2 ring-accent/40">
                + 5.652 <span className="text-ink-muted">{t('whyUs.math.closingImpulses')}</span> ={' '}
                <span className="lumen-gradient-text font-serif text-3xl font-semibold">22.500+</span>
              </p>
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {MATH.map(({ key, icon, tone }) => (
              <li key={key} className="flex items-start gap-4 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line">
                <IconTile icon={icon} tone={tone} />
                <div>
                  <h3 className="font-sans text-base font-bold tracking-normal text-ink">{t(`whyUs.math.${key}.title`)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{t(`whyUs.math.${key}.desc`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </PageSection>

      {/* Contexts: each on its card */}
      <PageSection id="why-contexts" title={t('whyUs.contexts.title')} intro={t('whyUs.contexts.subtitle')}>
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6 lg:gap-4">
          {CONTEXTS.map(({ key, icon: Icon, cardId }) => (
            <li
              key={key}
              className="group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-3xl p-3 shadow-[var(--shadow-card)] ring-1 ring-ink/10 sm:p-4 lg:aspect-[2/3]"
            >
              <CardArt
                cardId={cardId}
                sizes="(min-width: 1024px) 180px, 33vw"
                className="absolute inset-0 -z-20 aspect-auto size-full rounded-none object-cover object-[50%_30%] shadow-none ring-0 transition duration-700 group-hover:scale-105"
              />
              <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,hsl(42_80%_7%/0.96),hsl(42_80%_7%/0.7)_38%,transparent_72%)]" />
              <span
                aria-hidden
                className="mb-2 grid size-8 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md sm:size-9"
              >
                <Icon className="size-4" />
              </span>
              <p className="hyphens-auto font-serif text-[0.98rem] leading-tight text-white sm:text-[1.15rem]">{t(`whyUs.contexts.${key}`)}</p>
            </li>
          ))}
        </ul>
      </PageSection>

      {/* Styles */}
      <PageSection id="why-styles" eyebrow={t('whyUs.styles.badge')} title={t('whyUs.styles.title')} intro={t('whyUs.styles.subtitle')}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {STYLES.map(({ key, bar }) => (
            <li key={key} className={cn(card, 'relative overflow-hidden')}>
              <span aria-hidden className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r', bar)} />
              <h3 className={h3Class}>{t(`whyUs.styles.${key}.name`)}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted">{t(`whyUs.styles.${key}.desc`)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-3xl font-serif text-xl text-ink sm:text-2xl">{t('whyUs.styles.tagline')}</p>
      </PageSection>

      {/* Fusion */}
      <PageSection
        id="why-fusion"
        tone="tint"
        align="center"
        eyebrow={t('whyUs.fusion.badge')}
        title={t('whyUs.fusion.title')}
        intro={t('whyUs.fusion.subtitle')}
      >
        <ul className="grid gap-3 md:grid-cols-3 lg:gap-4">
          {FUSION.map(({ key, icon, tone, cardId }) => (
            <li key={key} className={cn(card, 'flex flex-col items-center text-center')}>
              <span aria-hidden className="relative w-20">
                <CardArt cardId={cardId} sizes="80px" className="rounded-lg" />
                <IconTile
                  icon={icon}
                  tone={tone}
                  size="sm"
                  className="absolute -bottom-3 -right-3 bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line"
                />
              </span>
              <h3 className={cn(h3Class, 'mt-6')}>{t(`whyUs.fusion.${key}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t(`whyUs.fusion.${key}.desc`)}</p>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-8 max-w-2xl text-center font-serif text-xl italic text-ink-muted">{t('whyUs.fusion.tagline')}</p>
      </PageSection>

      {/* Elements */}
      <PageSection id="why-elements" eyebrow={t('whyUs.elements.badge')} title={t('whyUs.elements.title')} intro={t('whyUs.elements.subtitle')}>
        <div className="grid gap-3 md:grid-cols-2 lg:gap-4">
          {[
            { key: 'western', list: WESTERN_ELEMENTS },
            { key: 'chinese', list: CHINESE_ELEMENTS },
          ].map(({ key, list }) => (
            <div key={key} className={card}>
              <h3 className={h3Class}>{t(`whyUs.elements.${key}.title`)}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{t(`whyUs.elements.${key}.desc`)}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {list.map(({ key: el, icon: Icon, tone }) => (
                  <li
                    key={el}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-surface-sunken py-1 pl-1 pr-4 text-sm font-semibold text-ink ring-1 ring-line"
                  >
                    <span aria-hidden className={cn('grid size-8 place-items-center rounded-full', TONE_SOFT[tone])}>
                      <Icon className="size-4" />
                    </span>
                    {t(`whyUs.elements.${el}`)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={cn(tintClass, 'mt-4 p-6 sm:p-8 lg:mt-5')}>
          <h3 className={h3Class}>{t('whyUs.elements.mapping.title')}</h3>
          <p className="mb-6 mt-2 max-w-2xl text-ink-muted">{t('whyUs.elements.mapping.desc')}</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {HARMONY.map(({ key, bar, width, percent }) => (
              <li key={key} className="rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="font-bold text-ink">{t(`whyUs.elements.${key}`)}</span>
                  <span className="font-serif text-2xl text-ink">{percent}</span>
                </p>
                <span aria-hidden className="mt-3 block h-2 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line">
                  <span className={cn('block h-full rounded-full', bar, width)} />
                </span>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{t(`whyUs.elements.${key}Desc`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </PageSection>

      {/* East & West */}
      <PageSection id="why-eastwest" eyebrow={t('whyUs.eastWest.badge')} title={t('whyUs.eastWest.title')} intro={t('whyUs.eastWest.subtitle')}>
        <div className="grid items-stretch gap-3 lg:grid-cols-2 lg:gap-4">
          <div className="grid gap-3 lg:gap-4">
            <div className={cn(card, 'flex flex-col')}>
              <h3 className={cn(h3Class, 'flex items-center gap-3')}>
                <IconTile icon={Globe} size="sm" />
                {t('whyUs.eastWest.western.title')}
              </h3>
              <p className="mb-5 mt-3 text-sm leading-relaxed text-ink-muted">{t('whyUs.eastWest.western.desc')}</p>
              <p className="mt-auto grid grid-cols-6 gap-2 sm:grid-cols-12" aria-hidden>
                {WESTERN_GLYPHS.map((s) => (
                  <span key={s} className="grid aspect-square place-items-center rounded-xl bg-accent-soft text-base text-accent">
                    {s}
                  </span>
                ))}
              </p>
            </div>
            <div className={cn(card, 'flex flex-col')}>
              <h3 className={cn(h3Class, 'flex items-center gap-3')}>
                <IconTile icon={Star} tone="ember" size="sm" />
                {t('whyUs.eastWest.chinese.title')}
              </h3>
              <p className="mb-5 mt-3 text-sm leading-relaxed text-ink-muted">{t('whyUs.eastWest.chinese.desc')}</p>
              <p className="mt-auto grid grid-cols-6 gap-2 sm:grid-cols-12" aria-hidden>
                {CHINESE_GLYPHS.map((s) => (
                  <span key={s} className="grid aspect-square place-items-center rounded-xl bg-surface-sunken text-base ring-1 ring-line">
                    {s}
                  </span>
                ))}
              </p>
            </div>
          </div>
          <div className={cn(tintClass, 'relative isolate overflow-hidden p-6 sm:p-7')}>
            <div className="mb-4 text-center">
              <h3 className="font-sans text-lg font-bold tracking-normal text-ink">{t('whyUs.eastWest.cycle.title')}</h3>
              <p className="mt-1 text-sm text-ink-muted">{t('whyUs.eastWest.cycle.desc')}</p>
            </div>
            <FiveElementsCycle locale={locale} />
          </div>
        </div>
      </PageSection>

      {/* Synthesis */}
      <PageSection id="why-synthesis" eyebrow={t('whyUs.synthesis.badge')} title={t('whyUs.synthesis.title')} intro={t('whyUs.synthesis.subtitle')}>
        <ol className={cn(panelClass, 'relative grid gap-3 p-5 sm:p-8 md:grid-cols-5 md:gap-4')}>
          <span
            aria-hidden
            className="absolute left-[10%] right-[10%] top-[3.75rem] hidden h-px bg-gradient-to-r from-uv-300 via-ember-300 to-sun-300 md:block"
          />
          {SYNTHESIS_STEPS.map((icon, i) => (
            <li key={icon} className="relative flex items-center gap-4 md:flex-col md:text-center">
              <span
                className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-surface text-2xl shadow-[var(--shadow-card)] ring-1 ring-line"
                aria-hidden
              >
                {icon}
                <span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-accent text-[0.7rem] font-bold text-accent-ink">
                  {i + 1}
                </span>
              </span>
              <span className="flex-1">
                <span className="sr-only">{i + 1}. </span>
                <span className="block text-sm font-semibold leading-snug text-ink">{t(`whyUs.synthesis.step${i + 1}`)}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-5">
          <div className={card}>
            <h3 className="mb-5 font-sans text-lg font-bold tracking-normal text-ink">{t('whyUs.synthesis.features.title')}</h3>
            <CheckList tone="success" items={SYNTHESIS_FEATURES.map((key) => t(`whyUs.synthesis.features.${key}`))} />
          </div>
          <div className="relative isolate flex items-center gap-6 overflow-hidden rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-float)] ring-2 ring-accent sm:p-9">
            <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-44 bg-[linear-gradient(to_bottom,var(--accent-soft),transparent)]" />
            <div className="min-w-0 flex-1">
              <span aria-hidden className="grid size-11 place-items-center rounded-2xl bg-accent text-accent-ink shadow-[var(--shadow-glow)]">
                <Sparkles className="size-5" />
              </span>
              <h3 className={cn(h3Class, 'mt-5')}>{t('whyUs.synthesis.premiumCta.title')}</h3>
              <p className="mb-6 mt-3 leading-relaxed text-ink-muted">{t('whyUs.synthesis.premiumCta.desc')}</p>
              <ButtonLink href={premium} size="lg">
                {t('whyUs.cta.seePremium')}
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </div>
            <span aria-hidden className="hidden w-24 shrink-0 rotate-6 sm:block">
              <CardArt cardId={21} sizes="96px" className="rounded-xl" />
            </span>
          </div>
        </div>
      </PageSection>

      {/* Comparison */}
      <PageSection id="why-compare" tone="tint" align="center" title={t('whyUs.compare.title')} intro={t('whyUs.compare.subtitle')}>
        <div className="relative mx-auto max-w-3xl overflow-x-auto rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
          <table className="w-full min-w-[20rem] text-left">
            <thead>
              <tr>
                <th scope="col" className={cn(overlineClass, 'px-4 pb-4 pt-6 font-bold text-ink-muted sm:px-7')}>
                  {t('whyUs.compare.feature')}
                </th>
                <th scope="col" className="w-28 px-2 pb-4 pt-6 text-center sm:w-44 sm:px-4">
                  <span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-ink">{t('whyUs.compare.platform')}</span>
                </th>
                <th scope="col" className={cn(overlineClass, 'w-20 px-2 pb-4 pt-6 text-center font-bold text-ink-muted sm:w-36 sm:px-4')}>
                  {t('whyUs.compare.others')}
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(({ key, others }) => (
                <tr key={key} className="transition hover:bg-surface-sunken/50">
                  <th scope="row" className="border-t border-line px-4 py-4 text-[0.95rem] font-medium text-ink sm:px-7">
                    {t(`whyUs.compare.${key}`)}
                  </th>
                  <td className="border-t border-accent/10 bg-accent-soft/60 px-2 py-4 sm:px-4">
                    <span className="mx-auto grid size-7 place-items-center rounded-full bg-accent text-accent-ink">
                      <CheckMark label="✓" />
                    </span>
                  </td>
                  <td className="border-t border-line px-2 py-4 sm:px-4">
                    {others ? (
                      <span className={cn('mx-auto grid size-7 place-items-center rounded-full', TONE_SOFT.success)}>
                        <CheckMark label="✓" />
                      </span>
                    ) : (
                      <span className="mx-auto grid size-7 place-items-center rounded-full text-ink-muted/70">
                        <Minus className="size-4" aria-label="–" />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageSection>

      {/* Versus a human reader */}
      <PageSection id="why-human" eyebrow={t('whyUs.vsHuman.badge')} title={t('whyUs.vsHuman.title')} intro={t('whyUs.vsHuman.subtitle')}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {VS_HUMAN.map(({ key, icon, tone }) => (
            <li key={key} className={card}>
              <IconTile icon={icon} tone={tone} />
              <h3 className="mt-5 text-xl font-[450] text-ink">{t(`whyUs.vsHuman.${key}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t(`whyUs.vsHuman.${key}.desc`)}</p>
            </li>
          ))}
        </ul>
      </PageSection>

      {/* Final call to action */}
      <section aria-labelledby="why-final" className="pb-6">
        <CtaPanel
          title={<span id="why-final">{t('whyUs.finalCta.title')}</span>}
          text={t('whyUs.finalCta.subtitle')}
          action={
            <>
              <ButtonLink href={reading} size="lg">
                <Sparkles className="size-4" aria-hidden />
                {t('whyUs.cta.tryNow')}
              </ButtonLink>
              <ButtonLink href={premium} size="lg" variant="ghost" className="bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15">
                {t('whyUs.cta.seePremium')}
              </ButtonLink>
            </>
          }
          aside={<CardFan ids={[3, 21, 4]} className="max-w-[20rem]" />}
          className="mt-4"
        />
      </section>

      <JsonLd data={webPage({ url, name: t('whyUs.hero.title'), description: t('whyUs.meta.description'), locale, type: 'AboutPage' })} />
    </Container>
  )
}

/** Check icon with a text alternative (the table cells announce ✓). */
function CheckMark({ label }: { label: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
    >
      <path d="M3.5 8.4 6.5 11.2 12.5 4.8" />
    </svg>
  )
}
