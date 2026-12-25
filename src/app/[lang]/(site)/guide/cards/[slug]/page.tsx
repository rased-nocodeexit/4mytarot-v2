/**
 * Card × life-area article (v1 CardMeaningArticle): /de/ratgeber/karten/der-narr-tarot-liebe/.
 * Body from the database or its reviewed rewrite (content/article-fixes), with in-text links
 * to the other cards' articles; then the SEO modules, the card's link graph and the CTA.
 * Layout (page kit): header with the card as art → "at a glance" → reading layout with a
 * sticky table of contents → link graph → closing CTA.
 * Robots follow the stored `indexable` flag (only German love articles today) and hreflang
 * lists only the indexable translations.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { cacheLife, cacheTag } from 'next/cache'
import { notFound } from 'next/navigation'
import { ArrowLeft, Briefcase, Calendar, Heart, HelpCircle, Sparkles } from 'lucide-react'
import { cardArticleRel } from '@core/utils/cardArticleIndexShared'
import { cardImageAlt, getCardImage, ogCardImage } from '@core/data/tarotCardImages'
import { getLocalizedSuitElement } from '@core/data/tarotDeck'
import { GROUP_PAGE_LABELS } from '@core/data/tarotGroupContent'
import { TAROT_YES_NO, YES_NO_LABELS } from '@core/data/tarotYesNo'
import { linkifyArticleMarkdown } from '@core/utils/articleLinks'
import { CARD_LINK_LABELS, SUIT_LABELS, adjacentCardIds, suitOf, type CardContext } from '@core/utils/cardLinks'
import { looksGerman } from '@core/utils/looksGerman'
import { markdownToHtml, withoutLeadingTitle } from '@core/utils/markdownHtml'
import { cardArticleDescription, cardArticleTitle } from '@core/utils/seoMeta'
import { CardRelatedLinks } from '@/features/cards/CardRelatedLinks'
import { articleLink, getCardLinkIndex, loadCards } from '@/features/cards/server'
import { ArticleModules, articleModuleHeadings } from '@/features/tarot-content/ArticleModules'
import { firstVariant } from '@/features/tarot-content/copy'
import { faqDetails, withHeadingIds } from '@/features/tarot-content/headings'
import { loadCardArticle, parseCombinations } from '@/features/tarot-content/data'
import { ANSWER_TONE, ARTICLE_PROSE, AtAGlance, CardPortrait, LEAD_PROSE, ON_DARK_BUTTON, ReadingLayout, type Neighbour } from '@/features/tarot-content/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { TAGS, cardArticleSlugs, listCardArticles } from '@/server/content'
import { JsonLd, article as articleLd } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CtaPanel, PageHeader } from '@/ui/page'
import { Badge, ButtonLink, Container, Prose, buttonClass } from '@/ui/primitives'

type Props = PageProps<'/[lang]/guide/cards/[slug]'>

const CONTEXT_STYLE: Record<CardContext, { icon: typeof Heart; key: string }> = {
  love: { icon: Heart, key: 'admin.seoArticles.contextLove' },
  career: { icon: Briefcase, key: 'admin.seoArticles.contextCareer' },
  spirituality: { icon: Sparkles, key: 'admin.seoArticles.contextSpirituality' },
  decision: { icon: HelpCircle, key: 'admin.seoArticles.contextDecision' },
}

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) return []
  const articles = await listCardArticles(params.lang)
  return articles.map((a) => ({ slug: a.slug }))
}

/** Everything the page and its metadata need, loaded once (all inputs are cached). */
async function load(locale: Locale, slug: string) {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.cardArticles, TAGS.cardArticle(locale, slug))
  const row = await loadCardArticle(locale, slug)
  if (!row) return null
  const context = row.context as CardContext
  const [cards, index, alternates] = await Promise.all([loadCards(locale), getCardLinkIndex(locale), cardArticleSlugs(row.cardId, context)])
  const cardName = cards.name(row.cardId) || row.cardName
  // Mentions of other cards link to their article in this life area (v1 utils/articleLinks).
  const linked = linkifyArticleMarkdown(row.content, {
    cardId: row.cardId,
    cardNames: Array.from({ length: 78 }, (_, id) => cards.name(id)),
    pathFor: (id) => articleLink(index, id, context)?.href ?? index.lexicon.get(id)?.href ?? null,
    selfPath: index.lexicon.get(row.cardId)?.href ?? null,
  })
  const { content, cardCombinations, ...article } = row
  return {
    article,
    context,
    cardName,
    html: markdownToHtml(withoutLeadingTitle(linked)),
    combinations: parseCombinations(cardCombinations),
    title: cardArticleTitle(locale, cardName, context),
    description: cardArticleDescription(locale, cardName, context, row.metaDescription, content),
    alternates,
  }
}

async function resolveParams(props: Props) {
  const { lang, slug } = await props.params
  if (!isLocale(lang)) notFound()
  return { locale: lang, slug }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, slug } = await resolveParams(props)
  const data = await load(locale, slug)
  if (!data) return {}
  return pageMetadata({
    locale,
    route: { key: 'cardArticle', slug },
    title: data.title,
    description: data.description,
    indexable: data.article.indexable,
    slugsByLocale: data.alternates.slugs,
    indexableLocales: data.alternates.indexable,
    type: 'article',
    publishedTime: data.article.createdAt,
    modifiedTime: data.article.updatedAt,
    image: { url: ogCardImage(data.article.cardId), width: 1200, height: 630, alt: data.cardName },
  })
}

export default async function CardArticlePage(props: Props) {
  const { locale, slug } = await resolveParams(props)
  const data = await load(locale, slug)
  if (!data) notFound()
  const { article, context, cardName, html: rawHtml, combinations, description } = data
  const [{ t }, index, cards] = await Promise.all([getTranslator(locale), getCardLinkIndex(locale), loadCards(locale)])
  const L = CARD_LINK_LABELS[locale]
  const G = GROUP_PAGE_LABELS[locale]
  const yn = YES_NO_LABELS[locale]
  const url = href(locale, { key: 'cardArticle', slug })
  const style = CONTEXT_STYLE[context]
  const ContextIcon = style.icon
  const showIntro = !!article.metaDescription && (locale === 'de' || !looksGerman(article.metaDescription))
  const suit = suitOf(article.cardId)
  const card = cards.card(article.cardId)

  // Section ids for jump links: the article's own h2s, then the modules below it.
  const { html, headings } = withHeadingIds(rawHtml, 'section')
  const moduleHeadings = await articleModuleHeadings({
    locale,
    reflectionQuestions: article.reflectionQuestions,
    notMeanings: article.notMeanings,
    lifeSituations: article.lifeSituations,
    cardCombinations: combinations,
  })
  const toc = [...headings, ...moduleHeadings]

  // Previous / next card's article in the same life area (only when it exists).
  const { prev, next } = adjacentCardIds(article.cardId)
  const neighbour = (id: number, label: string): Neighbour | null => {
    const hit = articleLink(index, id, context)
    return hit ? { cardId: id, href: hit.href, rel: cardArticleRel(hit), label: `${label}: ${L.inContext(cards.name(id), context)}` } : null
  }
  const upright = firstVariant(card.upright)
  const reversed = firstVariant(card.reversed)

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: L.guide, href: href(locale, { key: 'guide' }) },
            { name: L.allCardArticles, href: href(locale, { key: 'guideCards' }) },
            { name: L.inContext(cardName, context), href: url },
          ]}
        />

        <article>
          <PageHeader
            eyebrow={
              <>
                {SUIT_LABELS[locale][suit]}
                {suit === 'major' ? ` · ${article.cardId}` : null}
              </>
            }
            title={article.title}
            titleClassName="lg:text-[3.5rem]"
            intro={showIntro ? <p>{article.metaDescription}</p> : undefined}
            meta={
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-accent ring-1 ring-accent/15">
                  <ContextIcon className="size-4" aria-hidden />
                  {t(style.key)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-4" aria-hidden />
                  <time dateTime={article.updatedAt.toISOString()}>{article.updatedAt.toLocaleDateString(locale)}</time>
                </span>
              </>
            }
            art={<CardPortrait cardId={article.cardId} alt={cardImageAlt(cardName)} prev={neighbour(prev, L.previous)} next={neighbour(next, L.next)} />}
          >
            {article.keywords.length ? (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label={t('readingPreview.keywords')}>
                {article.keywords.map((k) => (
                  <li key={k}>
                    <Badge className="px-3 py-1">{k}</Badge>
                  </li>
                ))}
              </ul>
            ) : null}
          </PageHeader>

          {upright && reversed ? (
            <AtAGlance
              upright={{ label: G.upright, text: upright }}
              reversed={{ label: G.reversed, text: reversed }}
              facts={[
                { label: t('common.element'), value: getLocalizedSuitElement(suit, locale) },
                {
                  label: G.answer,
                  value: (
                    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 font-sans text-sm font-bold', ANSWER_TONE[TAROT_YES_NO[article.cardId]])}>
                      {yn[TAROT_YES_NO[article.cardId]]}
                    </span>
                  ),
                },
              ]}
            />
          ) : null}

          <ReadingLayout toc={toc} label={t('dashboard.overview')} className="mt-14 sm:mt-20">
            <section>
              <Prose html={faqDetails(html)} className={cn(ARTICLE_PROSE, LEAD_PROSE)} />
            </section>

            <ArticleModules
              locale={locale}
              reflectionQuestions={article.reflectionQuestions}
              notMeanings={article.notMeanings}
              lifeSituations={article.lifeSituations}
              cardCombinations={combinations}
            />

            <p className="mt-10">
              <Link href={href(locale, { key: 'guide' })} className={buttonClass('ghost', 'md', '-ml-3 text-ink-muted hover:text-ink')}>
                <ArrowLeft className="size-4" aria-hidden />
                {t('guide.backToGuide')}
              </Link>
            </p>
          </ReadingLayout>
        </article>

        <CardRelatedLinks locale={locale} cardId={article.cardId} context={context} />

        <CtaPanel
          title={t('cardArticle.cta.title')}
          titleAs="p"
          text={t('cardArticle.cta.description')}
          action={
            <>
              <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
                {t('nav.reading')}
              </ButtonLink>
              <Link href={href(locale, { key: 'gallery' })} className={ON_DARK_BUTTON}>
                {t('cardArticle.cta.viewAllCards')}
              </Link>
            </>
          }
          aside={
            <div aria-hidden className="mx-auto w-28 -rotate-6 sm:w-36 lg:mx-0">
              <CardArt cardId={article.cardId} sizes="144px" className="rounded-xl shadow-[0_30px_60px_-24px_hsl(42_80%_40%/0.9)] ring-white/20" />
            </div>
          }
        />

        <JsonLd
          data={{
            ...articleLd({
              url,
              headline: article.title,
              description,
              locale,
              image: getCardImage(article.cardId),
              datePublished: article.createdAt,
              dateModified: article.updatedAt,
              section: L.allCardArticles,
            }),
            ...(article.keywords.length ? { keywords: article.keywords.join(', ') } : {}),
          }}
        />
      </Container>
    </div>
  )
}
