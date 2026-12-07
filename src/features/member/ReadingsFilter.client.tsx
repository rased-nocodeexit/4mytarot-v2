'use client'

/**
 * Topic filter of the saved readings: Lumen chips ("all" + every topic with its count). The
 * cards stay server-rendered; the filter only hides the ones of other topics
 * (`[data-topic]` items inside), so nothing is fetched or re-rendered.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/ui/cn'

export function ReadingsFilter({
  label,
  allLabel,
  total,
  topics,
  children,
}: {
  label: string
  allLabel: string
  total: number
  topics: { topic: string; count: number }[]
  children: ReactNode
}) {
  const [active, setActive] = useState<string | null>(null)
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    list.current?.querySelectorAll<HTMLElement>('[data-topic]').forEach((el) => {
      el.hidden = active !== null && el.dataset.topic !== active
    })
  }, [active])

  const chip = (key: string | null, text: string, count: number) => {
    const selected = active === key
    return (
      <li key={key ?? '*'}>
        <button
          type="button"
          aria-pressed={selected}
          onClick={() => setActive(key)}
          className={cn(
            'inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full pl-4 pr-1.5 text-sm font-semibold ring-1 transition',
            selected
              ? 'bg-accent text-accent-ink shadow-[var(--shadow-glow)] ring-accent'
              : 'bg-surface-raised text-ink-muted ring-line hover:text-ink hover:ring-accent/40',
          )}
        >
          {text}
          <span
            className={cn(
              'grid h-8 min-w-8 place-items-center rounded-full px-2 text-xs font-bold tabular-nums',
              selected ? 'bg-white/20 text-accent-ink' : 'bg-surface-sunken text-ink',
            )}
          >
            {count}
          </span>
        </button>
      </li>
    )
  }

  return (
    <div className="space-y-5">
      {topics.length > 1 ? (
        <div className="-mx-1 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ul aria-label={label} className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
            {chip(null, allLabel, total)}
            {topics.map((t) => chip(t.topic, t.topic, t.count))}
          </ul>
        </div>
      ) : null}
      <div ref={list}>{children}</div>
    </div>
  )
}
