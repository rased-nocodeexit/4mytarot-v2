'use client'

import { useState } from 'react'
import { Check, Link2Off, Loader2, Share2 } from 'lucide-react'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'

/** What the share API needs (POST /api/share). */
export type ShareRequest =
  { kind: 'compatibility'; id: string; lang: string } | { kind: 'astroChart'; sunSign: string; moonSign: string; risingSign: string | null; lang: string }

/**
 * "Teilen" (v1 strings astroChart.share / eastWest.share): creates the public link, then opens
 * the system share sheet where there is one (phones), else copies the link. The status
 * (copied / error) is announced politely. Once a link exists, "disable link" withdraws it
 * (DELETE /api/share); sharing again makes a new one.
 */
export function ShareButton({
  request,
  labels,
  title,
  variant = 'secondary',
  iconOnly = false,
  className,
}: {
  request: ShareRequest
  labels: { share: string; copied: string; error: string; revoke?: string; revoked?: string }
  /** Title for the system share sheet. */
  title?: string
  variant?: 'secondary' | 'ink' | 'outline'
  iconOnly?: boolean
  className?: string
}) {
  const [state, setState] = useState<'idle' | 'busy' | 'copied' | 'error' | 'revoked'>('idle')
  const [hasLink, setHasLink] = useState(false)

  async function share() {
    if (state === 'busy') return
    setState('busy')
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(request),
      })
      const data = (await res.json().catch(() => ({}))) as { url?: string }
      if (!res.ok || !data.url) throw new Error(`HTTP ${res.status}`)
      setHasLink(true)
      if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
        try {
          await navigator.share({ url: data.url, title })
          setState('idle')
          return
        } catch (error) {
          // The user closed the sheet: nothing to report. Any other failure falls back to copying.
          if (error instanceof DOMException && error.name === 'AbortError') {
            setState('idle')
            return
          }
        }
      }
      await navigator.clipboard.writeText(data.url)
      setState('copied')
      window.setTimeout(() => setState((s) => (s === 'copied' ? 'idle' : s)), 2500)
    } catch {
      setState('error')
    }
  }

  async function revoke() {
    if (state === 'busy') return
    setState('busy')
    try {
      const res = await fetch('/api/share', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(request),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setHasLink(false)
      setState('revoked')
    } catch {
      setState('error')
    }
  }

  const Icon = state === 'busy' ? Loader2 : state === 'copied' ? Check : Share2
  return (
    <>
      <button
        type="button"
        onClick={() => void share()}
        disabled={state === 'busy'}
        aria-label={iconOnly ? labels.share : undefined}
        title={iconOnly ? labels.share : undefined}
        className={buttonClass(variant, 'sm', cn('h-11', iconOnly ? 'size-11 px-0' : 'px-4', className))}
      >
        <Icon className={cn('size-4', state === 'busy' && 'animate-spin motion-reduce:animate-none')} aria-hidden />
        {iconOnly ? null : labels.share}
      </button>
      {hasLink && labels.revoke ? (
        <button type="button" onClick={() => void revoke()} disabled={state === 'busy'} className={buttonClass('ghost', 'sm', 'h-11 px-3')}>
          <Link2Off className="size-4" aria-hidden />
          {labels.revoke}
        </button>
      ) : null}
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'text-sm font-semibold',
          state === 'error' ? 'text-[hsl(4_70%_45%)] dark:text-[hsl(4_90%_72%)]' : 'text-accent',
          state !== 'copied' && state !== 'error' && state !== 'revoked' && 'sr-only',
        )}
      >
        {state === 'copied' ? labels.copied : state === 'error' ? labels.error : state === 'revoked' ? (labels.revoked ?? '') : ''}
      </span>
    </>
  )
}
