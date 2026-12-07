/**
 * Card combinations (v1 CardCombinations): every card that has combinations stored in its
 * card articles (cardArticles.cardCombinations), de-duplicated per card.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ChevronDown, Layers } from 'lucide-react'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { getCardLinkIndex } from '@/features/cards/server'
import { COMBINATIONS_COPY } from '@/features/tarot-content/copy'
import { loadCombinations } from '@/features/tarot-content/data'
import { CtaSpread, EmptyState } from '@/features/tarot-content/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, PageHeader, h3Class, panelClass } from '@/ui/page'
import { ButtonLink, Container, buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'

type Props = PageProps<'/[lang]/guide/combinations'>

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const copy = COMBINATIONS_COPY[locale]
  return pageMetadata({
    locale,
    route: { key: 'guideCombinations' },
    title: copy.title,
    description: copy.metaDescription,
    image: { url: '/og/ratgeber.jpg', width: 1200, height: 630, alt: copy.heading },
  })
}

export default async function CardCombinationsPage(props: Props) {
  const locale = await resolveLocale(props)
  const [cards, index, { t }] = await Promise.all([loadCombinations(locale), getCardLinkIndex(locale), getTranslator(locale)])
  const copy = COMBINATIONS_COPY[locale]
  const L = CARD_LINK_LABELS[locale]
  const url = href(locale, { key: 'guideCombinations' })
  const articleHref = (slug: string) => href(locale, { key: 'cardArticle', slug })

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: L.guide, href: href(locale, { key: 'guide' }) },
            { name: copy.crumb, href: url },
          ]}
        />

        <PageHeader
          eyebrow={
            <>
              {copy.cardsFound}: {cards.length}
            </>
          }
          title={copy.heading}
          intro={<p>{copy.subheading}</p>}
          art={<CardFan ids={[6, 14, 19]} />}
        />

        {cards.length === 0 ? (
          <EmptyState icon={<Layers />}>
            <p className="text-ink-muted">{copy.noData}</p>
          </EmptyState>
        ) : (
          // One collapsible row per card (native <details>): ~760 combinations stay in the HTML
          // without a 60 000 px page. Two columns from lg.
          <div className="grid items-start gap-3 lg:grid-cols-2">
            {cards.map((card) => (
              <section key={card.cardId} id={`card-${card.cardId}`} className="scroll-mt-28">
                <details className={cn(panelClass, 'group overflow-hidden open:shadow-[var(--shadow-float)]')}>
                  <summary className="flex min-h-[5.5rem] cursor-pointer list-none items-center gap-4 p-3 pr-4 transition hover:bg-surface-sunken/50 sm:pr-5 [&::-webkit-details-marker]:hidden">
                    <span className="w-12 shrink-0 transition duration-500 group-open:-rotate-3 sm:w-14">
                      <TarotCardImage cardId={card.cardId} alt={card.cardName} sizes="56px" className="rounded-lg shadow-[var(--shadow-card)]" />
                    </span>
                    <h2 className={cn(h3Class, 'min-w-0 flex-1')}>{card.cardName}</h2>
                    <span className="rounded-full bg-surface-sunken px-2.5 py-0.5 text-xs font-bold text-ink-muted ring-1 ring-line tabular-nums">
                      {card.combinations.length}
                    </span>
                    <span
                      aria-hidden
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-sunken text-ink-muted ring-1 ring-line transition group-open:rotate-180 group-open:bg-accent group-open:text-accent-ink group-open:ring-accent"
                    >
                      <ChevronDown className="size-4" />
                    </span>
                  </summary>
                  <div className="border-t border-line p-3 sm:p-4">
                    <ul className="space-y-2">
                      {card.combinations.map((combo) => {
                        const lex = index.lexicon.get(combo.cardId)?.href
                        return (
                          <li key={combo.cardId} className="rounded-2xl bg-surface-sunken p-4 ring-1 ring-line">
                            {/* ~760 combinations per language: no thumbnail per combination (page weight). */}
                            <h3 className="font-sans text-base font-bold tracking-normal">
                              <span className="font-medium text-ink-muted">{copy.combinedWith}</span>{' '}
                              {lex ? (
                                <Link href={lex} className="text-link no-underline hover:underline">
                                  {combo.cardName}
                                </Link>
                              ) : (
                                <span className="text-accent">{combo.cardName}</span>
                              )}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{combo.description}</p>
                          </li>
                        )
                      })}
                    </ul>
                    <Link href={articleHref(card.slug)} className={buttonClass('secondary', 'md', 'mt-4')}>
                      {copy.viewArticle}
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </details>
              </section>
            ))}
          </div>
        )}

        <CtaPanel
          className="mt-16 sm:mt-20"
          title={t('guide.cta.title')}
          titleAs="p"
          text={t('guide.cta.subtitle')}
          action={
            <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
              {t('guide.cta.button')}
              <ArrowRight className="size-5" aria-hidden />
            </ButtonLink>
          }
          aside={<CtaSpread ids={[6, 14, 19]} />}
        />

        <p className="mb-8">
          <Link href={href(locale, { key: 'guide' })} className={buttonClass('ghost', 'md', '-ml-3 text-ink-muted hover:text-ink')}>
            <ArrowLeft className="size-4" aria-hidden />
            {copy.backToGuide}
          </Link>
        </p>

        <JsonLd
          data={{
            ...itemList({ url, name: copy.heading, items: cards.map((c) => ({ name: c.cardName, href: articleHref(c.slug) })) }),
            description: copy.metaDescription,
          }}
        />
      </Container>
    </div>
  )
}
