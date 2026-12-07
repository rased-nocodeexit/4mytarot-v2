/**
 * Schedules the loading of purely decorative code (the WebGL scenes: three.js is ~500 KB and
 * takes a few hundred milliseconds of main-thread time on a phone to compile and start).
 *
 *  - Pointer devices (desktop, laptop): when the browser is idle after load, as before.
 *  - Touch devices: after the visitor's first scroll, touch or key press, then when idle.
 *    Until then the page shows what the server rendered (every scene has an image or plain
 *    background underneath), and the first seconds of the visit stay free for the content
 *    and for the visitor's first tap.
 *
 * Returns a function that cancels the pending load.
 */
export function whenDecorationFits(load: () => void, idleTimeoutMs = 3000): () => void {
  let cancelled = false
  let idleHandle: number | undefined
  let usedIdleCallback = false

  const whenIdle = () => {
    if (cancelled) return
    if (window.requestIdleCallback) {
      usedIdleCallback = true
      idleHandle = window.requestIdleCallback(() => !cancelled && load(), { timeout: idleTimeoutMs })
    } else {
      idleHandle = window.setTimeout(() => !cancelled && load(), 1000)
    }
  }

  const events = ['scroll', 'touchstart', 'pointerdown', 'keydown'] as const
  const onFirstUse = () => {
    removeListeners()
    whenIdle()
  }
  const removeListeners = () => {
    for (const name of events) window.removeEventListener(name, onFirstUse)
  }

  if (window.matchMedia('(pointer: coarse)').matches) {
    for (const name of events) window.addEventListener(name, onFirstUse, { passive: true, once: true })
  } else {
    whenIdle()
  }

  return () => {
    cancelled = true
    removeListeners()
    if (idleHandle === undefined) return
    if (usedIdleCallback) window.cancelIdleCallback(idleHandle)
    else window.clearTimeout(idleHandle)
  }
}
