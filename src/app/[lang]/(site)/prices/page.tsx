/**
 * Prices (v1 Preise.tsx): five plans, coupon field, guarantee, the Decision Mirror
 * highlight and the pricing FAQ. Every plan, price and answer is in the server HTML; the
 * checkout island only adds the buttons, the coupon and the signed-in state.
 *
 * Page kit: PageHeader with a card fan → coupon → plan cards (the popular plan is the one
 * highlighted card; every card has the same anatomy: name, price, button, then the
 * features, so the lists line up for comparison; the subscriptions below, side by side) →
 * guarantee strip → the Decision Mirror on real card art → FAQ.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AlertTriangle, BadgeCheck, CalendarCheck, Check, Crown, Eye, Infinity as InfinityIcon, Lock, Minus, Shield, Sparkles, Star, Zap } from 'lucide-react'
import { IconTile, Pill, TONE_SOFT } from '@/features/marketing/ui'
import { CheckoutProvider, CouponField, PlanButton, PlanFrame } from '@/features/pricing/Checkout.client'
import { checkoutLabels } from '@/features/pricing/labels'
import { PLANS, PRICE_FAQ, type PlanIcon, type PlanId } from '@/features/pricing/plans'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { getPageContent } from '@/server/content'
import { JsonLd, PREMIUM_IMAGES, faqPage, product, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { OrbitArt } from '@/ui/decor'
import { CardArt, CardFan, h2Class, h3Class, OverlinePill, PageHeader, panelClass, tintClass } from '@/ui/page'
import { ButtonLink, Container, Faq } from '@/ui/primitives'

type Props = PageProps<'/[lang]/prices'>

const ICONS: Record<PlanIcon, typeof Zap> = { zap: Zap, star: Star, crown: Crown }

/** Six-column grid: free · trial (highlighted, first on phones) · single, then the two subscriptions side by side. */
const LAYOUT: Record<PlanId, string> = {
  free: 'lg:col-span-2',
  trial: 'order-first md:order-none lg:col-span-2',
  premium: 'md:col-span-2 lg:col-span-2',
  monthly: 'lg:col-span-3',
  yearly: 'lg:col-span-3',
}

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

/** CMS title/subtitle (pageContents "prices") with the translation fallback, as v1 getText(). */
async function heroTexts(locale: Locale) {
  const [{ t }, cms] = await Promise.all([getTranslator(locale), getPageContent('prices', locale)])
  return {
    title: cms.title?.content || t('pricesPage.title'),
    subtitle: cms.subtitle?.content || t('pricesPage.subtitle'),
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  return pageMetadata({
    locale,
    route: { key: 'prices' },
    title: t('pricesPage.meta.title'),
    description: t('pricesPage.meta.description'),
    image: { url: '/og/premium.jpg', width: 1200, height: 630, alt: t('pricesPage.title') },
  })
}

export default async function PricesPage(props: Props) {
  const locale = await resolveLocale(props)
  const translator = await getTranslator(locale)
  const { t } = translator
  const { title, subtitle } = await heroTexts(locale)
  const url = href(locale, { key: 'prices' })
  const faq = PRICE_FAQ.map((f) => ({ question: t(f.q), answer: t(f.a) }))
  // The three positions of the Decision Mirror, each on a card that speaks to it. Icon colours
  // on the white badge stay the light-theme values in both themes.
  const mirror = [
    { icon: Sparkles, text: t('pricesPage.decisionMirror.position1'), tone: 'success' as const, cardId: 19, onCard: 'text-[hsl(152_60%_30%)]' },
    { icon: AlertTriangle, text: t('pricesPage.decisionMirror.position2'), tone: 'warning' as const, cardId: 18, onCard: 'text-[hsl(30_80%_34%)]' },
    { icon: Eye, text: t('pricesPage.decisionMirror.position3'), tone: 'accent' as const, cardId: 2, onCard: 'text-uv-700' },
  ]
  const guarantee = [
    { key: 'cancelAnytime', icon: CalendarCheck },
    { key: 'noMinTerm', icon: InfinityIcon },
    { key: 'securePayment', icon: Lock },
  ] as const

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.prices'), href: url },
        ]}
      />

      <CheckoutProvider
        locale={locale}
        loginHref={href(locale, { key: 'login' })}
        readingHref={href(locale, { key: 'reading' })}
        labels={checkoutLabels(translator)}
      >
        <PageHeader
          title={title}
          intro={subtitle}
          actions={<CouponField className="w-full max-w-md" />}
          art={<CardFan ids={[64, 21, 10]} className="max-w-[23rem]" />}
          artOnMobile={false}
          className="lg:pb-12"
        />

        <ul className="reveal grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          {PLANS.map((plan) => {
            const Icon = ICONS[plan.icon]
            const hero = Boolean(plan.popular)
            const wide = plan.isSubscription && !hero
            const single = plan.id === 'premium'
            return (
              <li key={plan.id} id={plan.id} className={cn('flex scroll-mt-28', LAYOUT[plan.id], hero && 'lg:-mt-5')}>
                <PlanFrame
                  planId={plan.id}
                  popular={plan.popular}
                  dark={hero}
                  className={cn(
                    'group/plan relative isolate flex w-full flex-col overflow-hidden rounded-[1.75rem] p-6 text-ink transition duration-500 ease-out hover:-translate-y-1 sm:p-8',
                    hero
                      ? 'aura-ring bg-[radial-gradient(120%_60%_at_50%_0%,hsl(41_48%_13%),hsl(40_12%_4.5%)_62%)] shadow-[0_50px_120px_-50px_hsl(42_85%_52%/0.75)] lg:py-12'
                      : 'glass hover:shadow-[var(--sh-glow)]',
                  )}
                >
                  {/* A foil hairline along the top edge; on the featured plan also light and gold dust. */}
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-x-10 top-0 -z-10 h-px bg-[linear-gradient(90deg,transparent,var(--aura-1),transparent)] transition-opacity duration-500',
                      hero ? 'opacity-100' : 'opacity-0 group-hover/plan:opacity-70',
                    )}
                  />
                  {hero ? (
                    <>
                      <div aria-hidden className="stars absolute inset-0 -z-10 opacity-60" />
                      <div aria-hidden className="absolute -top-40 left-1/2 -z-10 size-[26rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_85%_55%/0.4),transparent)] blur-2xl" />
                      <div aria-hidden className="halo absolute -right-28 -top-28 -z-10 size-72 opacity-60" />
                    </>
                  ) : null}
                  <div className={cn('flex flex-1 flex-col', wide && 'lg:flex-row lg:gap-10')}>
                    <div className={cn('flex flex-col', wide && 'lg:w-[46%] lg:shrink-0')}>
                      <span
                        aria-hidden
                        className={cn(
                          'grid size-12 place-items-center rounded-full',
                          hero
                            ? 'bg-[linear-gradient(135deg,var(--aura-1),var(--aura-2))] text-[hsl(38_40%_8%)] shadow-[var(--sh-glow)]'
                            : 'text-accent ring-1 ring-inset ring-accent/40',
                        )}
                      >
                        <Icon className="size-5" strokeWidth={1.6} />
                      </span>
                      <h2 className={cn(h3Class, 'mt-6 sm:text-[1.9rem]', hero && 'pr-20')}>{t(plan.nameKey)}</h2>
                      <p className="mt-1.5 text-[0.95rem] leading-snug text-ink-muted lg:min-h-[2.6em]">{t(plan.descriptionKey)}</p>

                      <p className="mt-7 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span
                          className={cn(
                            'font-serif leading-none tracking-[-0.02em] tabular-nums',
                            hero ? 'aura-text text-[3.4rem] sm:text-[4.2rem]' : 'text-[3rem] text-ink sm:text-[3.6rem]',
                          )}
                        >
                          {t(plan.priceKey)}
                        </span>
                        {plan.periodKey ? <span className="text-[0.95rem] font-semibold text-ink-muted">{t(plan.periodKey)}</span> : null}
                      </p>
                      <div className="mt-3 md:min-h-7">
                        {plan.savingsKey ? (
                          <Pill tone="success" className="ring-1 ring-[hsl(152_60%_40%/0.2)]">
                            {t(plan.savingsKey)}
                          </Pill>
                        ) : null}
                      </div>

                      <div className="mt-6">
                        {plan.isPaid ? (
                          <PlanButton planId={plan.id} tone={hero ? 'primary' : undefined} />
                        ) : (
                          <ButtonLink href={href(locale, { key: 'reading' })} variant="secondary" size="lg" className="w-full">
                            {t('pricesPage.startFree')}
                          </ButtonLink>
                        )}
                      </div>
                    </div>

                    <ul
                      className={cn(
                        'mt-7 grid content-start gap-x-6 gap-y-3 border-t border-line pt-6 text-[0.95rem] leading-snug',
                        wide && 'sm:grid-cols-2 lg:mt-0 lg:flex-1 lg:grid-cols-1 lg:content-center lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0',
                        single && 'md:grid-cols-2 lg:grid-cols-1',
                      )}
                    >
                      {plan.featureKeys.map((key) => (
                        <li key={key} className="flex items-start gap-3">
                          <span
                            aria-hidden
                            className={cn(
                              'mt-px grid size-5 shrink-0 place-items-center rounded-full',
                              hero ? 'bg-[linear-gradient(135deg,var(--aura-1),var(--aura-2))] text-[hsl(38_40%_8%)]' : 'text-accent ring-1 ring-inset ring-accent/40',
                            )}
                          >
                            <Check className="size-3" strokeWidth={3} />
                          </span>
                          <span className="text-ink">{t(key)}</span>
                        </li>
                      ))}
                      {plan.limitationKeys.map((key) => (
                        <li key={key} className="flex items-start gap-3 text-ink-muted">
                          <span aria-hidden className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-surface-sunken ring-1 ring-line">
                            <Minus className="size-3" />
                          </span>
                          {t(key)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </PlanFrame>
              </li>
            )
          })}
        </ul>
      </CheckoutProvider>

      <section
        aria-labelledby="guarantee"
        className={cn(
          tintClass,
          'mt-4 flex flex-col gap-5 p-5 sm:p-6 lg:mt-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:rounded-full lg:py-3 lg:pl-3 lg:pr-8',
        )}
      >
        <h2
          id="guarantee"
          className="inline-flex w-fit items-center gap-2.5 rounded-full bg-surface-raised py-2 pl-2 pr-5 font-sans text-[0.95rem] font-bold tracking-normal text-ink shadow-[var(--shadow-card)] ring-1 ring-line"
        >
          <span aria-hidden className={cn('grid size-8 place-items-center rounded-full', TONE_SOFT.success)}>
            <Shield className="size-4" />
          </span>
          {t('pricesPage.guarantee.title')}
        </h2>
        <ul className="grid gap-3 text-[0.95rem] font-semibold text-ink sm:grid-cols-3 sm:gap-6">
          {guarantee.map(({ key, icon: GIcon }) => (
            <li key={key} className="flex items-center gap-2.5">
              <GIcon aria-hidden className="size-4 shrink-0 text-accent" />
              {t(`pricesPage.guarantee.${key}`)}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="decision-mirror" className="py-12 sm:py-20">
        <div className={cn(panelClass, 'grid overflow-hidden md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]')}>
          <div className="relative isolate flex min-h-80 items-center justify-center overflow-hidden bg-ink-950 px-6 pb-14 pt-12 dark:bg-ink-900 sm:min-h-96">
            <div
              aria-hidden
              className="absolute left-1/2 top-1/2 -z-10 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)] blur-2xl"
            />
            <OrbitArt bare rings={4} className="absolute left-1/2 top-1/2 -z-10 w-[40rem] -translate-x-1/2 -translate-y-1/2 text-white/[0.08]" />
            <div aria-hidden className="flex items-end justify-center gap-3 sm:gap-4">
              {mirror.map((pos, i) => (
                <span
                  key={pos.text}
                  className={cn(
                    'relative w-24 sm:w-32 md:w-28 lg:w-32',
                    i === 0 && 'translate-y-3 -rotate-6',
                    i === 1 && '-translate-y-3',
                    i === 2 && 'translate-y-3 rotate-6',
                  )}
                >
                  <CardArt cardId={pos.cardId} sizes="128px" className="rounded-xl ring-white/15" />
                  <span
                    className={cn(
                      'absolute -bottom-4 left-1/2 grid size-10 -translate-x-1/2 place-items-center rounded-full bg-white shadow-lg ring-4 ring-ink-950 dark:ring-ink-900',
                      pos.onCard,
                    )}
                  >
                    <pos.icon className="size-4" strokeWidth={2.2} />
                  </span>
                </span>
              ))}
            </div>
          </div>
          <div className="p-6 sm:p-10 lg:p-12">
            <Pill tone="accent" className="py-1.5">
              <Crown className="size-3.5" aria-hidden />
              {t('pricesPage.decisionMirror.exclusive')}
            </Pill>
            <h2 id="decision-mirror" className={cn(h2Class, 'mt-5')}>
              {t('pricesPage.decisionMirror.title')}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('pricesPage.decisionMirror.description')}</p>
            <ul className="mt-7 space-y-2.5">
              {mirror.map((pos) => (
                <li
                  key={pos.text}
                  className="flex items-center gap-3 rounded-2xl bg-surface-sunken/70 p-2.5 pr-4 text-[0.97rem] leading-snug text-ink ring-1 ring-line"
                >
                  <IconTile icon={pos.icon} tone={pos.tone} size="sm" />
                  {pos.text}
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-start gap-2 text-sm font-medium text-ink-muted">
              <BadgeCheck aria-hidden className="mt-px size-4 shrink-0 text-accent" />
              {t('pricesPage.decisionMirror.included')}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="price-faq" className="grid gap-8 pb-16 sm:pb-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <OverlinePill className="mb-5">{t('nav.prices')}</OverlinePill>
          <h2 id="price-faq" className={h2Class}>
            {t('pricesPage.faq.title')}
          </h2>
        </div>
        <Faq items={faq} />
      </section>

      <JsonLd
        data={[
          webPage({ url, name: t('pricesPage.meta.title'), description: t('pricesPage.meta.description'), locale }),
          product({
            name: '4mytarot Premium',
            description: t('pricesPage.meta.description'),
            url,
            images: PREMIUM_IMAGES,
            offers: PLANS.filter((p) => p.isPaid).map((p) => ({ name: t(p.nameKey), price: p.price, currency: 'EUR' })),
          }),
          faqPage(faq),
        ]}
      />
    </Container>
  )
}
