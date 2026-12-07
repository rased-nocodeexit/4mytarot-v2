'use client'

/**
 * Loader of the decorative WebGL scene (./cosmos-scene, three.js) behind the public site.
 *
 * SEO / performance: the server renders only an empty, aria-hidden, fixed canvas that takes
 * no space (CLS 0) and holds no content. three.js is fetched in its own chunk when the
 * browser is idle after load (on touch devices: after the first scroll or touch, see
 * @/ui/whenDecorationFits) — never on the critical path, so LCP and the HTML are untouched —
 * and not at all with reduced motion, data saver or without WebGL. The canvas fades in once
 * the first frame is ready.
 */
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/ui/cn'
import { whenDecorationFits } from '@/ui/whenDecorationFits'

export function Cosmos() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return

    let stop: (() => void) | undefined
    let cancelled = false
    const load = () => {
      import('./cosmos-scene')
        .then((scene) => {
          if (cancelled) return
          stop = scene.start(el)
          setReady(true)
        })
        // No WebGL (or a lost context): the page simply stays without the scene.
        .catch(() => undefined)
    }
    const cancel = whenDecorationFits(load)
    return () => {
      cancelled = true
      cancel()
      stop?.()
    }
  }, [])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      data-cosmos
      className={cn('pointer-events-none fixed inset-0 -z-10 size-full transition-opacity duration-[1800ms] ease-out', ready ? 'opacity-100' : 'opacity-0')}
    />
  )
}
