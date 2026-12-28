/**
 * Scenes 2–7 of the home page (Noir & Or, docs/DESIGN.md). Every scene fills the screen:
 * tools (a lit card on the left, the index on the right) → product showcase (./Showcase) →
 * how it works → topics × astro → pricing × why → knowledge + closing panel. Every link to
 * the tools, topics, cards, guides and prices is a real <a href> in the HTML; motion is CSS.
 */
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import type { Translator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href, hrefOrNull } from '@/routes/registry'
import { NEW_PAGE_LABELS } from '@/shell/newPageLabels'
import { cn } from '@/ui/cn'
import { CtaPanel } from '@/ui/page'
import { ButtonLink, LinkGrid } from '@/ui/primitives'
import { DISCOVERY, TOOLS, type ToolKey } from './content'
import { plain } from './Hero'
import { SCENES, sceneNo } from './scenes'
import type { HomeData } from './server'
import { card, CardArt, Chevron, Cta, Display, h2Class, Heading, meta, Scene, Tick } from './ui'
import { contextLinks, contextLinksTitle } from '@/features/links/ContextLinks'

type T = Translator['t']
interface SectionProps {
  t: T
  locale: Locale
}

const textLink = 'group inline-flex min-h-11 items-center gap-1.5 text-[0.95rem] font-medium text-link no-underline transition-colors hover:text-ink'

// ---------------------------------------------------------------------------
// Scene 2 · Tools
// ---------------------------------------------------------------------------

/** Each tool shows the Major Arcana card that fits it (the site's own artwork). */
const TOOL_CARDS: Record<ToolKey, number> = {
  reading: 1,
  tarotOnline: 2,
  firstCard: 0,
  dailyCard: 19,
  yesNo: 11,
  yearCard: 10,
  birthCard: 17,
  loveTarot: 6,
  rauhnaechte: 14,
  horoscopes: 18,
  zodiac: 21,
  lexicon: 5,
  guide: 9,
}

export function ToolHub({ t, locale, season }: SectionProps & { season?: ReactNode }) {
  const T = TOOLS[locale]
  const tools: { key: ToolKey; href: string; title: string }[] = [
    // The page for "tarot online legen" / "free online tarot reading": linked with its own words.
    { key: 'tarotOnline', href: href(locale, { key: 'tarotOnline' }), title: t('tarotOnline.h1') },
    { key: 'firstCard', href: href(locale, { key: 'firstCard' }), title: T.firstCard },
    { key: 'dailyCard', href: href(locale, { key: 'dailyCard' }), title: t('nav.dailyCard') },
    { key: 'yesNo', href: href(locale, { key: 'yesNo' }), title: t('nav.yesNo') },
    { key: 'yearCard', href: href(locale, { key: 'yearCard' }), title: t('nav.yearCard') },
    { key: 'birthCard', href: href(locale, { key: 'birthCard' }), title: NEW_PAGE_LABELS[locale].birthCard },
    { key: 'loveTarot', href: href(locale, { key: 'loveTarot' }), title: NEW_PAGE_LABELS[locale].loveTarot },
    { key: 'horoscopes', href: href(locale, { key: 'horoscopesOverview' }), title: t('nav.astrology.horoscopesOverview') },
    { key: 'zodiac', href: href(locale, { key: 'westernSigns' }), title: t('nav.astrology.allZodiacSigns') },
    { key: 'lexicon', href: href(locale, { key: 'lexicon' }), title: t('nav.lexicon') },
    { key: 'guide', href: href(locale, { key: 'guide' }), title: t('nav.guide') },
  ]
  const rauhnaechte = hrefOrNull(locale, { key: 'rauhnaechte' })
  if (rauhnaechte) tools.push({ key: 'rauhnaechte', href: rauhnaechte, title: T.rauhnaechte })

  return (
    <Scene id="tools" index={sceneNo('tools')} total={SCENES} labelledBy="tools-heading">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        {/* The main tool, on display. */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Link href={href(locale, { key: 'reading' })} className="group block no-underline">
            <div className="scene-art scene-art-left mx-auto w-[11rem] py-10 sm:w-[14rem] lg:mx-0 lg:ml-[18%] lg:py-14">
              <div className="transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:rotate-2">
                <Display cardId={TOOL_CARDS.reading} sizes="(min-width: 640px) 224px, 176px" lazy />
              </div>
            </div>
            <div className="scene-in mt-4 text-center lg:text-left">
              <span className="block font-serif text-[2.4rem] leading-none text-ink sm:text-[3rem]">{t('nav.reading')}</span>
              <span className="mx-auto mt-3 block max-w-sm leading-relaxed text-ink-muted lg:mx-0">{T.desc.reading}</span>
              <span className="aura-btn mt-6 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[0.9rem] font-semibold">
                {plain(t('hero.cta'))}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} aria-hidden />
              </span>
            </div>
          </Link>
        </div>

        <div>
          <Heading id="tools-heading" title={T.heading} intro={T.intro} />
          <ol className="scene-in mt-10 border-t border-line sm:mt-14">
            {tools.map((tool, i) => (
              <li key={tool.key} className="border-b border-line">
                <Link href={tool.href} className="group flex items-center gap-4 py-4 no-underline transition-colors duration-300 hover:bg-ink/[0.03] sm:gap-6 sm:px-3 sm:py-5">
                  <span aria-hidden className="w-7 shrink-0 font-serif text-[1.05rem] text-accent tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden className="w-9 shrink-0 transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:rotate-3 sm:w-11">
                    <CardArt cardId={TOOL_CARDS[tool.key]} lazy sizes="44px" className="rounded-[5px] shadow-none" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block hyphens-auto font-serif text-[1.45rem] leading-tight text-ink sm:text-[1.75rem]">{tool.title}</span>
                    <span className="mt-1 block text-sm leading-snug text-ink-muted">{T.desc[tool.key]}</span>
                  </span>
                  <Chevron className="hidden sm:grid" />
                </Link>
              </li>
            ))}
          </ol>
          {season}
        </div>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// Scene 3 · Showcase (content in ./Showcase)
// ---------------------------------------------------------------------------

export function ShowcaseBand({ children }: { children: ReactNode }) {
  return (
    <Scene id="premium" index={sceneNo('premium')} total={SCENES} labelledBy="showcase-heading" className="overflow-clip">
      <div aria-hidden className="aurora pointer-events-none absolute inset-0 -z-10 blur-3xl" />
      <div className="scene-in">{children}</div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// Scene 4 · How it works + "Was erwartet dich bei einer Legung genau?"
// ---------------------------------------------------------------------------

export function HowItWorks({ t, locale }: SectionProps) {
  return (
    <Scene id="how" index={sceneNo('how')} total={SCENES} labelledBy="how-heading">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <Heading id="how-heading" title={t('howItWorks.title')} intro={t('howItWorks.subtitle')} />
        <Cta href={href(locale, { key: 'firstCard' })} variant="outline" className="scene-in shrink-0 self-start md:self-auto">
          {t('howItWorks.demoButton')}
        </Cta>
      </div>
      <ol className="scene-in mt-12 grid border-y border-line sm:mt-16 md:grid-cols-3 md:divide-x md:divide-line">
        {[1, 2, 3].map((n) => (
          <li key={n} className="border-b border-line py-8 last:border-b-0 md:border-b-0 md:px-10 md:py-12 md:first:pl-0 md:last:pr-0">
            <span aria-hidden className="aura-text block w-fit font-serif text-[5.5rem] leading-none sm:text-[7rem]">
              {String(n).padStart(2, '0')}
            </span>
            <p className={cn(meta, 'mt-6 text-ink-muted')}>
              {t('howItWorks.stepLabel')} {n}
            </p>
            <h3 className="mt-2 text-[1.9rem] text-ink">{t(`howItWorks.step${n}.title`)}</h3>
            <p className="mt-3 max-w-sm leading-relaxed text-ink-muted">{t(`howItWorks.step${n}.description`)}</p>
          </li>
        ))}
      </ol>

      {/* What to expect */}
      <div className="scene-in mt-12 flex flex-col gap-6 sm:mt-16 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h3 className="text-[2rem] leading-tight text-ink sm:text-[2.6rem]">{t('readingProcess.title')}</h3>
          <p className="mt-3 leading-relaxed text-ink-muted">{t('readingProcess.subtitle')}</p>
        </div>
        <Cta href={href(locale, { key: 'reading' })} className="shrink-0 self-start md:self-auto">
          {t('readingProcess.cta')}
        </Cta>
      </div>
      <div className="scene-in mt-10 grid gap-10 lg:grid-cols-3 lg:gap-12">
        <div>
          <h4 className={cn(meta, 'mb-4 text-accent')}>{t('readingProcess.flow.title')}</h4>
          <ol className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <li key={i} className="flex items-baseline gap-4 text-[0.95rem] leading-snug text-ink">
                <span aria-hidden className="w-4 shrink-0 font-serif text-[1.05rem] text-accent">
                  {i}
                </span>
                {t(`readingProcess.flow.step${i}`)}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h4 className={cn(meta, 'mb-4 text-accent')}>{t('readingProcess.not.title')}</h4>
          <ul className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <li key={i} className="flex items-start gap-3 text-[0.95rem] leading-snug text-ink">
                <Tick />
                {t(`readingProcess.not.item${i}`)}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className={cn(meta, 'mb-4 text-accent')}>{t('readingProcess.result.title')}</h4>
          <ul className="space-y-3">
            {[1, 2, 3].map((i) => (
              <li key={i} className="flex items-start gap-3 text-[0.95rem] leading-snug text-ink">
                <ArrowRight className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
                {t(`readingProcess.result.item${i}`)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// Scene 5 · Topics + tarot × astro
// ---------------------------------------------------------------------------

export function TopicsAstro({ t, locale }: SectionProps) {
  const reading = href(locale, { key: 'reading' })
  /** Each topic is shown with the card that speaks to it (the site's own artwork). */
  const topics: { key: string; cardId: number }[] = [
    { key: 'topics.love', cardId: 37 },
    { key: 'topics.career', cardId: 71 },
    { key: 'topics.decisions', cardId: 51 },
    { key: 'topics.growth', cardId: 8 },
    { key: 'topics.family', cardId: 45 },
    { key: 'topics.spiritual', cardId: 20 },
  ]
  return (
    <Scene id="topics" index={sceneNo('topics')} total={SCENES} labelledBy="topics-heading">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <Heading id="topics-heading" title={t('topics.title')} intro={t('topics.subtitle')} />
        <Cta href={reading} className="scene-in shrink-0 self-start md:self-auto">
          {t('topics.cta')}
        </Cta>
      </div>
      <ul className="scene-in mt-12 grid grid-cols-3 gap-3 sm:mt-16 sm:gap-5 lg:grid-cols-6 lg:pb-10">
        {topics.map((topic, i) => (
          <li key={topic.key} className={cn(i % 2 === 1 && 'lg:translate-y-10')}>
            <Link
              href={reading}
              className="lift group relative isolate flex aspect-[2/3] flex-col justify-end overflow-hidden rounded-xl p-3 no-underline outline outline-1 -outline-offset-1 outline-[hsl(45_80%_80%/0.2)] sm:p-4"
            >
              <CardArt
                cardId={topic.cardId}
                lazy
                sizes="(min-width: 1024px) 200px, 33vw"
                className="absolute inset-0 -z-20 aspect-auto size-full rounded-none object-cover shadow-none ring-0 transition duration-700 group-hover:scale-110"
              />
              <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.95),rgb(0_0_0/0.55)_38%,transparent_70%)]" />
              <span className="hyphens-auto font-serif text-[1.05rem] leading-tight text-white sm:text-[1.4rem]">{t(topic.key)}</span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Tarot × astro: one row with the foil edge */}
      <div className="scene-in aura-ring mt-10 grid gap-6 rounded-3xl bg-surface-raised/60 p-6 sm:p-10 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-16">
        <div>
          <p className={cn(meta, 'text-accent')}>{t('eastWest.badge')}</p>
          <h2 id="east-west-heading" className="mt-3 scroll-mt-28 text-[2rem] leading-tight text-ink sm:text-[2.6rem]">
            {t('eastWest.cardTitle')}
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-muted">{t('eastWest.cardDescription')}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {(['featureWestern', 'featureMoon', 'featureChinese'] as const).map((key) => (
              <li key={key} className="inline-flex items-center gap-2 rounded-full bg-surface-sunken/70 px-3 py-1.5 text-[0.82rem] font-medium text-ink ring-1 ring-inset ring-line">
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                {t(`eastWest.${key}`)}
              </li>
            ))}
          </ul>
        </div>
        <Cta href={href(locale, { key: 'combinedCompatibility' })} variant="outline" className="w-fit">
          {t('eastWest.cardCta')}
        </Cta>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// Scene 6 · Pricing + why 4mytarot (v1 PricingPreview, Trust, ValueProposition, Expectations)
// ---------------------------------------------------------------------------

export function PricingWhy({ t, locale }: SectionProps) {
  const prices = href(locale, { key: 'prices' })
  /** v1 "Trust Elements": three reasons, each with its sentence. */
  const trust = (['anonymous', 'instant', 'automated'] as const).map((key) => ({
    title: t(`trust.${key}.title`),
    description: t(`trust.${key}.description`),
  }))
  /** v1 ExpectationsSection: all six points. */
  const expectations = [1, 2, 3, 4, 5, 6].map((n) => t(`expectations.item${n}`))
  const priceClass = 'font-serif leading-none tracking-[-0.02em]'
  return (
    <Scene id="pricing" index={sceneNo('pricing')} total={SCENES} labelledBy="pricing-heading">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
        <div>
          <Heading id="pricing-heading" title={t('pricingPreview.title')} intro={t('pricingPreview.subtitle')} />
          <div className="scene-in mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2">
            <div className={cn(card, 'flex flex-col p-6 sm:p-8')}>
              <h3 className={cn(meta, 'font-sans text-ink-muted')}>{t('pricingPreview.gratis.title')}</h3>
              <p className="mt-3 font-serif text-[1.6rem] leading-tight text-ink">{t('pricingPreview.gratis.subtitle')}</p>
              <p className={cn(priceClass, 'mb-10 mt-10 text-[4.5rem] text-ink')}>€0</p>
              <ButtonLink href={href(locale, { key: 'firstCard' })} variant="outline" size="lg" className="mt-auto w-full">
                {t('pricingPreview.gratis.cta')}
              </ButtonLink>
            </div>
            {/* The trial: the card with the foil edge. */}
            <div data-theme="dark" className="aura-ring relative isolate flex flex-col overflow-hidden rounded-3xl bg-[hsl(40_8%_5%)] p-6 text-white shadow-[0_40px_90px_-44px_hsl(42_85%_52%/0.7)] sm:p-8">
              <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_52%/0.28),transparent)]" />
              <div className="flex items-center justify-between gap-3">
                <h3 className={cn(meta, 'font-sans text-accent')}>{t('pricingPreview.trial.title')}</h3>
                <span className="rounded-full bg-[linear-gradient(120deg,var(--aura-1),var(--aura-2))] px-2.5 py-0.5 text-xs font-semibold text-[hsl(38_40%_8%)]">−80%</span>
              </div>
              <p className="mt-3 font-serif text-[1.6rem] leading-tight text-white">{t('pricingPreview.trial.subtitle')}</p>
              <p className={cn(priceClass, 'aura-text mb-10 mt-10 w-fit text-[2.8rem] sm:text-[3.2rem]')}>{t('pricingPreview.trial.price')}</p>
              <ButtonLink href={`${prices}#trial`} size="lg" className="group mt-auto w-full">
                {t('pricingPreview.trial.cta')}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} aria-hidden />
              </ButtonLink>
            </div>
          </div>
          <Link href={prices} className={cn(textLink, 'scene-in mt-6')}>
            {t('pricingPreview.compareAll')}
          </Link>
        </div>

        <div className="scene-in lg:pt-4">
          <h2 id="trust-heading" className="scroll-mt-28 text-[2rem] leading-tight text-ink sm:text-[2.6rem]">
            {t('trust.title')}
          </h2>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {trust.map((item) => (
              <li key={item.title} className="flex items-start gap-3 py-4">
                <Tick />
                <div>
                  <p className="text-[0.97rem] font-semibold leading-snug text-ink">{item.title}</p>
                  <p className="mt-1 text-[0.92rem] leading-relaxed text-ink-muted">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <h3 className={cn(meta, 'mb-4 mt-10 font-sans text-accent')}>{t('expectations.title')}</h3>
          <ul className="space-y-3">
            {expectations.map((text) => (
              <li key={text} className="flex items-start gap-3 text-[0.95rem] leading-snug text-ink">
                <Tick />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------
// Scene 7 · Knowledge (lexicon cards + guides) and the closing panel with the intro
// ---------------------------------------------------------------------------

export async function Knowledge({ t, locale, featured, cms }: SectionProps & { featured: HomeData['featured']; cms: HomeData['cms'] }) {
  const D = DISCOVERY[locale]
  const guide = (slug: string) => href(locale, { key: 'guideArticle', slug })
  const guides = [
    { href: guide('tarot-fuer-anfaenger'), label: t('guide.beginners.title') },
    { href: guide('was-ist-tarot'), label: t('footer.whatIsTarot') },
    { href: guide('sternzeichen-verstehen'), label: t('contentDiscovery.guide.understandZodiac') },
    { href: guide('astrologie-grenzen'), label: t('contentDiscovery.guide.astrologyLimits') },
  ]
  /** The link labels in the translations end with an arrow character; the icon replaces it. */
  const noArrow = (s: string) => s.replace(/\s*→\s*$/, '')
  const more = (to: string, label: string) => (
    <Link href={to} className={cn(textLink, 'shrink-0')}>
      {noArrow(label)}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} aria-hidden />
    </Link>
  )
  const links = await Promise.all((['free', 'tools'] as const).map(async (set) => ({ set, items: await contextLinks(locale, set, ['home']) })))
  return (
    <Scene id="knowledge" index={sceneNo('knowledge')} total={SCENES} labelledBy="discover-heading" className="pb-8 sm:pb-10">
      <h2 id="discover-heading" className={cn(h2Class, 'scene-in')}>
        {D.title}
      </h2>

      <div className="scene-in mb-6 mt-12 flex items-center justify-between gap-4 sm:mt-16">
        <h3 className={cn(meta, 'font-sans text-accent')}>{D.lexiconTitle}</h3>
        {more(href(locale, { key: 'lexicon' }), D.viewAll)}
      </div>
      <ul className="scene-in grid grid-cols-4 gap-x-3 gap-y-6 sm:grid-cols-8 sm:gap-x-5">
        {featured.map((c) => (
          <li key={c.cardId}>
            <Link href={c.href} className="group block text-center text-[0.82rem] text-ink-muted no-underline transition-colors hover:text-ink">
              {/* The card name is the link text right below, so the image is decorative. */}
              <span className="block transition duration-500 ease-out group-hover:-translate-y-2 group-hover:drop-shadow-[0_18px_26px_hsl(42_85%_50%/0.45)]">
                <CardArt cardId={c.cardId} lazy sizes="(min-width: 1024px) 135px, (min-width: 640px) 12vw, 22vw" className="rounded-lg" />
              </span>
              <span className="mt-3 block hyphens-auto leading-tight">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="scene-in mb-2 mt-14 flex items-center justify-between gap-4">
        <h3 className={cn(meta, 'font-sans text-accent')}>{D.guideTitle}</h3>
        {more(href(locale, { key: 'guide' }), D.guideLink)}
      </div>
      <ul className="scene-in grid border-t border-line sm:grid-cols-2 sm:gap-x-12">
        {guides.map((g) => (
          <li key={g.href} className="border-b border-line">
            <Link href={g.href} className="group flex min-h-[4.5rem] items-center justify-between gap-4 py-3 no-underline">
              <span className="font-serif text-[1.5rem] leading-snug text-ink transition-colors group-hover:text-accent">{g.label}</span>
              <Chevron />
            </Link>
          </li>
        ))}
      </ul>

      {/* Contextual links: the other free-tarot pages by intent, then the calculators (SEO audit 2026-12-14). */}
      {links.map(({ set, items }) => (
        <div key={set}>
          <h3 className={cn(meta, 'scene-in mb-6 mt-14 font-sans text-accent')}>{contextLinksTitle(locale, set)}</h3>
          <LinkGrid className="scene-in" items={items} />
        </div>
      ))}

      <CtaPanel
        titleId="cta-heading"
        title={cms.ctaTitle ?? t('cta.title')}
        text={cms.ctaSubtitle ?? t('cta.subtitle')}
        action={<Cta href={href(locale, { key: 'reading' })}>{plain(t('hero.cta'))}</Cta>}
        aside={
          <>
            <h2 id="intro-heading" className="text-[1.7rem] leading-tight text-white">
              {t('intro.title')}
            </h2>
            <p className="mt-3 leading-relaxed text-white/75">{t('intro.paragraph1')}</p>
            <p className="mt-3 leading-relaxed text-white/75">{t('intro.paragraph2')}</p>
          </>
        }
        className="scene-in mb-0 mt-16 sm:mb-0 sm:mt-24"
      />
    </Scene>
  )
}
