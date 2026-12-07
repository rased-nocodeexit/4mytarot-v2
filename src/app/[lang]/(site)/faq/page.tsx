/**
 * FAQ (v1 FAQ.tsx): five categories of questions from the translation tables, every
 * answer in the HTML (<details>), FAQPage JSON-LD built from the same list.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight, CreditCard, HelpCircle, MessageCircle, Shield, Sparkles, Stars, type LucideIcon } from 'lucide-react'
import { seoTitle } from '@/features/legal/server'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, h3Class, PageHeader } from '@/ui/page'
import { ButtonLink, Container, Faq } from '@/ui/primitives'

type Props = PageProps<'/[lang]/faq'>

const CATEGORIES: { id: string; titleKey: string; Icon: LucideIcon; questions: [q: string, a: string][] }[] = [
  {
    id: 'general',
    titleKey: 'faqPage.category.general',
    Icon: HelpCircle,
    questions: [
      ['faqPage.general.what.q', 'faqPage.general.what.a'],
      ['faqPage.general.how.q', 'faqPage.general.how.a'],
      ['faqPage.general.accurate.q', 'faqPage.general.accurate.a'],
    ],
  },
  {
    id: 'astroTarot',
    titleKey: 'faqPage.category.astroTarot',
    Icon: Stars,
    questions: [
      ['faqPage.astro.sunMoon.q', 'faqPage.astro.sunMoon.a'],
      ['faqPage.astro.elements.q', 'faqPage.astro.elements.a'],
      ['faqPage.astro.tarotAstro.q', 'faqPage.astro.tarotAstro.a'],
      ['faqPage.astro.majorArcana.q', 'faqPage.astro.majorArcana.a'],
      ['faqPage.astro.reversed.q', 'faqPage.astro.reversed.a'],
      ['faqPage.astro.prediction.q', 'faqPage.astro.prediction.a'],
      ['faqPage.interpret.q', 'faqPage.interpret.a'],
      ['faqPage.meaningLove.q', 'faqPage.meaningLove.a'],
      ['faqPage.layout.q', 'faqPage.layout.a'],
      ['faqPage.combinations.q', 'faqPage.combinations.a'],
    ],
  },
  {
    id: 'pricing',
    titleKey: 'faqPage.category.pricing',
    Icon: CreditCard,
    questions: [
      ['pricesPage.faq.payment.q', 'pricesPage.faq.payment.a'],
      ['pricesPage.faq.trial.q', 'pricesPage.faq.trial.a'],
      ['pricesPage.faq.trialDetails.q', 'pricesPage.faq.trialDetails.a'],
      ['pricesPage.faq.cancel.q', 'pricesPage.faq.cancel.a'],
      ['faqPage.pricing.refund.q', 'faqPage.pricing.refund.a'],
    ],
  },
  {
    id: 'features',
    titleKey: 'faqPage.category.features',
    Icon: Sparkles,
    questions: [
      ['faqPage.features.layouts.q', 'faqPage.features.layouts.a'],
      ['pricesPage.faq.astro.q', 'pricesPage.faq.astro.a'],
      ['faqPage.features.pdf.q', 'faqPage.features.pdf.a'],
      ['faqPage.features.save.q', 'faqPage.features.save.a'],
    ],
  },
  {
    id: 'privacy',
    titleKey: 'faqPage.category.privacy',
    Icon: Shield,
    questions: [
      ['pricesPage.faq.data.q', 'pricesPage.faq.data.a'],
      ['faqPage.privacy.anonymous.q', 'faqPage.privacy.anonymous.a'],
      ['faqPage.privacy.delete.q', 'faqPage.privacy.delete.a'],
    ],
  },
]

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lang = await locale(props)
  const { t } = await getTranslator(lang)
  const title = seoTitle(t('faqPage.meta.title'))
  return pageMetadata({
    locale: lang,
    route: { key: 'faq' },
    title,
    description: t('faqPage.meta.description'),
    image: { url: '/og/faq.jpg', width: 1200, height: 630, alt: title },
  })
}

export default async function FaqPage(props: Props) {
  const lang = await locale(props)
  const { t } = await getTranslator(lang)
  const url = href(lang, { key: 'faq' })
  const categories = CATEGORIES.map((c) => ({
    ...c,
    title: t(c.titleKey),
    items: c.questions.map(([q, a]) => ({ question: t(q), answer: t(a) })),
  }))

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(lang, { key: 'home' }) },
          { name: t('nav.faq'), href: url },
        ]}
      />

      <PageHeader
        eyebrow={t('faqPage.badge')}
        title={t('faqPage.title')}
        titleClassName="break-words text-[clamp(1.9rem,8.6vw,2.5rem)] sm:hyphens-manual sm:text-[3.4rem] lg:text-[4rem]"
        intro={t('faqPage.subtitle')}
        art={<CardFan ids={[5, 9, 2]} />}
        artOnMobile={false}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 pb-4 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-12">
        <nav aria-label={t('faqPage.title')} className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 lg:flex-col lg:gap-1 lg:rounded-3xl lg:bg-surface-sunken lg:p-2 lg:ring-1 lg:ring-line">
            {categories.map(({ id, title, Icon, items }) => (
              <li key={id} className="shrink-0">
                <a
                  href={`#${id}`}
                  className="group flex min-h-11 items-center gap-3 rounded-full bg-surface-raised py-1 pl-1.5 pr-4 text-sm font-semibold text-ink no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition hover:ring-accent/40 lg:rounded-2xl lg:bg-transparent lg:py-1.5 lg:pr-3 lg:shadow-none lg:ring-0 lg:hover:bg-surface-raised lg:hover:shadow-[var(--shadow-card)]"
                >
                  <span
                    aria-hidden
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent transition group-hover:bg-accent group-hover:text-accent-ink lg:rounded-xl"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="whitespace-nowrap lg:flex-1 lg:whitespace-normal">{title}</span>
                  <span
                    aria-hidden
                    className="hidden min-w-7 rounded-full bg-surface-raised px-2 py-0.5 text-center text-xs font-bold tabular-nums text-ink-muted ring-1 ring-line lg:inline"
                  >
                    {items.length}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-12 sm:space-y-16">
          {categories.map(({ id, title, Icon, items }) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
              <div className="mb-5 flex items-center gap-4 sm:mb-6">
                <span
                  aria-hidden
                  className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-card)] ring-1 ring-line"
                >
                  <Icon className="size-5" strokeWidth={1.9} />
                </span>
                <h2 id={`${id}-title`} className={cn(h3Class, 'scroll-mt-28 text-[1.6rem] sm:text-[2rem]')}>
                  {title}
                </h2>
              </div>
              <Faq items={items} prefix={t('faqPage.questionPrefix')} />
            </section>
          ))}
        </div>
      </div>

      <CtaPanel
        title={t('faqPage.stillQuestions')}
        text={t('faqPage.contactUs')}
        action={
          <>
            <ButtonLink href={href(lang, { key: 'reading' })} size="lg">
              {t('faqPage.tryFree')}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink
              href={href(lang, { key: 'contact' })}
              size="lg"
              variant="ghost"
              className="bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15"
            >
              <MessageCircle className="size-4" aria-hidden />
              {t('faqPage.contactButton')}
            </ButtonLink>
          </>
        }
        className="mt-16 sm:mt-24"
      />

      <JsonLd
        data={{
          // One FAQPage entity: the WebPage fields plus the visible questions.
          ...webPage({ url, name: t('faqPage.title'), description: t('faqPage.meta.description'), locale: lang }),
          ...faqPage(categories.flatMap((c) => c.items)),
        }}
      />
    </Container>
  )
}
