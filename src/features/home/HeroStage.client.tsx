'use client'

/**
 * The 3D layer of the home opening (./hero-scene, three.js): one canvas across the whole
 * first screen, behind the text.
 *
 * SEO / performance: the server renders the drawn card as a normal image (`children`, inside
 * the anchor box), so the opening is complete without JavaScript, without WebGL and with
 * reduced motion. three.js and the card textures (small optimised sizes from the image
 * optimiser) are fetched when the browser is idle after load — never on the critical path;
 * the h1 text stays the LCP element. The canvas fades in over the image once the first card
 * is there. It is aria-hidden, takes no pointer events and has no size of its own (no shift).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getCardImage } from '@core/data/tarotCardImages'
import { cn } from '@/ui/cn'

/** Optimised texture URL (a width the image optimiser serves). */
const texture = (cardId: number, width: 256 | 640) => `/_next/image?url=${encodeURIComponent(getCardImage(cardId) ?? '')}&w=${width}&q=75`

export function HeroStage({
  drawn,
  orbit,
  children,
  className,
  label,
}: {
  drawn: number[]
  orbit: number[]
  children: ReactNode
  className?: string
  label?: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const anchor = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const cv = canvas.current
    const box = anchor.current
    if (!cv || !box) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return

    let stop: (() => void) | undefined
    let cancelled = false
    const load = () => {
      import('./hero-scene')
        .then((scene) => {
          if (cancelled) return
          stop = scene.start(cv, {
            anchor: box,
            drawn: drawn.map((id) => texture(id, 640)),
            orbit: orbit.map((id) => texture(id, 256)),
            onReady: () => setReady(true),
          })
        })
        // No WebGL: the image stays.
        .catch(() => undefined)
    }
    const idle = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 2500 }) : window.setTimeout(load, 900)
    return () => {
      cancelled = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      stop?.()
    }
    // The cards are static for the lifetime of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden
        className={cn('pointer-events-none absolute inset-0 -z-10 size-full transition-opacity duration-[1400ms] ease-out', ready ? 'opacity-100' : 'opacity-0')}
      />
      {/* The anchor: the 3D card is placed in the middle of this box and sized by its height. */}
      {/* With a label the scene is one image for screen readers (v1 alt.heroBackground). */}
      <div
        ref={anchor}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cn('grid place-items-center', className)}
      >
        <div className={cn('transition-opacity duration-1000', ready ? 'opacity-0' : 'opacity-100')}>{children}</div>
      </div>
    </>
  )
}
