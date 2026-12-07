'use client'

/**
 * Scene navigation of the home page: a column of small marks at the right edge, one per
 * scene. The mark of the scene in view stretches into a gold bar; hovering or focusing a mark
 * shows the scene's title. Desktop only (phones scroll naturally). Links are plain anchors,
 * so they work without JavaScript; the observer only adds the "current" state.
 */
import { useEffect, useState } from 'react'
import { cn } from '@/ui/cn'

export function SceneDots({ items, label }: { items: { id: string; label: string }[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => Boolean(el))
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      // A scene is "current" while it crosses the middle of the viewport.
      { rootMargin: '-50% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [items])

  return (
    <nav aria-label={label} className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
      <ol className="flex flex-col items-end gap-1">
        {items.map((item, i) => {
          const on = item.id === active
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={on ? 'true' : undefined}
                className="group flex h-6 items-center justify-end gap-3 no-underline"
              >
                <span
                  className={cn(
                    'pointer-events-none max-w-52 truncate rounded-full bg-surface-raised/90 px-2.5 py-1 text-[0.72rem] text-ink opacity-0 ring-1 ring-inset ring-line backdrop-blur transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100',
                    'translate-x-1 group-hover:translate-x-0',
                  )}
                >
                  <span className="mr-1.5 font-serif text-accent tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  {item.label}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    'block h-px rounded-full transition-all duration-500 ease-out',
                    on ? 'w-9 bg-[linear-gradient(90deg,var(--aura-2),var(--aura-1))]' : 'w-4 bg-ink/35 group-hover:w-6 group-hover:bg-ink/70',
                  )}
                />
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
