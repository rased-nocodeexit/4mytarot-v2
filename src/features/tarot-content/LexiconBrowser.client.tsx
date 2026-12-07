'use client'

import Link from 'next/link'
import { useId, useMemo, useState } from 'react'
import { Coins, Droplets, Flame, Layers, Search, Sparkles, Wind, type LucideIcon } from 'lucide-react'
import { cn } from '@/ui/cn'
import { CardTile, EmptyState } from './ui'

/** v1 Lexikon CATEGORY_INFO: the filter tabs and their card-id ranges. */
const CATEGORIES = [
  { key: 'major', icon: Sparkles, range: [0, 21] },
  { key: 'wands', icon: Flame, range: [22, 35] },
  { key: 'cups', icon: Droplets, range: [36, 49] },
  { key: 'swords', icon: Wind, range: [50, 63] },
  { key: 'pentacles', icon: Coins, range: [64, 77] },
] as const satisfies readonly { key: string; icon: LucideIcon; range: readonly [number, number] }[]

type CategoryKey = (typeof CATEGORIES)[number]['key'] | 'all'

export interface LexiconItem {
  cardId: number
  name: string
  /** Lexicon entry URL; null when the card has no published entry yet. */
  href: string | null
  /** Core meaning, searched along with the name (v1 behaviour). */
  text: string
  /** One line of the card's keywords for the tile. */
  keywords?: string
}

export interface LexiconBrowserLabels {
  search: string
  all: string
  categories: Record<Exclude<CategoryKey, 'all'>, string>
  noResults: string
  comingSoon: string
  filter: string
}

/**
 * Search + category filter over all 78 cards. The full grid is rendered on the server
 * too (this island's SSR output), so every lexicon link is in the HTML.
 */
export function LexiconBrowser({ locale, items, labels }: { locale: string; items: LexiconItem[]; labels: LexiconBrowserLabels }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryKey>('all')
  const inputId = useId()

  const haystacks = useMemo(() => items.map((i) => `${i.name}\n${i.text}`.toLocaleLowerCase(locale)), [items, locale])

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(locale)
    const range = CATEGORIES.find((c) => c.key === category)?.range
    return items.filter((item, i) => (!range || (item.cardId >= range[0] && item.cardId <= range[1])) && (!q || haystacks[i].includes(q)))
  }, [items, haystacks, query, category, locale])

  const tabs: { key: CategoryKey; label: string; Icon: LucideIcon; count: number }[] = [
    { key: 'all', label: labels.all, Icon: Layers, count: items.length },
    ...CATEGORIES.map((c) => ({
      key: c.key,
      label: labels.categories[c.key],
      Icon: c.icon,
      count: items.filter((i) => i.cardId >= c.range[0] && i.cardId <= c.range[1]).length,
    })),
  ]

  return (
    <div>
      {/*
        One glass bar on large screens (search + filter, sticky under the header). Below lg the bar
        dissolves (display: contents): the search sits above, the filter track sticks on its own.
      */}
      <div className="max-lg:contents lg:sticky lg:top-20 lg:z-20 lg:flex lg:items-center lg:gap-3 lg:rounded-full lg:bg-surface-raised/80 lg:p-1.5 lg:shadow-[var(--shadow-float)] lg:ring-1 lg:ring-line lg:backdrop-blur-xl">
        <div className="relative w-full lg:max-w-[15rem] xl:max-w-xs">
          <label htmlFor={inputId} className="sr-only">
            {labels.search}
          </label>
          <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-accent lg:left-4 lg:size-4" aria-hidden />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            autoComplete="off"
            className="h-14 w-full rounded-full bg-surface-raised pl-13 pr-5 text-ink shadow-[var(--shadow-card)] ring-1 ring-line transition placeholder:text-ink-muted/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 lg:h-11 lg:bg-surface-sunken lg:pl-11 lg:shadow-none"
          />
        </div>

        {/* Segmented control; scrolls sideways on narrow phones. */}
        <div className="sticky top-20 z-20 -mx-4 mt-4 flex overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:mx-0 sm:px-1 lg:static lg:m-0 lg:ml-auto lg:p-0 [&::-webkit-scrollbar]:hidden">
          <div
            role="group"
            aria-label={labels.filter}
            className="inline-flex shrink-0 gap-1 rounded-full bg-surface-sunken/90 p-1 shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl max-lg:mx-auto lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0 lg:backdrop-blur-none"
          >
            {tabs.map(({ key, label, Icon, count }) => {
              const active = key === category
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(key)}
                  className={cn(
                    'inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full pl-3.5 pr-2 text-sm font-semibold transition duration-200 lg:gap-1.5 lg:pl-3 lg:pr-1.5',
                    active ? 'bg-accent text-accent-ink shadow-[var(--shadow-glow)]' : 'text-ink-muted hover:bg-surface-raised hover:text-ink',
                  )}
                >
                  <Icon className={cn('size-4', active ? 'text-accent-ink' : 'text-accent')} aria-hidden />
                  {label}
                  <span
                    aria-hidden
                    className={cn(
                      'grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[0.7rem] font-bold tabular-nums',
                      active ? 'bg-white/20 text-accent-ink' : 'bg-surface-raised text-ink-muted ring-1 ring-line',
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:mt-10 xl:grid-cols-6">
        {visible.map((item) => (
          <li key={item.cardId}>
            {item.href ? (
              <Link href={item.href} className="group block h-full rounded-3xl no-underline">
                <CardTile cardId={item.cardId} name={item.name} keywords={item.keywords} />
              </Link>
            ) : (
              <CardTile
                cardId={item.cardId}
                name={item.name}
                keywords={item.keywords}
                muted
                overlay={
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="rounded-full bg-surface-raised/90 px-3 py-1 text-xs font-semibold text-ink shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur">
                      {labels.comingSoon}
                    </span>
                  </span>
                }
              />
            )}
          </li>
        ))}
      </ul>

      {/* One persistent live region; the empty-state well is only visible when nothing matches. */}
      <EmptyState icon={<Search />} className={visible.length > 0 ? 'sr-only' : 'mt-6'}>
        <p role="status" className="font-serif text-2xl text-ink">
          {visible.length === 0 ? labels.noResults : ''}
        </p>
      </EmptyState>
    </div>
  )
}
