'use client'

/**
 * v1 CheckoutFallbackDialog: shown when the redirect to Stripe did not happen (blocked by
 * a content blocker or in-app browser), or before redirecting ('pre-redirect').
 */
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowRight, Copy, ExternalLink, RefreshCw, ShieldAlert, X } from 'lucide-react'
import { useState } from 'react'
import { IconTile, dialogPanelClass, iconButtonClass, overlayClass } from '@/features/marketing/ui'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'

export interface FallbackLabels {
  linkCopied: string
  linkCopiedDescription: string
  blockerDetected: string
  blockerDescription: string
  troubleshootingTitle: string
  troubleshootingTip1: string
  troubleshootingTip2: string
  troubleshootingTip3: string
  openManually: string
  copyLink: string
  retry: string
  preRedirectTitle: string
  preRedirectDescription: string
  continueToPayment: string
  close: string
}

export function CheckoutFallbackDialog({
  open,
  onOpenChange,
  checkoutUrl,
  onRetry,
  mode = 'blocked',
  labels: L,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  checkoutUrl: string | null
  onRetry: () => void
  mode?: 'pre-redirect' | 'blocked'
  labels: FallbackLabels
}) {
  const [copied, setCopied] = useState<string | null>(null)

  const copyLink = async () => {
    if (!checkoutUrl) return
    try {
      await navigator.clipboard.writeText(checkoutUrl)
      setCopied(`${L.linkCopied} – ${L.linkCopiedDescription}`)
    } catch {
      // Older browsers: copy through a temporary textarea.
      const area = document.createElement('textarea')
      area.value = checkoutUrl
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
      setCopied(L.linkCopied)
    }
  }

  const preRedirect = mode === 'pre-redirect'

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={cn(overlayClass, 'z-50')} />
        <Dialog.Content
          className={cn(
            dialogPanelClass,
            'fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto text-ink',
          )}
        >
          <IconTile icon={ShieldAlert} tone={preRedirect ? 'accent' : 'warning'} size="lg" />
          <Dialog.Title className="mt-5 pr-10 font-serif text-[1.75rem] leading-tight text-ink">
            {preRedirect ? L.preRedirectTitle : L.blockerDetected}
          </Dialog.Title>
          <Dialog.Description className="mt-2 leading-relaxed text-ink-muted">
            {preRedirect ? L.preRedirectDescription : L.blockerDescription}
          </Dialog.Description>

          <div className="mt-6 rounded-2xl bg-surface-sunken p-4 ring-1 ring-line">
            <p className="text-sm font-bold text-ink">{L.troubleshootingTitle}</p>
            <ol className="mt-3 space-y-2.5 text-sm text-ink-muted">
              {[L.troubleshootingTip1, L.troubleshootingTip2, L.troubleshootingTip3].map((tip, i) => (
                <li key={tip} className="flex items-start gap-3">
                  <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-raised text-xs font-bold text-accent ring-1 ring-line">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{tip}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            {preRedirect ? (
              <Button size="lg" className="w-full" onClick={() => checkoutUrl && (window.location.href = checkoutUrl)}>
                <ArrowRight className="size-4" aria-hidden />
                {L.continueToPayment}
              </Button>
            ) : (
              <Button size="lg" className="w-full" onClick={() => checkoutUrl && window.open(checkoutUrl, '_blank', 'noopener,noreferrer')}>
                <ExternalLink className="size-4" aria-hidden />
                {L.openManually}
              </Button>
            )}
            <Button variant="secondary" className="w-full" onClick={copyLink}>
              <Copy className="size-4" aria-hidden />
              {L.copyLink}
            </Button>
            {preRedirect ? null : (
              <Button variant="ghost" className="w-full" onClick={onRetry}>
                <RefreshCw className="size-4" aria-hidden />
                {L.retry}
              </Button>
            )}
          </div>

          <p role="status" className="mt-3 min-h-5 text-center text-sm font-semibold text-accent">
            {copied}
          </p>
          {checkoutUrl ? (
            <p className="mt-1 break-all rounded-xl bg-surface-sunken px-3 py-2 font-mono text-xs text-ink-muted ring-1 ring-line">
              {checkoutUrl.substring(0, 60)}...
            </p>
          ) : null}

          <Dialog.Close className={cn(iconButtonClass, 'absolute right-4 top-4')} aria-label={L.close}>
            <X className="size-5" aria-hidden />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
