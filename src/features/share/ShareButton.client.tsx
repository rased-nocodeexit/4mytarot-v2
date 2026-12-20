'use client'

import { useState } from 'react'
import { Link2Off, Loader2, Share2 } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { confirmDialog, confirmThen, copyText, successDialog, toast } from '@/ui/dialog'
import { buttonClass } from '@/ui/primitives'

/** What the share API needs (POST /api/share). */
export type ShareRequest =
  { kind: 'compatibility'; id: string; lang: string } | { kind: 'astroChart'; sunSign: string; moonSign: string; risingSign: string | null; lang: string }

/**
 * "Teilen" (v1 strings astroChart.share / eastWest.share): creates the public link and shows
 * it in the site's success dialog (copy field; "Teilen …" opens the system share sheet where
 * there is one). Once a link exists, "disable link" withdraws it (DELETE /api/share) after a
 * destructive confirm; sharing again makes a new one. Outcomes come as toasts.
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
  const { t } = useI18n()
  const [state, setState] = useState<'idle' | 'busy'>('idle')
  const [hasLink, setHasLink] = useState(false)

  async function share() {
    if (state === 'busy') return
    setState('busy')
    let url: string
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(request),
      })
      const data = (await res.json().catch(() => ({}))) as { url?: string }
      if (!res.ok || !data.url) throw new Error(`HTTP ${res.status}`)
      url = data.url
      setHasLink(true)
    } catch {
      toast(labels.error, { tone: 'error' })
      return
    } finally {
      setState('idle')
    }
    // The link is made: show it (copy field), with the system share sheet where there is one.
    const canShare = typeof navigator.share === 'function'
    const choice = await successDialog({
      icon: 'link',
      title: t('dialog.share.title'),
      description: t('dialog.share.text'),
      copyValue: url,
      actions: canShare
        ? [
            { id: 'share', label: t('dialog.share.via'), primary: true },
            { id: 'done', label: t('dialog.done') },
          ]
        : [{ id: 'done', label: t('dialog.done'), primary: true }],
    })
    if (choice === 'share') {
      try {
        await navigator.share({ url, title })
      } catch (error) {
        // Closing the sheet is no error; anything else falls back to copying.
        if (!(error instanceof DOMException && error.name === 'AbortError') && (await copyText(url))) toast(labels.copied)
      }
    }
  }

  async function revoke() {
    if (state === 'busy') return
    const ok = await confirmThen(
      { confirm: confirmDialog, toast },
      {
        tone: 'danger',
        icon: 'unlink',
        title: t('dialog.revoke.title'),
        description: t('dialog.revoke.text'),
        confirmLabel: labels.revoke,
        done: labels.revoked,
        failed: labels.error,
      },
      async () => {
        setState('busy')
        try {
          const res = await fetch('/api/share', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(request),
          })
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
        } finally {
          setState('idle')
        }
      },
    )
    if (ok) setHasLink(false)
  }

  const Icon = state === 'busy' ? Loader2 : Share2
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
    </>
  )
}
