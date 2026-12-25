import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, Briefcase, Combine, Heart, HelpCircle, Layers, Link2, Sparkles } from 'lucide-react'
import { cardArticleRel } from '@core/utils/cardArticleIndexShared'
import { CARD_LINK_LABELS, SUIT_LABELS, adjacentCardIds, relatedCardIds, suitOf, type CardContext } from '@core/utils/cardLinks'
import { groupOfCard } from '@core/data/tarotGroups'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { ArtTile, IconTile, PANEL, PagerLink } from '@/features/tarot-content/ui'
import { cn } from '@/ui/cn'
import { h3Class, tintClass } from '@/ui/page'
import { buttonClass } from '@/ui/primitives'
import { CARD_CONTEXTS, articleLink, getCardLinkIndex, loadCards } from './server'

/**
 * Internal link graph around one card (ported from v1 CardRelatedLinks): the same card in
 * the other life areas, its lexicon entry (or, on the entry itself, its combinations with other
 * cards), cards of the same suit and the neighbours.
 * Server-rendered, so every link is in the HTML.
 */
export async function CardRelatedLinks({ locale, cardId, context }: { locale: Locale; cardId: number; context?: CardContext }) {
  const [index, cards] = await Promise.all([getCardLinkIndex(locale), loadCards(locale)])
  const L = CARD_LINK_LABELS[locale]
  const cardName = cards.name(cardId)
  const sibling = (id: number) => {
    const article = context ? articleLink(index, id, context) : null
    return { href: context ? article?.href : index.lexicon.get(id)?.href, rel: cardArticleRel(article) }
  }

  const contextLinks = CARD_CONTEXTS.filter((c) => c !== context)
    .map((c) => ({ c, hit: articleLink(index, cardId, c) }))
    .filter((x): x is { c: CardContext; hit: NonNullable<typeof x.hit> } => x.hit !== null)
  const lexiconHref = index.lexicon.get(cardId)?.href
  const footLink = !context
    ? { href: `${href(locale, { key: 'guideCombinationsGroup', group: suitOf(cardId) })}#card-${cardId}`, label: L.combinations(cardName), Icon: Combine }
    : lexiconHref
      ? { href: lexiconHref, label: L.lexiconEntry(cardName), Icon: BookOpen }
      : null
  const { prev, next } = adjacentCardIds(cardId)
  const prevLink = sibling(prev)
  const nextLink = sibling(next)
  const suitLinks = relatedCardIds(cardId, 4)
    .map((id) => ({ id, ...sibling(id) }))
    .filter((x): x is typeof x & { href: string } => Boolean(x.href))
  const suitLabel = L.sameSuit(SUIT_LABELS[locale][suitOf(cardId)])

  return (
    <div className="grid gap-4 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {contextLinks.length > 0 || footLink ? (
        <section className={PANEL}>
          <h2 className={cn(h3Class, 'flex items-center gap-3.5 text-[1.5rem] sm:text-[1.75rem]')}>
            <IconTile>
              <Layers />
            </IconTile>
            {L.otherContexts(cardName)}
          </h2>
          <ul className="mt-6 divide-y divide-line">
            {contextLinks.map(({ c, hit }) => {
              const Icon = CONTEXT_ICONS[c]
              return (
                <li key={c}>
                  <Link
                    href={hit.href}
                    rel={cardArticleRel(hit)}
                    className="group -mx-2 flex min-h-14 items-start gap-3.5 rounded-2xl px-2 py-3.5 no-underline transition hover:bg-surface-sunken"
                  >
                    <span
                      aria-hidden
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-sunken text-accent ring-1 ring-line transition group-hover:bg-accent group-hover:text-accent-ink group-hover:ring-accent"
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1 pt-1.5">
                      <span className="block font-semibold leading-snug text-ink group-hover:text-accent">{L.inContext(cardName, c)}</span>
                      {!context ? <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-muted">{hit.teaser}</span> : null}
                    </span>
                    <ArrowRight className="mt-2.5 size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
          {footLink ? (
            <Link
              href={footLink.href}
              className="group mt-4 flex min-h-12 items-center gap-3 rounded-2xl bg-accent-soft px-4 py-3 font-semibold text-accent no-underline ring-1 ring-accent/15 transition hover:ring-accent/40"
            >
              <footLink.Icon className="size-4 shrink-0" aria-hidden />
              <span className="flex-1">{footLink.label}</span>
              <ArrowRight className="size-4 shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ) : null}
        </section>
      ) : null}

      {suitLinks.length > 0 ? (
        <nav aria-label={suitLabel} className={cn(tintClass, 'p-6 sm:p-8')}>
          <h2 className={cn(h3Class, 'flex items-center gap-3.5 text-[1.5rem] sm:text-[1.75rem]')}>
            <IconTile className="bg-surface-raised">
              <Link2 />
            </IconTile>
            <Link href={href(locale, { key: 'tarotGroup', group: groupOfCard(cardId) })} className="text-ink no-underline transition hover:text-accent">
              {suitLabel}
            </Link>
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            {suitLinks.map(({ id, href: to, rel }) => (
              <li key={id}>
                <ArtTile href={to} rel={rel} cardId={id} title={context ? L.inContext(cards.name(id), context) : cards.name(id)} sizes="(min-width: 1024px) 280px, (min-width: 640px) 150px, 45vw"
                  className="lg:aspect-[16/11]" />
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <nav
        aria-label={`${L.previous} / ${L.next}`}
        className="grid grid-cols-2 items-stretch gap-3 pt-2 sm:flex sm:items-center sm:justify-between lg:col-span-2"
      >
        {prevLink.href ? (
          <PagerLink
            href={prevLink.href}
            rel={prevLink.rel}
            dir="prev"
            label={L.previous}
            title={cards.name(prev)}
            cardId={prev}
            icon={<ArrowLeft className="size-3.5" aria-hidden />}
          />
        ) : (
          <span className="flex-1" />
        )}
        <Link
          href={href(locale, { key: context ? 'guideCards' : 'lexicon' })}
          className={buttonClass('secondary', 'md', 'order-last col-span-2 sm:order-none')}
        >
          {context ? L.allCardArticles : L.lexicon}
        </Link>
        {nextLink.href ? (
          <PagerLink href={nextLink.href} rel={nextLink.rel} dir="next" label={L.next} title={cards.name(next)} cardId={next} icon={<ArrowRight className="size-3.5" aria-hidden />} />
        ) : (
          <span className="flex-1" />
        )}
      </nav>
    </div>
  )
}

/** Icon of each life area (decorative). */
const CONTEXT_ICONS: Record<CardContext, typeof Heart> = { love: Heart, career: Briefcase, spirituality: Sparkles, decision: HelpCircle }
