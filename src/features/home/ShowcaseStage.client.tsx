'use client'

/**
 * The stage of the home premium showcase: one large dark vitrine with a foil edge (dark on
 * both themes) that holds a real 3D scene (./showcase-scene, three.js) — one tarot card per
 * feature in a ring around a glowing sphere — and, as HTML over and under it, the chosen
 * feature (large foil numeral, name, text), two arrows and one numbered tab per feature whose
 * top line fills while the ring advances on its own.
 *
 * SEO / a11y / performance: the titles are server-rendered <h3><button aria-pressed> tabs
 * and all descriptions are in the HTML. The canvas is aria-hidden. three.js and the
 * card textures load only when the stage comes near the viewport; until then (and without
 * WebGL or with reduced motion) the chosen card is shown as a normal image, so the stage is
 * never empty. All boxes have fixed heights (no shift).
 */
import Image from 'next/image'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CARD_IMAGE_SIZE, getCardImage } from '@core/data/tarotCardImages'
import { cn } from '@/ui/cn'
import type { ShowcaseScene } from './showcase-scene'

export interface StageItem {
  key: string
  cardId: number
  title: string
  description: string
  icon: ReactNode
  badge?: ReactNode
}

const ADVANCE_MS = 6500
const pad = (i: number) => String(i).padStart(2, '0')
const foilLine = 'bg-[linear-gradient(90deg,var(--aura-2),var(--aura-1))]'
const arrowClass =
  'grid size-12 place-items-center rounded-full bg-black/50 text-[hsl(46_88%_84%)] ring-1 ring-inset ring-[hsl(45_80%_80%/0.3)] backdrop-blur-md transition duration-300 hover:bg-[hsl(43_74%_68%)] hover:text-[hsl(40_20%_5%)] hover:ring-transparent'

export function ShowcaseStage({ items, actions }: { items: StageItem[]; actions: ReactNode }) {
  const n = items.length
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [hover, setHover] = useState(false)
  const [inView, setInView] = useState(false)
  const [ready, setReady] = useState(false)
  const [reduce, setReduce] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ShowcaseScene | null>(null)
  const activeRef = useRef(0)
  const running = auto && !hover && inView && !reduce

  const go = (i: number, byUser = true) => {
    const next = ((i % n) + n) % n
    activeRef.current = next
    setActive(next)
    scene.current?.setActive(next)
    if (byUser) setAuto(false)
  }
  // The 3D scene calls back into the latest `go` (card clicked or dragged).
  const goRef = useRef(go)
  useEffect(() => {
    goRef.current = go
  })

  // In view? (auto-advance) — and near the viewport? (load the 3D scene once)
  useEffect(() => {
    const el = root.current
    const cv = canvas.current
    if (!el || !cv) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setReduce(reduced)
    const view = new IntersectionObserver((e) => setInView(e[0]?.isIntersecting ?? false), { threshold: 0.3 })
    view.observe(el)

    let cancelled = false
    let near: IntersectionObserver | undefined
    if (!reduced) {
      near = new IntersectionObserver(
        (e) => {
          if (!e[0]?.isIntersecting) return
          near?.disconnect()
          import('./showcase-scene')
            .then((mod) => {
              if (cancelled) return
              scene.current = mod.start(cv, {
                images: items.map((item) => getCardImage(item.cardId) ?? ''),
                initial: activeRef.current,
                onSelect: (i) => goRef.current(i),
                onReady: () => setReady(true),
              })
            })
            // No WebGL: the image fallback stays.
            .catch(() => undefined)
        },
        { rootMargin: '500px' },
      )
      near.observe(el)
    }
    return () => {
      cancelled = true
      view.disconnect()
      near?.disconnect()
      scene.current?.dispose()
      scene.current = null
    }
    // The items are static for the lifetime of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const current = items[active]
  const fallbackSrc = getCardImage(current.cardId)

  return (
    <div ref={root} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <div
        data-theme="dark"
        className="aura-ring relative isolate overflow-hidden rounded-[1.75rem] bg-[radial-gradient(90%_70%_at_62%_38%,hsl(41_52%_13%),hsl(40_14%_4.5%)_60%,hsl(40_10%_2.5%))] text-ink shadow-[0_70px_160px_-70px_hsl(42_85%_50%/0.65)] sm:rounded-[2.5rem]"
      >
        <div aria-hidden className="stars pointer-events-none absolute inset-0 -z-10 opacity-70" />

        <div className="relative lg:h-[41rem]">
          {/* The 3D scene (and the plain image until it is ready) */}
          <div aria-hidden className="relative h-[23rem] sm:h-[30rem] lg:absolute lg:inset-0 lg:h-auto">
            <div className={cn('pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-1000 lg:left-[32%]', ready ? 'opacity-0' : 'opacity-100')}>
              <span className="sc-halo absolute size-[19rem] rounded-full sm:size-[26rem]" />
              <span className="absolute size-[22rem] rounded-full bg-[radial-gradient(closest-side,hsl(42_85%_55%/0.5),transparent)] blur-2xl sm:size-[34rem]" />
              {fallbackSrc ? (
                <Image
                  src={fallbackSrc}
                  alt=""
                  width={CARD_IMAGE_SIZE.width}
                  height={CARD_IMAGE_SIZE.height}
                  sizes="(min-width: 640px) 224px, 176px"
                  className="relative aspect-[2/3] h-auto w-44 rounded-xl object-cover shadow-[0_40px_80px_-30px_rgb(0_0_0/1),0_0_90px_-14px_hsl(42_90%_58%/0.7)] ring-1 ring-[hsl(45_86%_78%/0.8)] [object-view-box:inset(2.6%)] sm:w-56"
                />
              ) : null}
            </div>
            <canvas
              ref={canvas}
              className={cn('absolute inset-0 size-full cursor-grab touch-pan-y transition-opacity duration-1000 active:cursor-grabbing', ready ? 'opacity-100' : 'opacity-0')}
            />
          </div>

          {/* The chosen feature */}
          <div className="pointer-events-none relative px-6 pb-8 pt-2 sm:px-10 lg:absolute lg:inset-y-0 lg:left-12 lg:flex lg:w-[31%] lg:flex-col lg:justify-center lg:p-0 xl:left-16">
            <p aria-hidden className="font-serif leading-none">
              <span key={active} className="aura-text inline-block text-[5rem] tabular-nums motion-safe:animate-[home-deal_0.6s_cubic-bezier(.2,.7,.2,1)_both] sm:text-[7.5rem]">
                {pad(active + 1)}
              </span>
              <span className="ml-2 text-[1.1rem] tabular-nums text-white/55">/ {pad(n)}</span>
            </p>
            <div className="mt-4 grid">
              {items.map((item, i) => {
                const on = i === active
                return (
                  <div
                    key={item.key}
                    className={cn(
                      'col-start-1 row-start-1 transition-[opacity,transform,visibility] duration-500 ease-out',
                      on ? 'visible translate-y-0 opacity-100 delay-150' : 'invisible translate-y-3 opacity-0',
                    )}
                  >
                    {item.badge ? <p className="mb-3">{item.badge}</p> : null}
                    <p className="font-serif text-[2.2rem] leading-[1.05] text-ink sm:text-[2.9rem]">
                      <span className="aura-text">{item.title}</span>
                    </p>
                    <p className="mt-4 max-w-md text-[1.02rem] leading-relaxed text-white/75 sm:text-[1.1rem]">{item.description}</p>
                  </div>
                )
              })}
            </div>
            <p className="pointer-events-auto mt-7 flex gap-2">
              <button type="button" onClick={() => go(active - 1)} aria-label={items[(active - 1 + n) % n].title} className={arrowClass}>
                <ArrowLeft className="size-[1.1rem]" strokeWidth={1.5} aria-hidden />
              </button>
              <button type="button" onClick={() => go(active + 1)} aria-label={items[(active + 1) % n].title} className={arrowClass}>
                <ArrowRight className="size-[1.1rem]" strokeWidth={1.5} aria-hidden />
              </button>
            </p>
          </div>
        </div>

        {/* One tab per feature (nine: a 3 × 3 grid, one row on wide screens); the top line
            of the chosen one fills while the ring advances. */}
        <ul className="relative grid grid-cols-3 border-t border-line xl:grid-cols-9">
          {items.map((item, i) => {
            const on = i === active
            return (
              <li key={item.key} className="relative min-w-0 border-b border-line xl:border-b-0 xl:border-r xl:last:border-r-0">
                <span aria-hidden className={cn('pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,hsl(43_80%_60%/0.18),transparent_75%)] transition-opacity duration-500', on ? 'opacity-100' : 'opacity-0')} />
                <span aria-hidden className="absolute inset-x-0 -top-px block h-0.5 overflow-hidden">
                  {on ? (
                    running ? (
                      <span
                        key={`p-${active}`}
                        className={cn('block h-full origin-left', foilLine)}
                        style={{ animation: `sc-progress ${ADVANCE_MS}ms linear forwards` }}
                        onAnimationEnd={(e) => {
                          // Ignore instant ends (reduced-motion CSS shortens every animation).
                          if (e.elapsedTime * 1000 > ADVANCE_MS / 2) go(active + 1, false)
                        }}
                      />
                    ) : (
                      <span className={cn('block h-full', foilLine)} />
                    )
                  ) : null}
                </span>
                <h3 className="relative font-sans text-[0.88rem] font-normal leading-snug tracking-normal">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => go(i)}
                    className={cn(
                      'group flex min-h-[5.75rem] w-full flex-col items-start gap-2 px-3 py-4 text-left transition-colors duration-300 sm:px-5 xl:px-3.5',
                      on ? 'text-ink' : 'text-ink-muted hover:bg-white/[0.04] hover:text-ink',
                    )}
                  >
                    <span className="flex w-full items-center justify-between">
                      <span className={cn('font-serif text-[1.25rem] leading-none tabular-nums transition-colors', on ? 'text-accent' : 'text-ink-muted group-hover:text-accent')}>{pad(i + 1)}</span>
                      <span className={cn('transition-colors', on ? 'text-accent' : 'text-ink-muted/70 group-hover:text-accent')}>{item.icon}</span>
                    </span>
                    {/* Long German compounds: hyphenate, and never spill into the next tab. */}
                    <span className={cn('w-full hyphens-auto break-words text-[0.8rem] sm:text-[0.88rem]', on && 'font-medium')}>{item.title}</span>
                  </button>
                </h3>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:justify-center [&>*]:whitespace-nowrap">{actions}</div>
    </div>
  )
}
