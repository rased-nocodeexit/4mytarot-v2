import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { CARD_CONTEXTS, CARD_LINK_LABELS, CARD_SUITS, CONTEXT_LABELS, SUIT_LABELS, cardIdsOfSuit } from '@core/utils/cardLinks'
import { loadCards } from '@/features/cards/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { listCardArticles, listLexicon } from '@/server/content'
import { cn } from '@/ui/cn'
import { CardArt, PageSection, h3Class, panelClass } from '@/ui/page'
import { QUIET_LINK, TABLE_HEAD } from './ui'

/**
 * Every card × every life area as plain links, grouped by suit (v1 CardArticleDirectory):
 * the hub that makes all 312 card articles and 78 lexicon entries per language reachable
 * in one click. One collapsible table per suit (native <details>; the Major Arcana open), so
 * the page stays short while every link is in the HTML.
 */
export async function CardArticleDirectory({ locale }: { locale: Locale }) {
  const [lexicon, articles, cards] = await Promise.all([listLexicon(locale), listCardArticles(locale), loadCards(locale)])
  const L = CARD_LINK_LABELS[locale]
  const contexts = CONTEXT_LABELS[locale]
  const lexiconHref = new Map(lexicon.map((e) => [e.cardId, href(locale, { key: 'lexiconEntry', slug: e.slug })]))
  const article = new Map(articles.map((a) => [`${a.cardId}:${a.context}`, { href: href(locale, { key: 'cardArticle', slug: a.slug }), title: a.title }]))

  return (
    <PageSection id="card-directory" title={L.allCardArticles}>
      <div className="space-y-3">
        {CARD_SUITS.map((suit) => {
          const ids = cardIdsOfSuit(suit)
          return (
            <details key={suit} open={suit === 'major'} className={cn(panelClass, 'group overflow-hidden')}>
              <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 px-4 py-3 transition hover:bg-surface-sunken/50 sm:px-6 [&::-webkit-details-marker]:hidden">
                <span aria-hidden className="w-9 shrink-0 -rotate-3 transition duration-500 group-open:rotate-0">
                  <CardArt cardId={ids[0]} sizes="36px" className="rounded-md shadow-[var(--shadow-card)]" />
                </span>
                <h3 className={cn(h3Class, 'flex-1 text-[1.3rem] sm:text-[1.45rem]')}>{SUIT_LABELS[locale][suit]}</h3>
                <span className="rounded-full bg-surface-sunken px-2.5 py-0.5 text-xs font-bold text-ink-muted ring-1 ring-line tabular-nums">
                  {ids.length}
                </span>
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-sunken text-ink-muted ring-1 ring-line transition group-open:rotate-180 group-open:bg-accent group-open:text-accent-ink group-open:ring-accent"
                >
                  <ChevronDown className="size-4" />
                </span>
              </summary>
              <div className="overflow-x-auto border-t border-line">
                <table className="w-full min-w-[44rem] text-sm">
                  <thead>
                    <tr className={TABLE_HEAD}>
                      <th scope="col" className="px-5 py-3 font-bold sm:px-6">
                        {L.lexicon}
                      </th>
                      {CARD_CONTEXTS.map((c) => (
                        <th key={c} scope="col" className="px-5 py-3 font-bold">
                          {contexts[c]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {ids.map((id) => {
                      const name = cards.name(id)
                      const lex = lexiconHref.get(id)
                      return (
                        <tr key={id} className="transition hover:bg-accent-soft/40">
                          <th scope="row" className="px-5 py-2.5 text-left font-semibold sm:px-6">
                            {lex ? (
                              <Link href={lex} className="text-ink no-underline transition hover:text-accent">
                                {name}
                              </Link>
                            ) : (
                              name
                            )}
                          </th>
                          {CARD_CONTEXTS.map((c) => {
                            const hit = article.get(`${id}:${c}`)
                            return (
                              <td key={c} className="px-5 py-2.5">
                                {hit ? (
                                  <Link href={hit.href} title={hit.title} className={QUIET_LINK}>
                                    {L.inContext(name, c)}
                                  </Link>
                                ) : null}
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </details>
          )
        })}
      </div>
    </PageSection>
  )
}
