/**
 * Card combinations hub (v1 CardCombinations). Until 2026-12 this one page carried every
 * combination (~690, 1.4–1.6 MB of HTML); now it introduces the topic and links each card to
 * its group page (/de/ratgeber/kombinationen/kelche/#card-50), where the full combinations are.
 * Combinations come from the card articles (cardArticles.cardCombinations), de-duplicated per card.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Layers } from 'lucide-react'
import { groupOfCard } from '@core/data/tarotGroups'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { COMBINATION_GROUPS_COPY } from '@/features/tarot-content/combinationGroups'
import { COMBINATIONS_COPY } from '@/features/tarot-content/copy'
import { loadCombinations } from '@/features/tarot-content/data'
import { CtaSpread, EmptyState } from '@/features/tarot-content/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { COMBINATION_GROUPS } from '@/routes/groups'
import { href } from '@/routes/registry'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, PageHeader, PageSection, h3Class, panelClass } from '@/ui/page'
import { ButtonLink, Container, buttonClass } from '@/ui/primitives'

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
  const [cards, { t }] = await Promise.all([loadCombinations(locale), getTranslator(locale)])
  const copy = COMBINATIONS_COPY[locale]
  const groupsCopy = COMBINATION_GROUPS_COPY[locale]
  const L = CARD_LINK_LABELS[locale]
  const url = href(locale, { key: 'guideCombinations' })
  const groups = COMBINATION_GROUPS.map((group) => {
    const groupCards = cards.filter((c) => groupOfCard(c.cardId) === group)
    return {
      group,
      href: href(locale, { key: 'guideCombinationsGroup', group }),
      text: groupsCopy.groups[group],
      cards: groupCards,
      total: groupCards.reduce((n, c) => n + c.combinations.length, 0),
    }
  }).filter((g) => g.cards.length > 0)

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
          intro={
            <>
              <p>{copy.subheading}</p>
              <p>{groupsCopy.hubIntro}</p>
            </>
          }
          art={<CardFan ids={[6, 14, 19]} />}
        />

        {groups.length === 0 ? (
          <EmptyState icon={<Layers />}>
            <p className="text-ink-muted">{copy.noData}</p>
          </EmptyState>
        ) : (
          <PageSection id="groups" title={groupsCopy.groupsHeading} className="pt-0 sm:pt-0">
            <div className="grid items-start gap-4 lg:grid-cols-2">
              {groups.map((g) => (
                <section key={g.group} className={cn(panelClass, 'p-5 sm:p-6')}>
                  <h2 className={h3Class}>
                    <Link href={g.href} className="text-ink no-underline hover:text-link hover:underline">
                      {g.text.h1}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{g.text.intro}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {g.cards.map((card) => (
                      <li key={card.cardId}>
                        <Link
                          href={`${g.href}#card-${card.cardId}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-surface-sunken px-3 py-1 text-sm text-ink no-underline ring-1 ring-line hover:ring-accent"
                        >
                          {card.cardName}
                          <span className="text-xs font-bold text-ink-muted tabular-nums">{card.combinations.length}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={g.href} className={buttonClass('secondary', 'md', 'mt-5')}>
                    {groupsCopy.showAll(g.total)}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </section>
              ))}
            </div>
          </PageSection>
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
            ...itemList({ url, name: copy.heading, items: groups.map((g) => ({ name: g.text.h1, href: g.href })) }),
            description: copy.metaDescription,
          }}
        />
      </Container>
    </div>
  )
}
