'use client'

/**
 * The interactive part of the "Alles ist verbunden" scene (v1 components/home/
 * ConnectionsSection): three pillars (tarot, astrology, life topics) with their marks, and
 * three example cards. Pointing at, focusing or tapping an example lights the marks it
 * connects. All texts arrive as props from the server, so they are in the HTML; the state
 * only adds the highlight. No animation library: transitions are CSS.
 */
import { useState } from 'react'
import { ArrowRight, Briefcase, Compass, Heart, Layers, Moon, Sparkles, Star, Sun, Zap, type LucideIcon } from 'lucide-react'
import { cn } from '@/ui/cn'

export interface ConnectionPillar {
  key: 'tarot' | 'astro' | 'life'
  title: string
  description: string
  nodes: { id: string; label: string }[]
}

export interface ConnectionExample {
  card: string
  theme: string
  astro: string
  description: string
  /** ids of the marks this example connects (one per pillar). */
  nodes: string[]
}

const PILLAR_ICON: Record<ConnectionPillar['key'], LucideIcon> = { tarot: Layers, astro: Sun, life: Heart }

const NODE_ICON: Record<string, LucideIcon> = {
  major: Star,
  cups: Heart,
  wands: Sparkles,
  sun: Sun,
  moon: Moon,
  love: Heart,
  career: Briefcase,
  decisions: Compass,
}

export function ConnectionsDiagram({
  pillars,
  examples,
  hint,
  influence,
}: {
  pillars: ConnectionPillar[]
  examples: ConnectionExample[]
  hint: string
  influence: string
}) {
  /** Example under the pointer or keyboard focus. */
  const [hover, setHover] = useState<number | null>(null)
  /** Example kept open by a tap or click. */
  const [pinned, setPinned] = useState<number | null>(null)
  const active = hover ?? pinned
  const lit = active === null ? [] : examples[active].nodes

  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
        {pillars.map((pillar) => {
          const Icon = PILLAR_ICON[pillar.key]
          const on = pillar.nodes.some((n) => lit.includes(n.id))
          return (
            <li
              key={pillar.key}
              className={cn(
                'glass rounded-3xl p-6 outline outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-500 sm:p-7',
                on && 'outline-[color-mix(in_oklab,var(--aura-2)_70%,transparent)] shadow-[0_30px_70px_-40px_hsl(42_85%_52%/0.7)]',
              )}
            >
              <div className="flex items-center gap-4">
                <span
                  aria-hidden
                  className={cn(
                    'grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent ring-1 ring-inset ring-accent/20 transition-colors duration-500',
                    on && 'bg-[linear-gradient(135deg,var(--aura-1),var(--aura-2))] text-[hsl(38_40%_8%)]',
                  )}
                >
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <h3 className="font-serif text-[1.5rem] leading-tight text-ink">{pillar.title}</h3>
                  <p className="mt-0.5 text-sm leading-snug text-ink-muted">{pillar.description}</p>
                </div>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2">
                {pillar.nodes.map((node) => {
                  const NodeIcon = NODE_ICON[node.id] ?? Star
                  const nodeOn = lit.includes(node.id)
                  return (
                    <li
                      key={node.id}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ring-1 ring-inset transition duration-500',
                        nodeOn
                          ? 'bg-[linear-gradient(120deg,var(--aura-1),var(--aura-2))] text-[hsl(38_40%_8%)] ring-transparent'
                          : 'bg-surface-sunken/70 text-ink-muted ring-line',
                      )}
                    >
                      <NodeIcon className="size-3.5" strokeWidth={1.75} aria-hidden />
                      {node.label}
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
      </ul>

      <p className="mb-4 mt-8 text-center text-sm text-ink-muted">{hint}</p>
      <ul className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {examples.map((example, i) => {
          const on = active === i
          return (
            <li key={example.card}>
              <button
                type="button"
                aria-pressed={pinned === i}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={() => setPinned(pinned === i ? null : i)}
                className={cn(
                  'flex h-full w-full cursor-pointer items-start gap-3 rounded-2xl p-4 text-left ring-1 ring-inset transition duration-300',
                  on ? 'bg-accent-soft ring-accent/50' : 'bg-surface-sunken/60 ring-line hover:ring-accent/40',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'grid size-10 shrink-0 place-items-center rounded-xl transition-colors duration-300',
                    on ? 'bg-[linear-gradient(135deg,var(--aura-1),var(--aura-2))] text-[hsl(38_40%_8%)]' : 'bg-surface-raised text-ink-muted',
                  )}
                >
                  <Zap className="size-[1.1rem]" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.95rem]">
                    <span className={cn('font-semibold transition-colors', on ? 'text-accent' : 'text-ink')}>{example.card}</span>
                    <ArrowRight className="size-3 text-ink-muted" aria-hidden />
                    <span className="text-ink-muted">{example.theme}</span>
                  </span>
                  <span className="mt-1 block text-sm leading-snug text-ink-muted">{example.description}</span>
                  {/* Always in the HTML; the highlight only changes how strong it reads. */}
                  <span
                    className={cn(
                      'mt-3 flex flex-wrap items-center gap-x-2 border-t pt-3 text-xs transition-colors duration-300',
                      on ? 'border-accent/30 text-accent' : 'border-line text-ink-muted',
                    )}
                  >
                    <Star className="size-3" aria-hidden />
                    <span className="font-medium">{example.astro}</span>
                    <span aria-hidden>•</span>
                    <span className="text-ink-muted">{influence}</span>
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
