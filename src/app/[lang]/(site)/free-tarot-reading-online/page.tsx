/** Landing page "Tarot legen online kostenlos" (v1 pages/TarotOnlineKostenlos.tsx), fully server-rendered. */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight, Check, Clock, Crown, Eye, Gift, Shield, Sparkles, Star, UserX, X, Zap, type LucideIcon } from 'lucide-react'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { CardPreview, Steps, howToSchema } from '@/features/reading/Landing'
import { withoutBrand } from '@/features/reading/server'
import { FaqBlock, TONE, type Tone } from '@/features/reading/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CardFan, CtaPanel, PageHeader, PageSection, SectionTitle, h3Class, panelClass } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'

type Props = PageProps<'/[lang]/free-tarot-reading-online'>

/** Each free feature with the card that fits it (the site's own artwork). */
const FEATURES: { key: string; icon: LucideIcon; tone: Tone; cardId: number }[] = [
  { key: 'reading', icon: Gift, tone: 'success', cardId: 1 },
  { key: 'daily', icon: Star, tone: 'warning', cardId: 19 },
  { key: 'noSignup', icon: UserX, tone: 'accent', cardId: 0 },
  { key: 'noHidden', icon: Eye, tone: 'accent', cardId: 2 },
]
const WHY_FREE = [
  { key: 'anytime', icon: Clock },
  { key: 'anonymous', icon: Shield },
  { key: 'instant', icon: Zap },
  { key: 'test', icon: Gift },
  { key: 'quality', icon: Sparkles },
] as const
const COMPARISON = [
  { key: 'threeCard', free: true },
  { key: 'dailyCard', free: true },
  { key: 'fiveCard', free: false },
  { key: 'celtic', free: false },
  { key: 'decision', free: false },
  { key: 'astro', free: false },
  { key: 'save', free: false },
  { key: 'impulse', free: false },
] as const
const FAQ = ['reallyFree', 'signup', 'hidden', 'difference', 'data'] as const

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
    route: { key: 'tarotFree' },
    title: t('tarotFree.meta.title'),
    description: t('tarotFree.meta.description'),
    image: { url: '/og/tarot-online.jpg', width: 1200, height: 630, alt: t('tarotFree.h1') },
  })
}

export default async function TarotFreePage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const url = href(locale, { key: 'tarotFree' })
  const reading = href(locale, { key: 'reading' })
  const faq = FAQ.map((k) => ({ question: t(`tarotFree.faq.${k}.question`), answer: t(`tarotFree.faq.${k}.answer`) }))
  const steps = [1, 2, 3, 4].map((n) => ({ title: t(`tarotOnline.howItWorks.step${n}.title`), description: t(`tarotOnline.howItWorks.step${n}.description`) }))
  const yes = (
    <span className={cn('mx-auto grid size-8 place-items-center rounded-full', TONE.success)}>
      <Check className="size-4" aria-label="✓" />
    </span>
  )
  const no = (
    <span className="mx-auto grid size-8 place-items-center rounded-full bg-surface-sunken text-ink-muted ring-1 ring-line">
      <X className="size-4" aria-label="–" />
    </span>
  )
  const premiumYes = (
    <span className={cn('mx-auto grid size-8 place-items-center rounded-full', TONE.accent)}>
      <Check className="size-4" aria-label="✓" />
    </span>
  )

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: CARD_LINK_LABELS[locale].home, href: href(locale, { key: 'home' }) },
            { name: withoutBrand(t('tarotFree.meta.title')), href: url },
          ]}
        />

        {/* The Fool, The Sun, The World: a free start with everything open. */}
        <PageHeader
          eyebrow={t('tarotFree.badge')}
          title={t('tarotFree.h1')}
          intro={t('tarotFree.intro.text')}
          actions={
            <ButtonLink href={reading} size="lg">
              <Sparkles className="size-5" aria-hidden />
              {t('tarotFree.cta.button')}
            </ButtonLink>
          }
          art={<CardFan ids={[0, 19, 21]} />}
        />

        <PageSection id="free-features" title={t('tarotFree.freeFeatures.title')} intro={t('tarotFree.freeFeatures.subtitle')} className="pt-4 sm:pt-6">
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {FEATURES.map(({ key, icon: Icon, tone, cardId }) => (
              <li
                key={key}
                className="group relative isolate flex flex-col overflow-hidden rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6"
              >
                <span aria-hidden className="absolute -right-3 -top-4 -z-10 w-[4.5rem] rotate-12 transition duration-500 group-hover:rotate-6">
                  <CardArt cardId={cardId} sizes="72px" className="rounded-lg" />
                </span>
                <span aria-hidden className={cn('mb-4 grid size-11 place-items-center rounded-2xl ring-4 ring-surface-raised sm:mb-8', TONE[tone])}>
                  <Icon className="size-5" />
                </span>
                <h3 className={h3Class}>{t(`tarotFree.freeFeatures.${key}.title`)}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{t(`tarotFree.freeFeatures.${key}.desc`)}</p>
              </li>
            ))}
          </ul>
        </PageSection>

        <CardPreview locale={locale} />

        <section aria-labelledby="why-free" className="grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle
            id="why-free"
            title={t('tarotFree.whyFree.title')}
            intro={t('tarotFree.whyFree.subtitle')}
            className="mb-0 lg:sticky lg:top-28 lg:self-start"
          />
          <ul className={cn(panelClass, 'divide-y divide-line px-5 sm:px-7')}>
            {WHY_FREE.map(({ key, icon: Icon }) => (
              <li key={key} className="flex items-center gap-4 py-4 text-ink sm:py-5">
                <span aria-hidden className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', TONE.success)}>
                  <Icon className="size-5" />
                </span>
                <span className="leading-relaxed">{t(`tarotFree.whyFree.${key}`)}</span>
              </li>
            ))}
          </ul>
        </section>

        <PageSection id="comparison" title={t('tarotFree.comparison.title')} intro={t('tarotFree.comparison.subtitle')}>
          <div className="relative overflow-x-auto rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
            <table className="w-full min-w-[34rem] text-left">
              <thead>
                <tr className="bg-surface-sunken text-xs font-bold uppercase tracking-wider text-ink-muted">
                  <th scope="col" className="w-1/2 px-5 py-4 sm:px-7">
                    <span className="sr-only">{t('tarotFree.comparison.title')}</span>
                  </th>
                  <th scope="col" className="px-5 py-4 text-center">
                    <span className={cn('inline-flex rounded-full px-3 py-1 normal-case tracking-normal', TONE.success)}>
                      {t('tarotFree.comparison.free.title')}
                    </span>
                  </th>
                  <th scope="col" className="px-5 py-4 text-center">
                    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 normal-case tracking-normal', TONE.accent)}>
                      <Crown className="size-3" aria-hidden />
                      {t('tarotFree.comparison.premium.title')}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {COMPARISON.map((row) => (
                  <tr key={row.key} className="transition hover:bg-surface-sunken/50">
                    <th scope="row" className="px-5 py-4 font-medium text-ink sm:px-7">
                      {t(`tarotFree.comparison.feature.${row.key}`)}
                    </th>
                    <td className="px-5 py-4">{row.free ? yes : no}</td>
                    <td className="bg-accent-soft/30 px-5 py-4">{premiumYes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-8 text-center">
            <ButtonLink href={href(locale, { key: 'premium' })} variant="secondary" size="lg" className="group">
              <Crown className="size-4 text-accent" aria-hidden />
              {t('tarotFree.comparison.moreInfo')}
              <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
            </ButtonLink>
          </p>
        </PageSection>

        <PageSection id="how-it-works" title={t('tarotOnline.howItWorks.title')} intro={t('tarotOnline.howItWorks.subtitle')} tone="tint">
          <Steps steps={steps} connector />
        </PageSection>

        <ContextLinks locale={locale} set="free" exclude={['tarotFree']} />
        <FaqBlock title={t('tarotFree.faq.title')} items={faq} />

        <CtaPanel
          title={t('cta.title')}
          text={
            <>
              <p>{t('cta.subtitle')}</p>
              <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20">
                <Gift className="size-3.5" aria-hidden />
                {t('tarotFree.cta.final')}
              </p>
            </>
          }
          action={
            <>
              <ButtonLink href={reading} size="lg">
                <Sparkles className="size-5" aria-hidden />
                {t('tarotFree.cta.button')}
              </ButtonLink>
              <ButtonLink href={href(locale, { key: 'dailyCard' })} size="lg" variant="ghost" className="text-white ring-1 ring-white/25 hover:bg-white/10">
                <Star className="size-5" aria-hidden />
                {t('tarotFree.freeFeatures.daily.title')}
              </ButtonLink>
            </>
          }
        />

        <JsonLd
          data={[
            webApplication({ url, name: t('tarotFree.h1'), description: t('tarotFree.meta.description'), locale }),
            faqPage(faq),
            howToSchema(t('tarotFree.h1'), steps),
          ]}
        />
      </Container>
    </div>
  )
}
