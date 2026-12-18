/**
 * Gallery (v1 Galerie): all 78 cards in five tabs (Major Arcana and the four suits). A tile
 * opens the card's details in a modal dialog: keywords, suit and element, upright and
 * reversed meaning, love / career / spiritual context, advice and related content.
 * Every panel is server-rendered (the tabs island only toggles `hidden`); each tile is a
 * real link to the card's lexicon entry, which a plain click turns into the dialog.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Coins, Droplets, Flame, Sparkles, Swords } from 'lucide-react'
import { getCardContentLink, getCardElement, getElementTranslationKey, topicDisplayKeys } from '@core/data/contentLinks'
import { getCardImage } from '@core/data/tarotCardImages'
import { getLocalizedSuitElement, getLocalizedSuitName, type TarotSuit } from '@core/data/tarotDeck'
import { CARD_LINK_LABELS, cardIdsOfSuit } from '@core/utils/cardLinks'
import { getCardLinkIndex, loadCards } from '@/features/cards/server'
import { CardDialogs, type GalleryCard } from '@/features/tarot-content/CardDialogs.client'
import { DeckCredit } from '@/features/tarot-content/DeckCredit'
import { firstVariant } from '@/features/tarot-content/copy'
import { Tabs } from '@/features/tarot-content/Tabs.client'
import { ToolCta } from '@/features/reading/ToolContent'
import { CardTile } from '@/features/tarot-content/ui'
import { cn } from '@/ui/cn'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { listGuides } from '@/server/content'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardArt, CardFan, PageHeader, h2Class, tintClass } from '@/ui/page'
import { Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/gallery'>

/** v1 suitInfo + the tab triggers (icon and element key). */
const SUITS: { suit: TarotSuit; icon: typeof Sparkles; elementKey: string }[] = [
  { suit: 'major', icon: Sparkles, elementKey: 'gallery.element.spirit' },
  { suit: 'wands', icon: Flame, elementKey: 'gallery.element.fire' },
  { suit: 'cups', icon: Droplets, elementKey: 'gallery.element.water' },
  { suit: 'swords', icon: Swords, elementKey: 'gallery.element.air' },
  { suit: 'pentacles', icon: Coins, elementKey: 'gallery.element.earth' },
]

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  return pageMetadata({
    locale,
    route: { key: 'gallery' },
    title: t('gallery.meta.title'),
    description: t('gallery.meta.description'),
    image: { url: '/og/galerie.jpg', width: 1200, height: 630, alt: t('gallery.title') },
  })
}

export default async function GalleryPage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, cards, index, guides] = await Promise.all([getTranslator(locale), loadCards(locale), getCardLinkIndex(locale), listGuides()])
  const L = CARD_LINK_LABELS[locale]
  const url = href(locale, { key: 'gallery' })
  const lexiconHref = (id: number) => index.lexicon.get(id)?.href ?? null

  // Dialog data, one compact record per card (v1 CardDetail + RelatedContentSection type="card").
  const details: GalleryCard[] = SUITS.flatMap(({ suit }) =>
    cardIdsOfSuit(suit).map((id) => {
      const c = cards.card(id)
      const links = getCardContentLink(id)
      const element = getCardElement(id)
      const lex = lexiconHref(id)
      return {
        cardId: id,
        name: c.name,
        suit,
        suitName: getLocalizedSuitName(suit, locale),
        element: getLocalizedSuitElement(suit, locale),
        keywords: c.keywords,
        upright: firstVariant(c.upright),
        reversed: firstVariant(c.reversed),
        love: firstVariant(c.loveContext),
        career: firstVariant(c.careerContext),
        spiritual: firstVariant(c.spiritualContext),
        advice: firstVariant(c.advice),
        lexicon: lex ? { href: lex, label: L.lexiconEntry(c.name) } : null,
        topics: links ? [links.primaryTopic, ...(links.secondaryTopics ?? [])].slice(0, 2).map((topic) => t(topicDisplayKeys[topic])) : [],
        articles: (links?.relatedArticleSlugs ?? []).flatMap((slug) => {
          const guide = guides.find((g) => g.slug === slug)
          return guide ? [{ href: href(locale, { key: 'guideArticle', slug }), title: t(guide.titleKey) }] : []
        }),
        moonElement: element === 'water' || element === 'spirit' ? t(getElementTranslationKey(element)) : null,
      }
    }),
  )

  const panels = SUITS.map(({ suit, icon: Icon, elementKey }) => {
    const label = t(`gallery.${suit}`)
    const ids = cardIdsOfSuit(suit)
    return (
      <section key={suit} aria-label={label}>
        <div
          className={cn(
            tintClass,
            'relative isolate mb-6 grid items-center gap-6 overflow-hidden p-6 sm:mb-8 sm:p-10 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10',
          )}
        >
          <div aria-hidden className="lumen-dots pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/2 opacity-60" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span
              aria-hidden
              className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-card)] ring-1 ring-line [&_svg]:size-5"
            >
              <Icon />
            </span>
            <div>
              <h2 className={cn(h2Class, 'text-[1.9rem] sm:text-[2.4rem]')}>
                {label}
                {suit !== 'major' ? <span className="text-ink-muted">{` (${t('common.element')}: ${t(elementKey)})`}</span> : null}
              </h2>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink-muted">{t(`gallery.${suit}Description`)}</p>
            </div>
          </div>
          {/* Three cards of the suit, fanned: the court and the ace (the trumps for the Major Arcana). */}
          <span aria-hidden className="hidden items-end pr-2 md:flex">
            {(suit === 'major' ? [6, 10, 20] : [ids[0], ids[13], ids[12]]).map((id, i) => (
              <span
                key={id}
                className={cn(
                  '-mx-2 w-20 shrink-0 lg:w-24',
                  i === 0 && '-rotate-[9deg] translate-y-2',
                  i === 1 && 'z-10 -translate-y-1',
                  i === 2 && 'translate-y-2 rotate-[9deg]',
                )}
              >
                <CardArt cardId={id} sizes="96px" className="rounded-xl shadow-[0_24px_48px_-24px_hsl(42_80%_25%/0.55)]" />
              </span>
            ))}
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-6">
          {ids.map((id) => {
            const name = cards.name(id)
            return (
              <li key={id}>
                <Link
                  href={lexiconHref(id) ?? href(locale, { key: 'lexicon' })}
                  data-card-dialog={id}
                  aria-haspopup="dialog"
                  prefetch={false}
                  className="group block h-full rounded-3xl no-underline"
                >
                  {/* Picture and name only: the keywords and meanings belong to the lexicon (the two hubs were 65–73 % alike). */}
                  <CardTile cardId={id} name={name} />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    )
  })

  return (
    // overflow-x-clip: the hero aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: t('gallery.title'), href: url },
          ]}
        />

        {/* The Star, The World, The Sun: the whole deck, from its brightest trumps. */}
        <PageHeader
          title={t('gallery.title')}
          intro={t('gallery.subtitle')}
          art={<CardFan ids={[10, 21, 19]} />}
          artOnMobile={false}
          className="pb-8 sm:pb-10"
        />

        <div className="pb-4">
          <Tabs
            label={t('gallery.title')}
            items={SUITS.map(({ suit, icon: Icon }) => ({
              id: suit,
              label: (
                <>
                  <Icon className="size-4" aria-hidden />
                  {suit === 'major' ? (
                    <>
                      <span className="hidden sm:inline">{t('gallery.major')}</span>
                      <span className="sm:hidden">{t('gallery.majorShort')}</span>
                    </>
                  ) : (
                    <span className="sr-only sm:not-sr-only">{t(`gallery.${suit}`)}</span>
                  )}
                  <span className="grid h-5 min-w-6 place-items-center rounded-full bg-accent-soft px-1.5 text-[0.7rem] font-bold text-accent">
                    {cardIdsOfSuit(suit).length}
                  </span>
                </>
              ),
            }))}
            panels={panels}
          />
          <DeckCredit locale={locale} className="mt-8" />
        </div>

        <CardDialogs
          cards={details}
          readingHref={href(locale, { key: 'reading' })}
          moonHref={href(locale, { key: 'moonSigns' })}
          labels={{
            close: t('common.close'),
            element: t('common.element'),
            keywords: t('readingPreview.keywords'),
            upright: t('gallery.upright'),
            reversed: t('gallery.reversed'),
            love: t('gallery.love'),
            career: t('gallery.career'),
            spiritual: t('gallery.spiritual'),
            advice: t('gallery.advice'),
            related: t('content.related.title'),
            topic: t('content.related.topic'),
            startReading: t('content.related.startReading'),
            articles: t('content.related.articles'),
            moonSigns: t('content.related.moonSigns'),
          }}
        />

        <ToolCta locale={locale} />

        <JsonLd
          data={itemList({
            url,
            name: t('gallery.title'),
            items: details.map((c) => ({
              name: c.name,
              href: c.lexicon?.href ?? url,
              image: getCardImage(c.cardId),
            })),
          })}
        />
      </Container>
    </div>
  )
}
