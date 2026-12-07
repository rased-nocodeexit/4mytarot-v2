'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/ui/cn'

export interface TabItem {
  id: string
  label: ReactNode
  /** Extra classes for the selected tab. */
  activeClass?: string
}

/**
 * Accessible tabs (WAI-ARIA tabs pattern, automatic activation), styled as the Lumen
 * segmented control (sunken track, raised active pill). Every panel is rendered
 * on the server and stays in the DOM; inactive panels are only `hidden`.
 */
export function Tabs({ items, panels, label }: { items: TabItem[]; panels: ReactNode[]; label: string }) {
  const [active, setActive] = useState(0)
  const base = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = items.length - 1
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: last }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const index = next > last ? 0 : next < 0 ? last : next
    setActive(index)
    refs.current[index]?.focus()
  }

  return (
    <div>
      {/* The track scrolls sideways on narrow phones instead of wrapping (no page scroll). */}
      <div className="sticky top-20 z-20 -mx-4 mb-10 flex overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:mx-0 sm:px-1 [&::-webkit-scrollbar]:hidden">
        <div
          role="tablist"
          aria-label={label}
          onKeyDown={onKeyDown}
          className="mx-auto inline-flex shrink-0 gap-1 rounded-full bg-surface-sunken/90 p-1 shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl"
        >
        {items.map((item, i) => {
          const selected = i === active
          return (
            <button
              key={item.id}
              ref={(el) => {
                refs.current[i] = el
              }}
              id={`${base}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${base}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                'inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition duration-200 sm:px-4',
                selected
                  ? cn('bg-surface-raised text-ink shadow-[var(--shadow-card)] ring-1 ring-line', item.activeClass)
                  : 'text-ink-muted hover:bg-surface-raised/60 hover:text-ink',
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>
      </div>
      {panels.map((panel, i) => (
        <div
          key={items[i]?.id ?? i}
          id={`${base}-panel-${items[i]?.id}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${items[i]?.id}`}
          hidden={i !== active}
          tabIndex={0}
          className="rounded-3xl focus-visible:outline-offset-8"
        >
          {panel}
        </div>
      ))}
    </div>
  )
}
