/**
 * The collapsible combination list of a set of cards (one native <details> per card), used by
 * the combination group pages (/de/ratgeber/kombinationen/kelche/). Kept lean on purpose: one
 * group page carries 14–22 cards and their ~120–200 combinations, so no thumbnail per
 * combination and short class lists per row.
 */
import Link from 'next/link'
import { ArrowRight, ChevronDown } from 'lucide-react'
import type { CardWithCombinations } from '@/features/tarot-content/data'
import { cardArticleRel } from '@core/utils/cardArticleIndexShared'
import { cn } from '@/ui/cn'
import { h3Class, panelClass } from '@/ui/page'
import { buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'

interface Props {
  cards: CardWithCombinations[]
  combinedWith: string
  viewArticle: string
  /** Lexicon page of a card, when it has one. */
  lexiconHref: (cardId: number) => string | undefined
  article: (slug: string) => { href: string; indexable: boolean }
}

export function CombinationCards({ cards, combinedWith, viewArticle, lexiconHref, article }: Props) {
  return (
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
                  const lex = lexiconHref(combo.cardId)
                  return (
                    <li key={combo.cardId} className="rounded-2xl bg-surface-sunken p-4 ring-1 ring-line">
                      <h3 className="font-sans text-base font-bold tracking-normal">
                        <span className="font-medium text-ink-muted">{combinedWith}</span>{' '}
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
              <Link href={article(card.slug).href} rel={cardArticleRel(article(card.slug))} className={buttonClass('secondary', 'md', 'mt-4')}>
                {viewArticle}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </details>
        </section>
      ))}
    </div>
  )
}
