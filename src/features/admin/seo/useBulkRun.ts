'use client'

import { useCallback, useRef, useState } from 'react'

/** Errors after which a bulk run cannot go on (v1 stopped on rate limits). */
export const BULK_STOP_ERRORS = new Set(['rate_limited', 'ai_unavailable', 'seo_ai_payment', 'unauthorized', 'mfa_required', 'forbidden'])

export interface BulkState {
  /** Which bulk operation runs (drives the progress label). */
  kind: string
  done: number
  total: number
  label: string
}

export type StepResult = 'ok' | 'failed' | 'stop'

/**
 * Sequential bulk runner for AI generation (v1 ran one card at a time with a 2–4 s pause
 * to stay under the rate limit). `stop()` ends the run after the current item.
 */
export function useBulkRun() {
  const [state, setState] = useState<BulkState | null>(null)
  const stopRef = useRef(false)

  const run = useCallback(
    async <T,>(
      kind: string,
      items: T[],
      label: (item: T) => string,
      step: (item: T, index: number) => Promise<StepResult>,
      delayMs: number,
    ): Promise<{ ok: number; failed: number; stoppedAt: number | null }> => {
      stopRef.current = false
      let ok = 0
      let failed = 0
      let stoppedAt: number | null = null
      for (let i = 0; i < items.length; i++) {
        if (stopRef.current) {
          stoppedAt = i
          break
        }
        setState({ kind, done: i, total: items.length, label: label(items[i]) })
        const result = await step(items[i], i)
        if (result === 'ok') ok++
        else failed++
        setState({ kind, done: i + 1, total: items.length, label: label(items[i]) })
        if (result === 'stop') {
          stoppedAt = i + 1
          break
        }
        if (i < items.length - 1) {
          const until = Date.now() + delayMs
          while (Date.now() < until && !stopRef.current) await new Promise((r) => setTimeout(r, 200))
        }
      }
      setState(null)
      return { ok, failed, stoppedAt }
    },
    [],
  )

  const stop = useCallback(() => {
    stopRef.current = true
  }, [])

  return { state, run, stop, busy: state !== null }
}
