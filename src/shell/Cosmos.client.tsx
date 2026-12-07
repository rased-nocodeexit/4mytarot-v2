'use client'

/**
 * Loader of the decorative WebGL scene (./cosmos-scene, three.js) behind the public site.
 *
 * SEO / performance: the server renders only an empty, aria-hidden, fixed canvas that takes
 * no space (CLS 0) and holds no content. three.js is fetched in its own chunk when the
 * browser is idle after load — never on the critical path, so LCP and the HTML are untouched —
 * and not at all with reduced motion, data saver or without WebGL. The canvas fades in once
 * the first frame is ready.
 */
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/ui/cn'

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
    const idle = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 3000 }) : window.setTimeout(load, 1200)
    return () => {
      cancelled = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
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
