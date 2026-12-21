/**
 * Premium landing page (v1 Premium.tsx): hero, what's included (tarot + astrology),
 * free vs premium comparison, feature details with cadence, the trial offer with
 * guarantee, FAQ, final call to action and the entertainment disclaimer.
 * All text is server-rendered; only the CTA links read the signed-in state.
 *
 * Page kit: PageHeader with a Moon · Sun · Star card fan → what's included (a white tarot
 * panel and a lilac astrology panel, each with its card) → the comparison as a table with
 * a highlighted premium column → cadence cards → the trial offer (highlighted plan card)
 * next to the guarantee → FAQ → the ink CtaPanel → the entertainment notice.
 */
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BookOpen, Calendar, Check, Clock, Crown, Download, Eye, Minus, Moon, Shield, Sparkles, Star, Sun, Zap } from 'lucide-react'
import { IconTile, Pill, TONE_SOFT, type Tone } from '@/features/marketing/ui'
import { EntertainmentDisclaimer } from '@/features/pricing/EntertainmentDisclaimer'
import { PremiumCta } from '@/features/pricing/PremiumCta.client'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, PREMIUM_IMAGES, faqPage, product, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CardFan, CtaPanel, h3Class, overlineClass, PageHeader, PageSection, SectionTitle, panelClass, tintClass } from '@/ui/page'
import { Container, Faq, buttonClass } from '@/ui/primitives'

type Props = PageProps<'/[lang]/premium'>

const TAROT_FEATURES = [
  { icon: BookOpen, key: 'premium.included.tarot.unlimitedReadings' },
  { icon: Star, key: 'premium.included.tarot.5cardLayouts' },
  { icon: Eye, key: 'premium.included.tarot.decisionMirror' },
  { icon: Download, key: 'premium.included.tarot.pdfExport' },
]

const ASTRO_FEATURES = [
  { icon: Sun, key: 'premium.included.astro.dailyHoroscope' },
  { icon: Clock, key: 'premium.included.astro.morningImpulse' },
  { icon: Calendar, key: 'premium.included.astro.weeklyEnergy' },
  { icon: Moon, key: 'premium.included.astro.monthlyOutlook' },
]

const COMPARISON = [
  { key: '3cardReading', free: true },
  { key: 'basicInterpretation', free: true },
  { key: '5cardLayouts', free: false },
  { key: 'decisionMirror', free: false },
  { key: 'astroSynergy', free: false },
  { key: 'pdfExport', free: false },
  { key: 'dailyHoroscope', free: false },
  { key: 'morningImpulse', free: false },
  { key: 'weeklyEnergy', free: false },
  { key: 'monthlyOutlook', free: false },
  { key: 'savedReadings', free: false },
  { key: 'personalizedContent', free: false },
]

const DETAILS: { icon: typeof Sun; tone: Tone; key: string; cadence: string; cardId: number }[] = [
  { icon: Sun, tone: 'sun', key: 'dailyHoroscope', cadence: 'daily', cardId: 19 },
  { icon: Zap, tone: 'ember', key: 'morningImpulse', cadence: 'daily', cardId: 1 },
  { icon: Calendar, tone: 'success', key: 'weeklyEnergy', cadence: 'weekly', cardId: 10 },
  { icon: Moon, tone: 'accent', key: 'monthlyOutlook', cadence: 'monthly', cardId: 18 },
]

const FAQ = ['trial', 'cancel', 'astro', 'difference', 'payment']

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  return pageMetadata({
    locale,
    route: { key: 'premium' },
    title: t('premium.meta.title'),
    description: t('premium.meta.description'),
    image: { url: '/og/premium.jpg', width: 1200, height: 630, alt: `4mytarot ${t('nav.premium')}` },
  })
}

/** A check in the comparison table (✓ for screen readers). */
function Yes({ strong }: { strong?: boolean }) {
  return (
    <span
      className={cn(
        'mx-auto grid size-7 place-items-center rounded-full',
        strong ? 'bg-accent text-accent-ink shadow-[var(--shadow-glow)]' : TONE_SOFT.success,
      )}
    >
      <Check className="size-4" strokeWidth={2.8} aria-hidden />
      <span className="sr-only">✓</span>
    </span>
  )
}

export default async function PremiumPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const url = href(locale, { key: 'premium' })
  const ctaLinks = {
    login: href(locale, { key: 'login' }),
    prices: href(locale, { key: 'prices' }),
    dashboard: href(locale, { key: 'dashboard' }),
  }
  const faq = FAQ.map((k) => ({ question: t(`premium.faq.${k}.q`), answer: t(`premium.faq.${k}.a`) }))
  const comparisonLabel = t('premium.comparison.premium')

  return (
    <>
      <Container>
        <Breadcrumbs
          items={[
            { name: t('nav.home'), href: href(locale, { key: 'home' }) },
            { name: t('nav.premium'), href: url },
          ]}
        />

        <PageHeader
          eyebrow={t('premium.hero.badge')}
          title={t('premium.hero.title')}
          intro={t('premium.hero.subtitle')}
          actions={
            <>
              <PremiumCta label={t('premium.cta.startTrial')} dashboardLabel={t('premium.cta.dashboard')} links={ctaLinks} />
              <a href="#features" className={buttonClass('secondary', 'lg')}>
                {t('premium.cta.learnMore')}
              </a>
            </>
          }
          meta={
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className={cn('grid size-5 place-items-center rounded-full', TONE_SOFT.success)}>
                <Check className="size-3" strokeWidth={3} />
              </span>
              {t('premium.hero.trialInfo')}
            </span>
          }
          art={<CardFan ids={[18, 19, 10]} />}
        />

        {/* What's included */}
        <PageSection id="features" title={t('premium.included.title')} intro={t('premium.included.subtitle')}>
          <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
            <IncludedPanel title={t('premium.included.tarot.title')} cardId={1} icon={Sparkles} className={panelClass}>
              {TAROT_FEATURES.map((item) => (
                <IncludedRow key={item.key} icon={item.icon} text={t(item.key)} />
              ))}
            </IncludedPanel>
            <IncludedPanel title={t('premium.included.astro.title')} cardId={19} icon={Sun} tone="sun" className={cn(tintClass, 'ring-accent/20')}>
              {ASTRO_FEATURES.map((item) => (
                <IncludedRow key={item.key} icon={item.icon} text={t(item.key)} raised />
              ))}
            </IncludedPanel>
          </div>
        </PageSection>

        {/* Free vs premium */}
        <PageSection id="premium-comparison" tone="tint" align="center" title={t('premium.comparison.title')} intro={t('premium.comparison.subtitle')}>
          <div className="relative mx-auto max-w-3xl overflow-x-auto rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
            <table className="w-full text-[0.95rem]">
              <thead>
                <tr>
                  <th scope="col" className={cn(overlineClass, 'px-4 pb-4 pt-6 text-left font-bold text-ink-muted sm:px-7')}>
                    {t('premium.comparison.feature.label')}
                  </th>
                  <th scope="col" className={cn(overlineClass, 'w-[4.5rem] px-1 pb-4 pt-6 text-center font-bold text-ink-muted sm:w-28 sm:px-2')}>
                    {t('premium.comparison.free')}
                  </th>
                  <th scope="col" className="w-[5rem] px-1 pb-4 pt-6 text-center sm:w-36 sm:px-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-accent-ink sm:px-3 sm:text-xs">
                      <Crown className="hidden size-3.5 sm:block" aria-hidden />
                      {comparisonLabel}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.key} className="transition-colors hover:bg-surface-sunken/50">
                    <th scope="row" className="border-t border-line px-4 py-3.5 text-left text-[0.9rem] font-medium text-ink sm:px-7 sm:text-[0.97rem]">
                      {t(`premium.comparison.feature.${row.key}`)}
                    </th>
                    <td className="border-t border-line px-2 py-3.5">
                      {row.free ? (
                        <Yes />
                      ) : (
                        <span className="mx-auto grid size-7 place-items-center rounded-full text-ink-muted/70">
                          <Minus className="size-4" aria-hidden />
                          <span className="sr-only">–</span>
                        </span>
                      )}
                    </td>
                    <td className="border-t border-accent/10 bg-accent-soft/60 px-2 py-3.5">
                      <Yes strong />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PageSection>

        {/* Feature details with cadence */}
        <PageSection id="premium-details" title={t('premium.features.title')} intro={t('premium.features.subtitle')}>
          <ul className="grid gap-4 md:grid-cols-2 lg:gap-5">
            {DETAILS.map((d) => (
              <li
                key={d.key}
                className={cn(
                  panelClass,
                  'group relative isolate flex gap-5 overflow-hidden rounded-3xl p-6 transition duration-200 hover:-translate-y-0.5 sm:p-8',
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <IconTile icon={d.icon} tone={d.tone} />
                    <Pill tone="accent" className="uppercase tracking-[0.14em]">
                      {t(`premium.features.${d.cadence}`)}
                    </Pill>
                  </div>
                  <h3 className={cn(h3Class, 'mt-5')}>{t(`premium.features.${d.key}.title`)}</h3>
                  <p className="mt-2 leading-relaxed text-ink-muted">{t(`premium.features.${d.key}.description`)}</p>
                </div>
                <span aria-hidden className="hidden w-20 shrink-0 rotate-3 transition duration-500 group-hover:rotate-0 sm:block">
                  <CardArt cardId={d.cardId} sizes="80px" className="rounded-lg" />
                </span>
              </li>
            ))}
          </ul>
        </PageSection>

        {/* Trial offer */}
        <PageSection id="premium-pricing" tone="tint" align="center" title={t('premium.pricing.title')} intro={t('premium.pricing.subtitle')}>
          <div className="mx-auto grid max-w-4xl items-stretch gap-4 text-left md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-5">
            <div className="relative isolate overflow-hidden rounded-3xl bg-surface-raised p-7 shadow-[var(--shadow-float)] ring-2 ring-accent sm:p-10">
              <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-56 bg-[linear-gradient(to_bottom,var(--accent-soft),transparent)]" />
              <div aria-hidden className="lumen-aurora absolute -right-24 -top-24 -z-10 size-80 opacity-50 blur-2xl" />
              <div className="flex items-start justify-between gap-4">
                <span aria-hidden className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-ink shadow-[var(--shadow-glow)]">
                  <Crown className="size-5" strokeWidth={1.9} />
                </span>
                <span className="rounded-full bg-[linear-gradient(100deg,var(--color-ember-300),var(--color-sun-300))] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-ink-950 shadow-[0_8px_20px_-10px_hsl(14_90%_50%/0.6)]">
                  {t('premium.pricing.popular')}
                </span>
              </div>
              <h3 className={cn(h3Class, 'mt-6')}>{t('premium.pricing.trial.name')}</h3>
              <p className="mt-4 font-serif text-6xl font-[450] leading-none tracking-[-0.02em] tabular-nums text-ink sm:text-7xl">
                {t('premium.pricing.trial.price')}
              </p>
              <p className="mt-3 font-semibold text-ink-muted">{t('premium.pricing.trial.period')}</p>
              <ul className="my-8 space-y-3 border-t border-line pt-6">
                {[1, 2, 3].map((n) => (
                  <li key={n} className="flex items-start gap-3 text-ink">
                    <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {t(`premium.pricing.trial.feature${n}`)}
                  </li>
                ))}
              </ul>
              <PremiumCta
                label={t('premium.cta.startTrial')}
                dashboardLabel={t('premium.cta.dashboard')}
                links={ctaLinks}
                size="lg"
                arrow={false}
                className="w-full"
              />
              <p className="mt-4 text-center text-xs leading-relaxed text-ink-muted">{t('premium.pricing.trial.disclaimer')}</p>
            </div>

            <div className="relative isolate flex flex-col overflow-hidden rounded-3xl bg-surface-raised p-7 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-8">
              <IconTile icon={Shield} tone="success" size="lg" />
              <p className="mt-6 font-serif text-[1.6rem] font-[450] leading-tight text-ink">{t('premium.guarantee.title')}</p>
              <ul className="mt-5 space-y-2.5">
                {(['cancelAnytime', 'securePayment'] as const).map((k) => (
                  <li key={k} className="flex min-h-12 items-center gap-3 rounded-2xl bg-surface-sunken px-4 py-2.5 font-medium text-ink ring-1 ring-line">
                    <span aria-hidden className={cn('grid size-6 shrink-0 place-items-center rounded-full', TONE_SOFT.success)}>
                      <Check className="size-3.5" strokeWidth={2.6} />
                    </span>
                    {t(`premium.guarantee.${k}`)}
                  </li>
                ))}
              </ul>
              <div aria-hidden className="relative mx-auto my-8 flex w-44 flex-1 items-center justify-center">
                <span className="w-[46%] translate-x-4 -rotate-[10deg]">
                  <CardArt cardId={21} sizes="80px" className="rounded-lg" />
                </span>
                <span className="relative z-10 w-[52%] rotate-[6deg]">
                  <CardArt cardId={10} sizes="92px" className="rounded-lg shadow-[0_30px_60px_-24px_hsl(42_80%_30%/0.6),0_0_0_1px_hsl(42_90%_60%/0.35)]" />
                </span>
              </div>
              <Link
                href={ctaLinks.prices}
                className="group mt-auto flex min-h-14 items-center justify-between gap-4 rounded-2xl bg-surface-sunken px-5 py-4 font-semibold text-ink no-underline ring-1 ring-line transition duration-200 hover:bg-accent-soft hover:text-accent hover:ring-accent/30"
              >
                {t('premium.pricing.seeAllPlans')}
              </Link>
            </div>
          </div>
        </PageSection>

        {/* FAQ */}
        <section aria-labelledby="premium-faq" className="grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionTitle
            id="premium-faq"
            title={t('premium.faq.title')}
            intro={t('premium.faq.subtitle')}
            className="mb-0 sm:mb-0 lg:sticky lg:top-28 lg:self-start"
          />
          <Faq items={faq} />
        </section>

        {/* Final call to action */}
        <CtaPanel
          title={<span id="premium-final">{t('premium.cta.finalTitle')}</span>}
          text={t('premium.cta.finalSubtitle')}
          action={<PremiumCta label={t('premium.cta.startNow')} dashboardLabel={t('premium.cta.dashboard')} links={ctaLinks} />}
          aside={
            <div aria-hidden className="relative mx-auto hidden h-56 w-64 lg:block">
              <span className="absolute left-2 top-6 w-[38%] -rotate-[12deg]">
                <CardArt cardId={3} sizes="96px" className="rounded-xl ring-white/15" />
              </span>
              <span className="absolute right-2 top-6 w-[38%] rotate-[12deg]">
                <CardArt cardId={14} sizes="96px" className="rounded-xl ring-white/15" />
              </span>
              <span className="absolute left-1/2 top-0 z-10 w-[44%] -translate-x-1/2">
                <CardArt cardId={21} sizes="112px" className="rounded-xl shadow-[0_40px_70px_-30px_hsl(42_80%_10%/0.9),0_0_0_1px_hsl(42_90%_60%/0.35)]" />
              </span>
            </div>
          }
          className="mb-6 sm:mb-8"
        />
      </Container>

      <EntertainmentDisclaimer locale={locale} />

      <JsonLd
        data={[
          webPage({ url, name: t('premium.meta.title'), description: t('premium.meta.description'), locale }),
          product({
            name: `4mytarot ${t('nav.premium')}`,
            description: t('premium.meta.description'),
            url,
            images: PREMIUM_IMAGES,
            offers: [{ name: t('premium.pricing.trial.name'), price: 1.99, currency: 'EUR' }],
          }),
          faqPage(faq),
        ]}
      />
    </>
  )
}

function IncludedPanel({
  title,
  cardId,
  icon,
  tone,
  className,
  children,
}: {
  title: string
  cardId: number
  icon: typeof Sun
  tone?: Tone
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('relative isolate overflow-hidden p-6 sm:p-9', className)}>
      <div className="flex items-start justify-between gap-6">
        <div>
          <IconTile icon={icon} tone={tone} size="lg" />
          <h3 className={cn(h3Class, 'mt-6')}>{title}</h3>
        </div>
        <span aria-hidden className="-mr-1 -mt-1 w-16 shrink-0 rotate-6 sm:w-20">
          <CardArt cardId={cardId} sizes="80px" className="rounded-lg" />
        </span>
      </div>
      <ul className="mt-6 space-y-2">{children}</ul>
    </div>
  )
}

function IncludedRow({ icon: Icon, text, raised }: { icon: typeof Sun; text: string; raised?: boolean }) {
  return (
    <li
      className={cn(
        'flex min-h-14 items-center gap-4 rounded-2xl p-2.5 pr-4 font-medium text-ink ring-1 ring-line',
        raised ? 'bg-surface-raised/90 shadow-[var(--shadow-card)]' : 'bg-surface-sunken/70',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-xl',
          raised ? 'bg-accent-soft text-accent' : 'bg-surface-raised text-accent shadow-[var(--shadow-card)]',
        )}
      >
        <Icon className="size-4" strokeWidth={1.9} />
      </span>
      {text}
    </li>
  )
}
