/**
 * The spreads overview's catalogue: one tile per spread and tarot tool (name, card count, free /
 * premium badge, one line, diagram or icon), all server-rendered, with the category filter on
 * top (CatalogFilter, filter.css). Filtering only hides tiles; there is no filtered URL.
 */
import Link from 'next/link'
import { ArrowUpRight, type LucideIcon } from 'lucide-react'
import type { Spread } from '@/routes/calendar'
import { cn } from '@/ui/cn'
import { h3Class } from '@/ui/page'
import { AccessBadge } from './AccessBadge'
import { CATEGORIES, filterHash, type Category } from './catalog'
import { CatalogFilter } from './CatalogFilter.client'
import type { CatalogCopy } from './catalogCopy'
import type { SpreadAccess } from './logic'
import { SpreadDiagram } from './SpreadDiagram'
import './filter.css'

export interface CatalogItem {
  key: string
  href: string
  name: string
  summary: string
  cards: string
  access: SpreadAccess
  categories: readonly Category[]
  /** A spread shows its diagram, a tool its icon. */
  spread?: Spread
  icon?: LucideIcon
}

export const CATALOG_ROOT_ID = 'alle-legungen'

export function SpreadCatalog({
  items,
  copy,
  accessLabels,
}: {
  items: CatalogItem[]
  copy: CatalogCopy
  accessLabels: { free: string; premium: string; subscription: string }
}) {
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, items.filter((i) => i.categories.includes(c)).length])) as Record<Category, number>
  return (
    <div id={CATALOG_ROOT_ID} className="sf-root scroll-mt-28">
      {CATEGORIES.map((c) => (
        <span key={c} id={filterHash(c)} className="sf-anchor" aria-hidden />
      ))}
      <CatalogFilter
        rootId={CATALOG_ROOT_ID}
        label={copy.filterLabel}
        allLabel={copy.all}
        labels={copy.categories}
        counts={counts}
        total={items.length}
        resultsTemplate={copy.results}
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.key} className="sf-tile flex" data-cat={item.categories.join(' ')}>
            <Link href={item.href} className="glass lift group flex w-full flex-col rounded-3xl p-4 no-underline sm:p-5">
              {item.spread ? (
                <SpreadDiagram id={item.spread} size="sm" />
              ) : item.icon ? (
                <ToolVisual icon={item.icon} />
              ) : null}
              <span className="mt-4 flex flex-wrap items-center gap-2">
                <AccessBadge access={item.access} labels={accessLabels} />
                <span className="text-sm text-ink-muted">{item.cards}</span>
              </span>
              <span className="mt-3 flex items-start justify-between gap-3">
                <span className={cn(h3Class, 'block font-serif')}>{item.name}</span>
                <ArrowUpRight className="mt-1 size-5 shrink-0 text-ink-muted transition group-hover:text-accent" aria-hidden />
              </span>
              <span className="mt-2 block text-sm leading-relaxed text-ink-muted">{item.summary}</span>
              <span className="mt-auto flex flex-wrap gap-1.5 pt-4">
                {item.categories.map((c) => (
                  <span key={c} className="rounded-full bg-surface-sunken px-2.5 py-1 text-xs font-semibold text-ink-muted ring-1 ring-line/60">
                    {copy.categories[c]}
                  </span>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * A tool's tile art: its icon on the diagram's backdrop. In the one-column phone list it is a
 * low band (the full diagram-sized box was ~165 px of backdrop around one icon); from sm up it
 * keeps the diagram's proportions so tiles in a row line up.
 */
function ToolVisual({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div aria-hidden className="relative isolate grid h-20 place-items-center overflow-hidden rounded-3xl bg-surface-sunken p-3 ring-1 ring-line sm:aspect-[100/52] sm:h-auto">
      <div className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <span className="grid size-12 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-accent/30 sm:size-16">
        <Icon className="size-6 sm:size-8" />
      </span>
    </div>
  )
}
