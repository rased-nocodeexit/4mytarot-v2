'use client'

/**
 * The category filter of the spreads overview. Server HTML (and the first client render) are
 * plain fragment links that work without JavaScript (filter.css, :target); once hydrated they
 * become toggle buttons (aria-pressed) that set data-filter on the catalogue root and keep the
 * fragment in the address bar for sharing. Tiles are never removed from the DOM.
 */
import { useEffect, useState, useSyncExternalStore } from 'react'
import { cn } from '@/ui/cn'
import { CATEGORIES, categoryFromHash, filterHash, type Category } from './catalog'

const noopSubscribe = () => () => {}

const pill =
  'sf-link inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold no-underline ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const idle = 'bg-surface-raised text-ink ring-line hover:ring-accent/50'
const active = 'bg-accent text-accent-ink ring-accent'

export function CatalogFilter({
  rootId,
  label,
  allLabel,
  labels,
  counts,
  total,
  resultsTemplate,
}: {
  rootId: string
  label: string
  allLabel: string
  labels: Record<Category, string>
  counts: Record<Category, number>
  total: number
  /** "{count} …" */
  resultsTemplate: string
}) {
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false)
  const [filter, setFilter] = useState<Category | null>(null)

  // Read the fragment once and on back/forward; mark the root as scripted (switches the :target rules off).
  useEffect(() => {
    const root = document.getElementById(rootId)
    root?.setAttribute('data-js', '')
    const sync = () => setFilter(categoryFromHash(window.location.hash))
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [rootId])

  useEffect(() => {
    const root = document.getElementById(rootId)
    if (!root) return
    if (filter) root.setAttribute('data-filter', filter)
    else root.removeAttribute('data-filter')
  }, [filter, rootId])

  const choose = (next: Category | null) => {
    setFilter(next)
    const url = `${window.location.pathname}${window.location.search}${next ? `#${filterHash(next)}` : ''}`
    window.history.replaceState(window.history.state, '', url)
  }

  const options: { id: Category | null; text: string }[] = [{ id: null, text: allLabel }, ...CATEGORIES.map((c) => ({ id: c, text: labels[c] }))]

  return (
    <div className="mb-6">
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map(({ id, text }) =>
          hydrated ? (
            <button
              key={id ?? 'all'}
              type="button"
              aria-pressed={filter === id}
              onClick={() => choose(id)}
              className={cn(pill, filter === id ? active : idle)}
            >
              {text}
            </button>
          ) : (
            <a key={id ?? 'all'} href={`#${id ? filterHash(id) : rootId}`} data-for={id ?? 'all'} className={cn(pill, idle)}>
              {text}
            </a>
          ),
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {hydrated ? resultsTemplate.replace('{count}', String(filter ? counts[filter] : total)) : ''}
      </p>
    </div>
  )
}
