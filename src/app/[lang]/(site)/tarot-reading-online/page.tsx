/**
 * Landing page for the head searches ("tarot online legen", "free online tarot reading" …): the
 * instant three-card draw at the top (./QuickDrawTool.client), everything else server-rendered
 * (v1 pages/TarotLegenOnline.tsx).
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Check, Clock, Crown, Gift, Shield, Smartphone, Sparkles, X, Zap, type LucideIcon } from 'lucide-react'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { loadCards } from '@/features/cards/server'
import { ExampleReading } from '@/features/reading/ExampleReading'
import { CardPreview, Steps, howToSchema } from '@/features/reading/Landing'
import { QUICK_DRAW_KEYS } from '@/features/reading/messages'
import { QUICK_DRAW_COPY } from '@/features/reading/quickDrawCopy'
import { QuickDrawTool } from '@/features/reading/QuickDrawTool.client'
import { withoutBrand } from '@/features/reading/server'
import { EntertainmentDisclaimer } from '@/features/reading/ToolContent'
import { FaqBlock, TONE, ToolStage, type Tone } from '@/features/reading/ui'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CtaPanel, PageHeader, PageSection, h2Class, h3Class, overlineClass, panelClass } from '@/ui/page'
import { Badge, ButtonLink, Container } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { ContextLinks } from '@/features/links/ContextLinks'

type Props = PageProps<'/[lang]/tarot-reading-online'>

const FAQ = ['free', 'signup', 'count', 'serious', 'frequency', 'benefit', 'spreads', 'experience', 'others'] as const
const BENEFITS: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'available', icon: Clock, tone: 'accent' },
  { key: 'device', icon: Smartphone, tone: 'accent' },
  { key: 'anonymous', icon: Shield, tone: 'success' },
  { key: 'instant', icon: Zap, tone: 'warning' },
  { key: 'free', icon: Gift, tone: 'ember' },
  { key: 'ai', icon: Sparkles, tone: 'accent' },
]
const COMPARISON = ['appointment', 'privacy', 'cost', 'interpretation', 'archive', 'depth'] as const
const STATS = [{ key: 'variants' }, { key: 'cards' }, { key: 'contexts' }, { key: 'languages' }] as const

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
    route: { key: 'tarotOnline' },
    title: t('tarotOnline.meta.title'),
    description: t('tarotOnline.meta.description'),
    image: { url: '/og/tarot-online.jpg', width: 1200, height: 630, alt: t('tarotOnline.h1') },
  })
}

export default async function TarotOnlinePage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, cards, messages] = await Promise.all([getTranslator(locale), loadCards(locale), pickMessages(locale, QUICK_DRAW_KEYS)])
  const draw = QUICK_DRAW_COPY[locale]
  const url = href(locale, { key: 'tarotOnline' })
  const reading = href(locale, { key: 'reading' })
  const premium = href(locale, { key: 'premium' })
  const faq = FAQ.map((k) => ({ question: t(`tarotOnline.faq.${k}.question`), answer: t(`tarotOnline.faq.${k}.answer`) }))
  const steps = [1, 2, 3, 4].map((n) => ({ title: t(`tarotOnline.howItWorks.step${n}.title`), description: t(`tarotOnline.howItWorks.step${n}.description`) }))
  const spreads = [
    { key: 'dailyCard', href: href(locale, { key: 'dailyCard' }), variant: 'secondary', art: [19] },
    { key: 'basic', href: reading, variant: 'primary', featured: true, art: [18, 1, 19] },
    { key: 'loveCross', href: premium, variant: 'ink', badge: true, crown: true, art: [3, 6, 2, 17, 4] },
    { key: 'decisionMirror', href: premium, variant: 'outline', badge: true, art: [7, 11, 9] },
  ] as const

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: CARD_LINK_LABELS[locale].home, href: href(locale, { key: 'home' }) },
            { name: withoutBrand(t('tarotOnline.meta.title')), href: url },
          ]}
        />

        {/* Compact, without artwork: the cards to draw belong on the first screen, also on a phone. */}
        <PageHeader
          title={t('tarotOnline.h1')}
          intro={t('tarotOnline.intro.text')}
          align="center"
          className="min-h-0 border-b-0 pb-5 pt-3 sm:pb-8 sm:pt-8"
          titleClassName="text-balance text-[2.1rem] leading-[1.04] sm:text-[3.4rem] lg:text-[4rem]"
        />

        <ToolStage aria-label={draw.label} bodyClassName="px-3 py-5 sm:px-10 sm:py-9" footer={<EntertainmentDisclaimer locale={locale} />}>
          <I18nProvider locale={locale} messages={messages}>
            {/* No <Suspense> around it: React would stream the fan into a hidden block at the end of the
                HTML and swap it in by script, so it would not be in place on the first paint. */}
            <QuickDrawTool locale={locale} copy={draw} readingHref={reading} />
          </I18nProvider>
        </ToolStage>

        <PageSection id="how-it-works" title={t('tarotOnline.howItWorks.title')} intro={t('tarotOnline.howItWorks.intro')}>
          <Steps steps={steps} connector />
        </PageSection>

        <ExampleReading locale={locale} />

        <PageSection id="benefits" title={t('tarotOnline.benefits.title')} intro={t('tarotOnline.benefits.subtitle')}>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {BENEFITS.map(({ key, icon: Icon, tone }, i) => (
              <li
                key={key}
                className={cn(
                  // Phones: the icon beside the title (above it, each two-line benefit was a ~210 px card).
                  'relative isolate grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 overflow-hidden rounded-3xl p-5 sm:block sm:p-7',
                  i === 0 ? 'bg-ink-950 text-white ring-1 ring-white/10 dark:bg-ink-900' : 'bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line',
                )}
              >
                {i === 0 ? (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-16 -top-20 -z-10 size-64 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)] blur-2xl"
                  />
                ) : null}
                <span
                  aria-hidden
                  className={cn('row-span-2 grid size-11 place-items-center self-start rounded-2xl sm:mb-6', i === 0 ? 'bg-white/10 text-white ring-1 ring-white/15' : TONE[tone])}
                >
                  <Icon className="size-5" />
                </span>
                <h3 className={cn(h3Class, i === 0 && 'text-white')}>{t(`tarotOnline.benefits.${key}.title`)}</h3>
                <p className={cn('mt-1 leading-relaxed sm:mt-2', i === 0 ? 'text-white/75' : 'text-ink-muted')}>{t(`tarotOnline.benefits.${key}.desc`)}</p>
              </li>
            ))}
          </ul>
        </PageSection>

        <CardPreview locale={locale} />

        <PageSection id="spreads" title={t('tarotOnline.spreads.title')} intro={t('tarotOnline.spreads.subtitle')}>
          <ul className="grid gap-x-3 gap-y-6 pt-3 sm:grid-cols-2 sm:gap-x-4 lg:grid-cols-4">
            {spreads.map((s) => {
              const mid = (s.art.length - 1) / 2
              return (
                <li
                  key={s.key}
                  className={cn(
                    'relative flex flex-col rounded-3xl p-5 pt-6 sm:p-6 sm:pt-7',
                    'featured' in s ? 'bg-accent-soft/70 ring-2 ring-accent' : 'bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line',
                  )}
                >
                  {'badge' in s ? (
                    <Badge className="absolute -top-3 left-6 bg-surface-raised shadow-[var(--shadow-card)]">
                      {'crown' in s ? <Crown className="size-3" aria-hidden /> : null}
                      {t(`tarotOnline.spreads.${s.key}.badge`)}
                    </Badge>
                  ) : null}
                  {/* The spread in miniature: as many real cards as it uses. */}
                  <span aria-hidden className="mb-5 flex h-24 items-end justify-center rounded-2xl bg-surface-sunken/80 px-3 pb-3.5 ring-1 ring-line/60">
                    {s.art.map((id, i) => (
                      <span
                        key={id}
                        className="-mx-1 w-11 shrink-0"
                        style={{ transform: `rotate(${(i - mid) * 7}deg) translateY(${Math.abs(i - mid) * 3}px)` }}
                      >
                        <CardArt cardId={id} sizes="44px" className="rounded-md shadow-[var(--shadow-card)]" />
                      </span>
                    ))}
                  </span>
                  <span className="mb-3 w-fit rounded-full bg-surface-raised px-3 py-1 text-xs font-bold text-ink-muted ring-1 ring-line">
                    {t(`tarotOnline.spreads.${s.key}.cards`)}
                  </span>
                  <h3 className={cn(h3Class, 'break-words lg:text-[1.3rem]')}>{t(`tarotOnline.spreads.${s.key}.title`)}</h3>
                  <p className="mt-2 flex-1 leading-relaxed text-ink-muted">{t(`tarotOnline.spreads.${s.key}.desc`)}</p>
                  <ButtonLink href={s.href} variant={s.variant} className="mt-6 h-auto min-h-11 w-full py-2.5 text-center leading-snug">
                    {t(`tarotOnline.spreads.${s.key}.cta`)}
                  </ButtonLink>
                </li>
              )
            })}
          </ul>
        </PageSection>

        <section aria-labelledby="what-is-tarot" className="py-10 sm:py-14">
          <div className={cn(panelClass, 'relative isolate grid items-center gap-10 overflow-hidden p-6 sm:p-10 md:grid-cols-[minmax(0,1fr)_auto] lg:p-14')}>
            <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-40 -top-40 -z-10 h-96 w-[36rem] opacity-40 blur-3xl" />
            <div>
              <p className={cn(overlineClass, 'mb-4 inline-flex items-center gap-2 text-accent before:size-1.5 before:rounded-full before:bg-highlight')}>
                {t('tarotOnline.whatIsTarot.intro')}
              </p>
              <h2 id="what-is-tarot" className={h2Class}>
                {t('tarotOnline.whatIsTarot.title')}
              </h2>
              <p className="mt-3 font-serif text-xl text-ink-muted">{t('tarotOnline.whatIsTarot.subtitle')}</p>
              <p className="mt-4 leading-relaxed text-ink-muted">{t('tarotOnline.whatIsTarot.text')}</p>
              <dl className="mt-8 grid max-w-md grid-cols-2 gap-3">
                {[
                  { n: 22, label: 'majorArcana' },
                  { n: 56, label: 'minorArcana' },
                ].map(({ n, label }) => (
                  <div key={label} className="rounded-2xl bg-surface-sunken p-4 ring-1 ring-line/60">
                    <dt className="sr-only">{t(`tarotOnline.whatIsTarot.${label}`)}</dt>
                    <dd className="font-serif text-5xl font-[450] leading-none text-accent">{n}</dd>
                    <dd className="mt-2 text-sm font-bold text-ink">{t(`tarotOnline.whatIsTarot.${label}`)}</dd>
                    <dd className="mt-0.5 text-xs leading-relaxed text-ink-muted">{t(`tarotOnline.whatIsTarot.${label}Desc`)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <ul className="flex items-start justify-center">
              {[0, 6, 14].map((id, i) => (
                <li
                  key={id}
                  className={cn(
                    '-mx-2 w-24 transition duration-500 hover:z-20 hover:-translate-y-1.5 motion-reduce:hover:translate-y-0 md:w-28 lg:w-32',
                    i === 0 && 'translate-y-4 -rotate-6',
                    i === 1 && 'z-10 scale-110',
                    i === 2 && 'translate-y-4 rotate-6',
                  )}
                >
                  <TarotCardImage cardId={id} alt={`${cards.name(id)} – ${t('alt.tarotCardSuffix')}`} sizes="128px" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <PageSection id="stats" eyebrow={t('tarotOnline.stats.badge')} title={t('tarotOnline.stats.title')} tone="tint">
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {STATS.map(({ key }) => (
              <div key={key} className="flex flex-col rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6">
                <dt className="order-2 mt-3 text-sm font-bold text-ink">{t(`tarotOnline.stats.${key}.label`)}</dt>
                <dd className="order-1 font-serif text-4xl font-[450] leading-none text-accent sm:text-5xl">{t(`tarotOnline.stats.${key}.value`)}</dd>
                <dd className="order-3 mt-1 text-xs leading-relaxed text-ink-muted">{t(`tarotOnline.stats.${key}.desc`)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-2xl font-serif text-xl leading-snug text-ink">{t('tarotOnline.stats.tagline')}</p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('tarotOnline.stats.stylesNote')}</p>
        </PageSection>

        <PageSection id="comparison" title={t('tarotOnline.comparison.title')} intro={t('tarotOnline.comparison.subtitle')} className="pt-0 sm:pt-2">
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-surface-sunken p-6 ring-1 ring-line sm:p-8">
              <h3 className={cn(h3Class, 'border-b border-line pb-4 text-ink-muted')}>{t('tarotOnline.comparison.traditional.title')}</h3>
              <ul className="mt-5 space-y-4">
                {COMPARISON.map((k) => (
                  <li key={k} className="flex items-start gap-3 text-ink-muted">
                    <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-surface-raised ring-1 ring-line">
                      <X className="size-3.5" />
                    </span>
                    {t(`tarotOnline.comparison.${k}.traditional`)}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(160deg,var(--color-uv-600),var(--color-uv-800))] p-6 text-white shadow-[var(--shadow-float)] ring-1 ring-white/10 sm:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_68%/0.35),transparent)] blur-2xl"
              />
              <h3 className={cn(h3Class, 'border-b border-white/20 pb-4 text-white')}>{t('tarotOnline.comparison.online.title')}</h3>
              <ul className="mt-5 space-y-4">
                {COMPARISON.map((k) => (
                  <li key={k} className="flex items-start gap-3 text-white/90">
                    <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-white text-uv-700">
                      <Check className="size-3.5" />
                    </span>
                    {t(`tarotOnline.comparison.${k}.online`)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </PageSection>

        <section aria-labelledby="why-us" className="py-10 sm:py-14">
          <div className={cn(panelClass, 'relative grid gap-6 overflow-hidden p-6 sm:p-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-14 lg:p-14')}>
            <span aria-hidden className="pointer-events-none absolute -top-6 right-8 font-serif text-[10rem] leading-none text-accent/10">
              „
            </span>
            <h2 id="why-us" className={h2Class}>
              {t('tarotOnline.whyUs.title')}
            </h2>
            <p className="relative font-serif text-xl leading-relaxed text-ink sm:text-2xl">{t('tarotOnline.whyUs.text')}</p>
          </div>
        </section>

        <ContextLinks locale={locale} set="free" exclude={['tarotOnline']} />
        <FaqBlock title={t('tarotOnline.faq.title')} items={faq} />

        <CtaPanel
          title={t('tarotOnline.finalCta.title')}
          text={t('tarotOnline.finalCta.text')}
          action={
            <ButtonLink href={reading} size="lg">
              <Sparkles className="size-5" aria-hidden />
              {t('tarotOnline.finalCta.button')}
            </ButtonLink>
          }
        />

        <JsonLd
          data={[
            webApplication({ url, name: t('tarotOnline.h1'), description: t('tarotOnline.meta.description'), locale }),
            faqPage(faq),
            howToSchema(t('tarotOnline.howItWorks.title'), steps),
          ]}
        />
      </Container>
    </div>
  )
}
