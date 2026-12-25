/**
 * Card combinations of one card group (/de/ratgeber/kombinationen/kelche/): the Major Arcana or
 * one suit, every card with its full combination list. Split from the hub in 2026-12 (the single
 * page was 1.4–1.6 MB of HTML); the hub links each card here by its anchor (#card-50).
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Layers } from 'lucide-react'
import { TAROT_GROUP_NAMES } from '@core/data/tarotGroupContent'
import { groupOfCard } from '@core/data/tarotGroups'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { getCardLinkIndex } from '@/features/cards/server'
import { CombinationCards } from '@/features/tarot-content/CombinationCards'
import { COMBINATION_GROUPS_COPY } from '@/features/tarot-content/combinationGroups'
import { COMBINATIONS_COPY } from '@/features/tarot-content/copy'
import { loadCombinations } from '@/features/tarot-content/data'
import { CtaSpread, EmptyState } from '@/features/tarot-content/ui'
import { getTranslator } from '@/i18n/server'
import { COMBINATION_GROUPS, TAROT_GROUP_SLUGS, groupFromSlug, isCombinationGroup, type CombinationGroup } from '@/routes/groups'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardFan, CtaPanel, PageHeader } from '@/ui/page'
import { ButtonLink, Container, buttonClass } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; group: string }> }

/** The app folder is addressed by the English slug (the proxy rewrites localised URLs). */
export function generateStaticParams() {
  return COMBINATION_GROUPS.map((group) => ({ group: TAROT_GROUP_SLUGS.en[group] }))
}

async function resolveParams(props: Props): Promise<{ locale: Locale; group: CombinationGroup }> {
  const { lang, group: slug } = await props.params
  if (!isLocale(lang)) notFound()
  const group = groupFromSlug('en', slug)
  if (!group || !isCombinationGroup(group)) notFound()
  return { locale: lang, group }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, group } = await resolveParams(props)
  const text = COMBINATION_GROUPS_COPY[locale].groups[group]
  return pageMetadata({
    locale,
    route: { key: 'guideCombinationsGroup', group },
    title: text.title,
    description: text.description,
    image: { url: '/og/ratgeber.jpg', width: 1200, height: 630, alt: text.h1 },
  })
}

/** Header art: three cards of the group. */
const HEADER_CARDS: Record<CombinationGroup, [number, number, number]> = {
  major: [6, 0, 21],
  wands: [23, 22, 35],
  cups: [37, 36, 49],
  swords: [51, 50, 63],
  pentacles: [65, 64, 77],
}

export default async function CombinationGroupPage(props: Props) {
  const { locale, group } = await resolveParams(props)
  const [all, index, { t }] = await Promise.all([loadCombinations(locale), getCardLinkIndex(locale), getTranslator(locale)])
  const cards = all.filter((c) => groupOfCard(c.cardId) === group)
  const copy = COMBINATIONS_COPY[locale]
  const groupsCopy = COMBINATION_GROUPS_COPY[locale]
  const text = groupsCopy.groups[group]
  const L = CARD_LINK_LABELS[locale]
  const hubUrl = href(locale, { key: 'guideCombinations' })
  const url = href(locale, { key: 'guideCombinationsGroup', group })
  const indexableArticles = new Set([...index.articles.values()].filter((a) => a.indexable).map((a) => a.href))
  const article = (slug: string) => {
    const to = href(locale, { key: 'cardArticle', slug })
    return { href: to, indexable: indexableArticles.has(to) }
  }
  // The structured list names pages Google may index: the article, else the card's lexicon entry.
  const listedHref = (c: (typeof cards)[number]) => {
    const own = article(c.slug)
    return own.indexable ? own.href : (index.lexicon.get(c.cardId)?.href ?? own.href)
  }

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: L.guide, href: href(locale, { key: 'guide' }) },
            { name: copy.crumb, href: hubUrl },
            { name: TAROT_GROUP_NAMES[locale][group], href: url },
          ]}
        />

        <PageHeader
          eyebrow={
            <>
              {copy.cardsFound}: {cards.length}
            </>
          }
          title={text.h1}
          intro={<p>{text.intro}</p>}
          art={<CardFan ids={HEADER_CARDS[group]} />}
        />

        {cards.length === 0 ? (
          <EmptyState icon={<Layers />}>
            <p className="text-ink-muted">{copy.noData}</p>
          </EmptyState>
        ) : (
          <CombinationCards
            cards={cards}
            combinedWith={copy.combinedWith}
            viewArticle={copy.viewArticle}
            lexiconHref={(cardId) => index.lexicon.get(cardId)?.href}
            article={article}
          />
        )}

        <nav aria-label={groupsCopy.otherGroups} className="mt-12">
          <p className="text-sm font-bold text-ink-muted">{groupsCopy.otherGroups}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {COMBINATION_GROUPS.filter((g) => g !== group).map((g) => (
              <li key={g}>
                <Link href={href(locale, { key: 'guideCombinationsGroup', group: g })} className={buttonClass('secondary', 'sm')}>
                  {groupsCopy.groups[g].h1}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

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
          aside={<CtaSpread ids={HEADER_CARDS[group]} />}
        />

        <p className="mb-8">
          <Link href={hubUrl} className={buttonClass('ghost', 'md', '-ml-3 text-ink-muted hover:text-ink')}>
            <ArrowLeft className="size-4" aria-hidden />
            {copy.heading}
          </Link>
        </p>

        <JsonLd
          data={{
            ...itemList({ url, name: text.h1, items: cards.map((c) => ({ name: c.cardName, href: listedHref(c) })) }),
            description: text.description,
          }}
        />
      </Container>
    </div>
  )
}
