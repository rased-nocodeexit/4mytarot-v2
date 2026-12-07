'use client'

import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Spinner } from '../ui/controls'
import { Alert } from '../ui/server'
import { useErrorMessage } from '../ui/useAdminAction'
import { renderEmailPreview } from './actions'
import type { PreviewInput } from './previews'

/**
 * Renders a mail preview on the server (real v2 builders) with a short debounce, so
 * typing in the sample-data fields does not fire one request per keystroke.
 */
export function useEmailPreview(input: PreviewInput) {
  const key = JSON.stringify(input)
  const [state, setState] = useState<{ key: string; subject: string; html: string; error: string | null } | null>(null)
  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      let result
      try {
        result = await renderEmailPreview(JSON.parse(key) as PreviewInput)
      } catch {
        result = { ok: false as const, error: 'network' }
      }
      if (cancelled) return
      setState(result.ok ? { key, ...result.data, error: null } : { key, subject: '', html: '', error: result.error })
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [key])
  return { preview: state, loading: state?.key !== key }
}

/**
 * Sandboxed preview (no scripts; same origin only so the height can follow the mail).
 * Width: a fixed v1 viewport, capped at the available space.
 */
export function PreviewFrame({
  html,
  title,
  width = '100%',
  minHeight = 700,
  loading,
  error,
}: {
  html: string
  title: string
  width?: string
  minHeight?: number
  loading?: boolean
  error?: string | null
}) {
  const { t } = useI18n()
  const errorMessage = useErrorMessage()
  const ref = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(minHeight)

  function measure() {
    const doc = ref.current?.contentDocument
    if (!doc) return
    const h = Math.max(doc.documentElement?.scrollHeight ?? 0, doc.body?.scrollHeight ?? 0)
    if (h > 0) setHeight(Math.max(minHeight, h + 8))
  }

  useEffect(() => {
    // Remeasure when the width changes (text reflows).
    const id = setTimeout(measure, 320)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, html])

  return (
    <div className="relative flex justify-center">
      {error ? (
        <Alert tone="danger" title={t('adminv2.email.preview.failed')} className="w-full">
          {errorMessage(error)}
        </Alert>
      ) : (
        <div
          style={{ width, maxWidth: '100%' }}
          className="overflow-hidden rounded-2xl bg-surface-raised shadow-[var(--shadow-float)] ring-1 ring-line transition-[width] duration-300 motion-reduce:transition-none"
        >
          <iframe
            ref={ref}
            srcDoc={html}
            title={title}
            sandbox="allow-same-origin"
            onLoad={measure}
            className="block w-full border-0 bg-white"
            style={{ height }}
          />
        </div>
      )}
      {loading ? (
        <div className={cn('absolute top-3 right-3 rounded-md bg-surface-raised/95 px-3 py-1.5 shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur')}>
          <Spinner label={t('adminv2.email.loading')} />
        </div>
      ) : null}
    </div>
  )
}
