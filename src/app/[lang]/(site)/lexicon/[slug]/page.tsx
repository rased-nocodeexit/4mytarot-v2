/**
 * Lexicon entry: one card's full meaning (v1 LexikonDetail). Reference page for the
 * v2 conventions: static generation from the DB, metadata via pageMetadata(), hreflang
 * only to real translations, JSON-LD next to the visible content, every section and link
 * in the server HTML, Git long-form overriding title/description when present.
 *
 * Layout (page kit): header with the card as art and its digit form ("4 Kelche") → "at a glance"
 * (upright / reversed keywords and text, yes/no, element, number, life areas) → reading layout with
 * a sticky table of contents: core meaning as a pull quote, the meaning sections as a two-column
 * grid of panels with the card "as feelings", the reflection layers, the long-form deep dive (its
 * FAQ as <details> rows) → the card's link graph → closing CTA.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { cacheLife } from 'next/cache'
import { notFound, permanentRedirect } from 'next/navigation'
import { Fragment, type ReactNode } from 'react'
import { AlertTriangle, ArrowLeft, ArrowRight, BookOpen, Brain, Briefcase, Clock, Compass, Heart, HelpCircle, MessageCircleHeart, RotateCcw, Star, Sun } from 'lucide-react'
import { FEELINGS_LABELS, shortFeelings, splitFeelings } from '@core/data/cardFeelings'
import { reversedKeywords } from '@core/data/reversedKeywords'
import { getLocalizedSuitElement } from '@core/data/tarotDeck'
import { GROUP_PAGE_LABELS } from '@core/data/tarotGroupContent'
import { TAROT_YES_NO, YES_NO_LABELS } from '@core/data/tarotYesNo'
import { cardFileKey } from '@core/data/tarotCardKeys'
import { cardImageAlt, getCardImage, ogCardImage } from '@core/data/tarotCardImages'
import { buildCardMeaningSections, type CardMeaningSection } from '@core/utils/cardMeaningSections'
import { nofollowNoindexArticles } from '@core/utils/cardArticleIndexShared'
import { CARD_LINK_LABELS, SUIT_LABELS, adjacentCardIds, suitOf } from '@core/utils/cardLinks'
import { cardNumber, otherNamesLine } from '@core/utils/cardNumerals'
import { looksGerman } from '@core/utils/looksGerman'
import { cardWithAlias, lexiconDescription, lexiconTitleFor } from '@core/utils/seoMeta'
import { CardRelatedLinks } from '@/features/cards/CardRelatedLinks'
import { MajorCardCalculators } from '@/features/cards/MajorCardCalculators'
import { getCardLinkIndex, loadCards } from '@/features/cards/server'
import { lexiconEntryModified } from '@/features/sitemap/contentDates'
import { faqDetails, faqItems } from '@/features/tarot-content/headings'
import {
  ANSWER_TONE,
  ARTICLE_PROSE,
  AtAGlance,
  CardPortrait,
  IconTile,
  LEAD_PROSE,
  LifeAreas,
  ReadingLayout,
  type Neighbour,
} from '@/features/tarot-content/ui'
import { DeckCredit } from '@/features/tarot-content/DeckCredit'
import { TarotOnlineButton } from '@/features/links/ContextLinks'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { getLexiconEntry, lexiconSlugsByCard, listLexicon } from '@/server/content'
import { readLongform, renderMarkdown } from '@/server/markdown'
import { JsonLd, article, faqPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CtaPanel, h2Class, h3Class, overlineClass, PageHeader, panelClass, tintClass } from '@/ui/page'
import { Badge, ButtonLink, Container, Prose, buttonClass } from '@/ui/primitives'

type Props = PageProps<'/[lang]/lexicon/[slug]'>

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) return []
  const entries = await listLexicon(params.lang)
  return entries.map((e) => ({ slug: e.slug }))
}

/** Everything the page and its metadata need, loaded once (all inputs are cached). */
async function load(locale: Locale, slug: string) {
  'use cache'
  cacheLife('days')
  const entry = await getLexiconEntry(locale, slug)
  if (!entry) return null
  const [cards, englishCards, longform, slugs] = await Promise.all([
    loadCards(locale),
    loadCards('en'),
    readLongform('cards', locale, cardFileKey(entry.cardId)),
    lexiconSlugsByCard(entry.cardId),
  ])
  const card = cards.card(entry.cardId)
  const cardName = card.name || entry.cardName
  const sections = buildCardMeaningSections(entry.cardId, locale, card)
  // "<Card> as feelings" has its own section near the top, so it leaves the deep dive.
  const split = longform ? splitFeelings(locale, longform.markdown) : null
  const feelings = split?.feelings ?? shortFeelings(locale, entry.cardId, cardName)
  const deepDive = longform && split ? { meta: longform.meta, html: renderMarkdown(split.rest) } : null
  const otherNames = otherNamesLine(locale, entry.cardId, englishCards.name(entry.cardId))
  const modified = new Date(lexiconEntryModified(locale, entry.cardId, entry.updatedAt.toISOString()))
  // The deep dive's own title when it has the meaning word and fits 60 characters, else the template.
  const title = lexiconTitleFor(locale, cardName, entry.cardId, deepDive?.meta.title)
  const description =
    deepDive?.meta.metaDescription ?? lexiconDescription(locale, cardName, entry.metaDescription, sections[0]?.paragraphs[0] ?? entry.coreMeaning)
  return { entry, card, cardName, otherNames, sections, feelings, deepDive, slugs, title, description, modified }
}

async function resolveParams(props: Props) {
  const { lang, slug } = await props.params
  if (!isLocale(lang)) notFound()
  return { locale: lang, slug }
}

/** v1 also answered the slug without its "-tarot-lexikon" suffix; keep those links alive. */
async function legacyTarget(locale: Locale, slug: string) {
  const suffixed = `${slug}-tarot-lexikon`
  return (await getLexiconEntry(locale, suffixed)) ? href(locale, { key: 'lexiconEntry', slug: suffixed }) : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, slug } = await resolveParams(props)
  const data = await load(locale, slug)
  if (!data) return {}
  return pageMetadata({
    locale,
    route: { key: 'lexiconEntry', slug },
    title: data.title,
    description: data.description,
    indexable: data.entry.indexable,
    slugsByLocale: data.slugs,
    type: 'article',
    modifiedTime: data.modified,
    image: { url: ogCardImage(data.entry.cardId), width: 1200, height: 630, alt: data.cardName },
  })
}

/** Label of the card's number in the quick facts. */
const NUMBER_LABEL: Record<Locale, string> = { de: 'Zahl', en: 'Number', es: 'Número', it: 'Numero', fr: 'Numéro', tr: 'Sayı' }

/** Icon of each meaning section (decorative). */
const SECTION_ICONS: Record<CardMeaningSection['id'], typeof Sun> = {
  upright: Sun,
  reversed: RotateCcw,
  advice: Compass,
  love: Heart,
  career: Briefcase,
  spirituality: Star,
  yesno: HelpCircle,
}

export default async function LexiconEntryPage(props: Props) {
  const { locale, slug } = await resolveParams(props)
  const data = await load(locale, slug)
  if (!data) {
    const target = await legacyTarget(locale, slug)
    if (target) permanentRedirect(target)
    notFound()
  }
  const { entry, card, cardName, otherNames, sections, feelings, deepDive, title, description, modified } = data
  const [{ t }, index, cards] = await Promise.all([getTranslator(locale), getCardLinkIndex(locale), loadCards(locale)])
  const L = CARD_LINK_LABELS[locale]
  const G = GROUP_PAGE_LABELS[locale]
  const yn = YES_NO_LABELS[locale]
  const url = href(locale, { key: 'lexiconEntry', slug })
  // Outside German, hide database layers that are still German (v1 looksGerman guard).
  const show = (text: string | null | undefined) => !!text && (locale === 'de' || !looksGerman(text))
  const answer = TAROT_YES_NO[entry.cardId]
  const answerBadge = <span className={cn('inline-flex rounded-full px-2.5 py-0.5 font-sans text-sm font-bold', ANSWER_TONE[answer])}>{yn[answer]}</span>

  const toc = [
    show(entry.coreMeaning) && { id: 'core', label: L.layers.core },
    ...sections.flatMap((s) => [
      { id: s.id as string, label: s.heading },
      ...(s.id === 'reversed' && feelings ? [{ id: 'feelings', label: feelings.heading }] : []),
    ]),
    show(entry.reflectionMeaning) && { id: 'reflection', label: L.layers.reflection },
    show(entry.typicalQuestions.join(' ')) && { id: 'questions', label: L.layers.questions },
    show(entry.delimitation) && { id: 'delimitation', label: L.layers.delimitation },
    deepDive && { id: 'in-depth', label: deepDive.meta.tocLabel ?? `${cardName} – ${L.lexiconTitleSuffix}` },
  ].filter(Boolean) as { id: string; label: string }[]

  // Previous / next card in deck order, only when that card has a lexicon entry.
  const { prev, next } = adjacentCardIds(entry.cardId)
  const neighbour = (id: number, label: string): Neighbour | null => {
    const to = index.lexicon.get(id)?.href
    return to ? { cardId: id, href: to, label: `${label}: ${cards.name(id)}` } : null
  }
  const suit = suitOf(entry.cardId)
  const section = (id: string) => sections.find((s) => s.id === id)
  const glance = { upright: section('upright'), reversed: section('reversed') }
  const number = cardNumber(entry.cardId)
  const faq = deepDive ? faqItems(deepDive.html) : []
  const LIFE_ICONS: Record<string, ReactNode> = { love: <Heart />, career: <Briefcase />, spirituality: <Star /> }
  const lifeAreas = sections
    .filter((s) => s.id in LIFE_ICONS && s.paragraphs[0])
    .map((s) => ({ id: s.id, title: s.heading, text: s.paragraphs[0], icon: LIFE_ICONS[s.id] }))

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: L.lexicon, href: href(locale, { key: 'lexicon' }) },
            { name: cardName, href: url },
          ]}
        />

        <article>
          <PageHeader
            eyebrow={
              <>
                {SUIT_LABELS[locale][suit]}
                {suit === 'major' ? ` · ${entry.cardId}` : null}
              </>
            }
            title={
              <>
                {cardWithAlias(locale, cardName, entry.cardId)} – {L.lexiconTitleSuffix}
              </>
            }
            intro={
              <>
                <p>{card.keywords?.join(' · ')}</p>
                {otherNames ? <p className="mt-2 text-base">{otherNames}</p> : null}
              </>
            }
            meta={
              <p className="inline-flex items-center gap-2 rounded-full bg-surface-raised/80 px-3 py-1.5 text-xs font-semibold text-ink-muted ring-1 ring-line">
                <Clock className="size-3.5 text-accent" aria-hidden />
                {t('common.asOf')} <time dateTime={modified.toISOString().slice(0, 10)}>{modified.toLocaleDateString(locale, { timeZone: 'UTC' })}</time>
              </p>
            }
            art={
              <CardPortrait cardId={entry.cardId} alt={cardImageAlt(cardName)} prev={neighbour(prev, L.previous)} next={neighbour(next, L.next)} />
            }
          >
            {entry.keywords.length ? (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Keywords">
                {entry.keywords.map((k) => (
                  <li key={k}>
                    <Badge className="px-3 py-1">{k}</Badge>
                  </li>
                ))}
              </ul>
            ) : null}
          </PageHeader>

          <div className="space-y-3">
            {glance.upright?.paragraphs[0] && glance.reversed?.paragraphs[0] ? (
              <AtAGlance
                upright={{ label: G.upright, text: glance.upright.paragraphs[0], href: '#upright', keywords: card.keywords }}
                reversed={{ label: G.reversed, text: glance.reversed.paragraphs[0], href: '#reversed', keywords: reversedKeywords(locale, entry.cardId) }}
                facts={[
                  { label: G.answer, value: answerBadge },
                  { label: t('common.element'), value: getLocalizedSuitElement(suit, locale) },
                  ...(number === null ? [] : [{ label: NUMBER_LABEL[locale], value: number }]),
                ]}
              />
            ) : null}
            <LifeAreas items={lifeAreas} />
          </div>

          <ReadingLayout toc={toc} label={t('dashboard.overview')} className="mt-14 sm:mt-20">
            <div className="space-y-10 sm:space-y-12">
              {show(entry.coreMeaning) ? (
                <section
                  id="core"
                  aria-labelledby="core-title"
                  className="relative isolate scroll-mt-28 overflow-hidden rounded-3xl bg-[linear-gradient(150deg,hsl(42_80%_97%),hsl(42_80%_93%)_60%,hsl(28_80%_95%))] px-6 py-10 ring-1 ring-line dark:bg-[linear-gradient(150deg,hsl(42_80%_12%),hsl(42_80%_9%)_60%,hsl(20_30%_10%))] sm:px-12 sm:py-14"
                >
                  <span aria-hidden className="pointer-events-none absolute -top-6 right-5 font-serif text-[13rem] leading-none text-accent/[0.13] sm:right-10">
                    “
                  </span>
                  <h2
                    id="core-title"
                    className={cn(
                      overlineClass,
                      'inline-flex items-center gap-2 font-sans text-accent before:size-1.5 before:rounded-full before:bg-highlight',
                    )}
                  >
                    {t('lexicon.layer.core')}
                  </h2>
                  <p className="relative mt-5 font-serif text-[1.55rem] font-[450] italic leading-[1.4] tracking-[-0.01em] text-ink sm:text-[1.9rem]">
                    {entry.coreMeaning}
                  </p>
                </section>
              ) : null}

              {/* The meaning sections: short texts, so two columns of panels instead of one long column. */}
              <div className="grid gap-4 md:grid-cols-2">
                {sections.map((s, i) => {
                  const Icon = SECTION_ICONS[s.id]
                  const wide = i === sections.length - 1 && sections.length % 2 === 1
                  const panel = (
                    <section key={s.id} id={s.id} className={cn(panelClass, 'scroll-mt-28 p-6 sm:p-7', wide && 'md:col-span-2')}>
                      <div className="flex items-start justify-between gap-4">
                        <IconTile className={cn('size-10', s.id === 'upright' && 'bg-accent text-accent-ink')}>
                          <Icon />
                        </IconTile>
                        {s.id === 'yesno' ? answerBadge : null}
                      </div>
                      <h2 className={cn(h3Class, 'mt-5')}>{s.heading}</h2>
                      <div className="mt-3 space-y-3 text-[1rem] leading-[1.75] text-ink/85">
                        {s.paragraphs.map((p, j) => (
                          <p key={j}>{p}</p>
                        ))}
                      </div>
                    </section>
                  )
                  // After the pair upright / reversed, across both columns.
                  return s.id === 'reversed' && feelings ? (
                    <Fragment key={s.id}>
                      {panel}
                      <section id="feelings" className={cn(panelClass, 'scroll-mt-28 p-6 sm:p-7 md:col-span-2')}>
                        <IconTile className="size-10">
                          <MessageCircleHeart />
                        </IconTile>
                        <h2 className={cn(h3Class, 'mt-5')}>{feelings.heading}</h2>
                        <div className="mt-3 grid gap-x-8 gap-y-5 md:grid-cols-2">
                          {(['upright', 'reversed'] as const).map((side) => (
                            <div key={side}>
                              <h3 className="font-sans text-sm font-bold tracking-normal text-accent">{FEELINGS_LABELS[locale][side]}</h3>
                              <p className="mt-2 text-[1rem] leading-[1.75] text-ink/85">{feelings[side]}</p>
                            </div>
                          ))}
                        </div>
                        {feelings.note ? <p className="mt-5 text-sm leading-relaxed text-ink-muted">{feelings.note}</p> : null}
                      </section>
                    </Fragment>
                  ) : (
                    panel
                  )
                })}
              </div>

              {show(entry.reflectionMeaning) ? (
                <section id="reflection" className="scroll-mt-28">
                  <h2 className={cn(h2Class, 'flex items-center gap-4 text-[1.85rem] sm:text-[2.2rem]')}>
                    <IconTile>
                      <Brain />
                    </IconTile>
                    {t('lexicon.layer.reflection')}
                  </h2>
                  <p className="mt-5 max-w-[68ch] text-[1.0625rem] leading-[1.8] text-ink/90">{entry.reflectionMeaning}</p>
                </section>
              ) : null}

              {show(entry.typicalQuestions.join(' ')) ? (
                <section id="questions" className={cn(tintClass, 'scroll-mt-28 p-6 sm:p-8')}>
                  <h2 className={cn(h2Class, 'flex items-center gap-4 text-[1.85rem] sm:text-[2.2rem]')}>
                    <IconTile className="bg-surface-raised">
                      <HelpCircle />
                    </IconTile>
                    {t('lexicon.layer.questions')}
                  </h2>
                  <ol className="mt-6 divide-y divide-line overflow-hidden rounded-3xl bg-surface-raised ring-1 ring-line">
                    {entry.typicalQuestions.map((q, i) => (
                      <li key={q} className="flex items-start gap-4 px-4 py-4 sm:px-5">
                        <span aria-hidden className="w-7 shrink-0 pt-0.5 font-serif text-lg leading-none text-accent tabular-nums">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="font-medium leading-relaxed text-ink">{q}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}

              {show(entry.delimitation) ? (
                <section
                  id="delimitation"
                  className="scroll-mt-28 rounded-3xl bg-[hsl(40_100%_96%)] p-6 ring-1 ring-[hsl(40_80%_80%)] dark:bg-sun-500/[0.07] dark:ring-sun-500/20 sm:p-8"
                >
                  <h2 className={cn(h3Class, 'flex items-center gap-3 text-[1.5rem] sm:text-[1.75rem]')}>
                    <IconTile tone="warm">
                      <AlertTriangle />
                    </IconTile>
                    {t('lexicon.layer.delimitation')}
                  </h2>
                  <p className="mt-4 max-w-[68ch] leading-[1.8] text-ink/90">{entry.delimitation}</p>
                </section>
              ) : null}

              {deepDive ? (
                <section id="in-depth" className="scroll-mt-28 border-t border-line pt-4">
                  <Prose html={nofollowNoindexArticles(faqDetails(deepDive.html), index.articles.values())} className={cn(ARTICLE_PROSE, LEAD_PROSE)} />
                </section>
              ) : null}

              <MajorCardCalculators locale={locale} cardId={entry.cardId} />

              {entry.cardId <= 21 ? (
                <aside className={cn(tintClass, 'flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6')}>
                  <IconTile className="bg-surface-raised">
                    <BookOpen />
                  </IconTile>
                  <div className="flex-1">
                    <p className="font-serif text-xl font-[450] text-ink">{t('lexicon.beginnerTip.title')}</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">{t('lexicon.beginnerTip.text')}</p>
                  </div>
                  <Link
                    href={href(locale, { key: 'guideArticle', slug: 'tarot-fuer-anfaenger' })}
                    className={buttonClass('secondary', 'md', 'shrink-0 self-start sm:self-auto')}
                  >
                    {t('lexicon.beginnerTip.link')} <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </aside>
              ) : null}

              {/* v1 LexikonDetail: back to the lexicon overview under the entry. */}
              <p className="border-t border-line pt-6">
                <Link href={href(locale, { key: 'lexicon' })} className={buttonClass('ghost', 'md', '-ml-3 text-ink-muted hover:text-ink')}>
                  <ArrowLeft className="size-4" aria-hidden />
                  {t('lexicon.backToOverview')}
                </Link>
              </p>
              <DeckCredit locale={locale} />
            </div>
          </ReadingLayout>
        </article>

        <CardRelatedLinks locale={locale} cardId={entry.cardId} />

        <CtaPanel
          title={t('lexicon.cta.title')}
          titleAs="p"
          text={t('lexicon.cta.subtitle')}
          action={
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
                {t('lexicon.cta.button')}
                <ArrowRight className="size-5" aria-hidden />
              </ButtonLink>
              <TarotOnlineButton locale={locale} />
            </div>
          }
          aside={
            <div aria-hidden className="mx-auto w-28 -rotate-6 sm:w-36 lg:mx-0">
              <CardArt cardId={entry.cardId} sizes="144px" className="rounded-xl shadow-[0_30px_60px_-24px_hsl(42_80%_40%/0.9)] ring-white/20" />
            </div>
          }
        />

        <JsonLd
          data={[
            article({
              url,
              headline: title,
              description,
              locale,
              image: getCardImage(entry.cardId),
              datePublished: entry.createdAt,
              dateModified: modified,
              section: L.lexicon,
            }),
            ...(faq.length ? [faqPage(faq)] : []),
          ]}
        />
      </Container>
    </div>
  )
}
