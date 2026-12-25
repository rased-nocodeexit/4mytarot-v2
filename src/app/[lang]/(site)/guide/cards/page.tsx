/**
 * Card article index (v1 CardMeaningsIndex): the 22 Major Arcana love articles as
 * featured tiles, then the directory of all 312 card × life-area articles (one collapsible
 * table per suit; every link stays in the HTML).
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Heart } from 'lucide-react'
import { cardArticleRel } from '@core/utils/cardArticleIndexShared'
import { CARD_LINK_LABELS, type CardContext } from '@core/utils/cardLinks'
import { cardArticleTeaser } from '@core/utils/seoMeta'
import { loadCards } from '@/features/cards/server'
import { CardArticleDirectory } from '@/features/tarot-content/CardArticleDirectory'
import { CARD_INDEX_COPY } from '@/features/tarot-content/copy'
import { CtaSpread, EmptyState } from '@/features/tarot-content/ui'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { listCardArticles } from '@/server/content'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardFan, CtaPanel, PageHeader, PageSection } from '@/ui/page'
import { ButtonLink, Container, buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'

type Props = PageProps<'/[lang]/guide/cards'>

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const copy = CARD_INDEX_COPY[locale]
  return pageMetadata({
    locale,
    route: { key: 'guideCards' },
    title: copy.seoTitle,
    description: copy.seoDescription,
    image: { url: '/og/ratgeber.jpg', width: 1200, height: 630, alt: copy.title },
  })
}

export default async function CardMeaningsIndexPage(props: Props) {
  const locale = await resolveLocale(props)
  const [articles, cards] = await Promise.all([listCardArticles(locale), loadCards(locale)])
  const copy = CARD_INDEX_COPY[locale]
  const L = CARD_LINK_LABELS[locale]
  const url = href(locale, { key: 'guideCards' })
  const featured = articles
    .filter((a) => a.context === 'love' && a.cardId <= 21)
    .map((a) => {
      const name = cards.name(a.cardId) || a.cardName
      return {
        id: a.id,
        cardId: a.cardId,
        name,
        href: href(locale, { key: 'cardArticle', slug: a.slug }),
        indexable: a.indexable,
        teaser: cardArticleTeaser(locale, name, a.context as CardContext, a.metaDescription),
      }
    })

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: L.guide, href: href(locale, { key: 'guide' }) },
            { name: L.allCardArticles, href: url },
          ]}
        />

        <PageHeader eyebrow={copy.badge} title={copy.title} intro={<p>{copy.subtitle}</p>} art={<CardFan ids={[3, 6, 10]} />} />

        <PageSection id="major-arcana" tone="tint" title={copy.sectionTitle} intro={copy.sectionText} className="pt-0 sm:pt-0">
          {featured.length === 0 ? (
            <EmptyState icon={<Heart />}>
              <p className="text-ink-muted">{copy.noArticles}</p>
            </EmptyState>
          ) : (
            <ul className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((a) => (
                <li key={a.id}>
                  <Link
                    href={a.href}
                    rel={cardArticleRel(a)}
                    className="group flex h-full gap-4 rounded-3xl bg-surface-raised p-3 no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:hover:translate-y-0 sm:p-3.5"
                  >
                    <div className="w-20 shrink-0 transition duration-500 group-hover:-rotate-2 sm:w-[5.5rem]">
                      <TarotCardImage cardId={a.cardId} alt={a.name} sizes="88px" className="rounded-xl shadow-[var(--shadow-card)]" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
                      <span className="inline-flex self-start rounded-full bg-accent-soft px-2.5 py-0.5 font-serif text-xs font-semibold text-accent tabular-nums">
                        #{a.cardId}
                      </span>
                      <h3 className="mt-2 hyphens-auto font-serif text-[1.3rem] font-[450] leading-tight text-ink transition group-hover:text-accent">
                        {a.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-muted">{a.teaser}</p>
                      <span className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-link">
                        {copy.readMore}
                        <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </PageSection>

        <CardArticleDirectory locale={locale} />

        <CtaPanel
          title={copy.ctaTitle}
          text={copy.ctaText}
          action={
            <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
              <Heart className="size-4" aria-hidden />
              {copy.ctaButton}
            </ButtonLink>
          }
          aside={<CtaSpread ids={[3, 6, 10]} />}
        />

        <p className="mb-8 text-center">
          <Link href={href(locale, { key: 'guide' })} className={buttonClass('ghost', 'md', 'text-ink-muted hover:text-ink')}>
            {copy.backToGuide}
          </Link>
        </p>

        <JsonLd data={itemList({ url, name: copy.title, items: featured.map((a) => ({ name: a.name, href: a.href })) })} />
      </Container>
    </div>
  )
}
