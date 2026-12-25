/**
 * Home (v1 pages/Index.tsx + components/home/*), server-rendered; CMS hero/CTA texts from
 * pageContents "home". Thirteen scenes (src/features/home, order in ./scenes): hero → tools →
 * everything is connected → product showcase → how it works + what to expect → the
 * difference → topics × east-west → sample result → personal summary → digital analysis →
 * decision mirror → pricing × trust × expectations → knowledge + final CTA. Every v1 home
 * section and every one of its sentences is on the page.
 *
 * Lumen hero: centred editorial text (the h1 is the LCP element) above a fixed-height
 * stage with lazily loaded card images in fixed aspect boxes, so nothing shifts.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Hero } from '@/features/home/Hero'
import { DISCOVERY, TOOLS } from '@/features/home/content'
import { SeasonLinks } from '@/features/home/Season'
import { HomeExtras } from '@/features/home/HomeExtras.client'
import { Connections, DecisionMirror, DigitalAnalysis, PersonalSummary, ReadingPreview, ValueProposition } from '@/features/home/more'
import { SceneDots } from '@/features/home/SceneDots.client'
import { HowItWorks, Knowledge, PricingWhy, ShowcaseBand, ToolHub, TopicsAstro } from '@/features/home/sections'
import { loadHome } from '@/features/home/server'
import { FeatureShowcase } from '@/features/home/Showcase'
import { ShowcaseActions } from '@/features/home/ShowcaseActions.client'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'

type Props = PageProps<'/[lang]'>

/** Keyframes for the CSS-only motion on this page (all used behind motion-safe / the media query). */
const KEYFRAMES = `
@keyframes home-fade{from{opacity:0}to{opacity:1}}
@keyframes home-pop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
@keyframes home-flip{from{transform:rotateY(90deg)}to{transform:none}}
@keyframes home-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes home-deal{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:none}}
@keyframes home-spin{to{transform:rotate(360deg)}}
@keyframes bento-wave{0%,100%{opacity:.22}50%{opacity:1}}
@keyframes home-rise{from{opacity:0;transform:translateY(55%)}to{opacity:1;transform:none}}
@keyframes home-marquee-y{to{transform:translateY(-50%)}}
@keyframes home-marquee-x{to{transform:translateX(-50%)}}
@keyframes home-cue{from{transform:translateY(-100%)}to{transform:translateY(200%)}}
@media (prefers-reduced-motion:no-preference){.home-float{animation:home-float 6s ease-in-out infinite}.home-deal{animation:home-deal 1.1s cubic-bezier(.2,.7,.2,1) both}.home-rise{animation:home-rise 1.5s cubic-bezier(.16,.8,.2,1) both}.home-marquee-y{animation:home-marquee-y 50s linear infinite}.home-marquee-x{animation:home-marquee-x 60s linear infinite}.home-cue{animation:home-cue 2.2s cubic-bezier(.6,0,.2,1) infinite}.bento-wave{animation:bento-wave 2.8s ease-in-out infinite}}
@media (min-width:1024px) and (min-height:700px) and (prefers-reduced-motion:no-preference){html{scroll-snap-type:y proximity}}
`

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  return pageMetadata({ locale, route: { key: 'home' }, title: t('meta.title'), description: t('meta.description') })
}

export default async function HomePage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, data, messages] = await Promise.all([
    getTranslator(locale),
    loadHome(locale),
    pickMessages(locale, ['tour.', 'stickyTrial.', 'demo.', 'featureShowcase.tryDemo', 'featureShowcase.cta', 'common.close']),
  ])
  const { cms } = data
  const s = { t, locale }

  return (
    <I18nProvider locale={locale} messages={messages}>
      {/* React de-duplicates by href and writes it into the HTML: a URN, so crawlers do not take it for a relative URL. */}
      <style href="urn:4mytarot:home-keyframes" precedence="default">
        {KEYFRAMES}
      </style>

      <SceneDots
        label={t('nav.home')}
        items={[
          { id: 'start', label: t('nav.home') },
          { id: 'tools', label: TOOLS[locale].heading },
          { id: 'connections', label: t('connections.title') },
          { id: 'premium', label: t('featureShowcase.title') },
          { id: 'how', label: t('howItWorks.title') },
          { id: 'value', label: t('valueProposition.title') },
          { id: 'topics', label: t('topics.title') },
          { id: 'preview', label: t('readingPreview.title') },
          { id: 'summary', label: t('personalSummaryTeaser.title') },
          { id: 'digital', label: t('digitalAnalysis.title') },
          { id: 'mirror', label: t('dashboard.decisionMirror.title') },
          { id: 'pricing', label: t('pricingPreview.title') },
          { id: 'knowledge', label: DISCOVERY[locale].title },
        ]}
      />
      <Hero {...s} cms={cms} />
      <ToolHub {...s} season={<SeasonLinks {...s} />} />
      <Connections {...s} />
      <ShowcaseBand>
        <FeatureShowcase
          t={t}
          actions={<ShowcaseActions pricesHref={href(locale, { key: 'prices' })} loginHref={href(locale, { key: 'login' })} />}
        />
      </ShowcaseBand>
      <HowItWorks {...s} />
      <ValueProposition {...s} />
      <TopicsAstro {...s} />
      <ReadingPreview {...s} />
      <PersonalSummary {...s} />
      <DigitalAnalysis {...s} />
      <DecisionMirror {...s} />
      <PricingWhy {...s} />
      <Knowledge {...s} featured={data.featured} cms={cms} />

      <HomeExtras trialHref={`${href(locale, { key: 'prices' })}#trial`} />

      <JsonLd data={webPage({ url: href(locale, { key: 'home' }), name: t('meta.title'), description: t('meta.description'), locale })} />
    </I18nProvider>
  )
}
