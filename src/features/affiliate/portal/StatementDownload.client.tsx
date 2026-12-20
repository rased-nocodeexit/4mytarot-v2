'use client'

import { Download, Loader2 } from 'lucide-react'
import { useEffect, useState, type MouseEvent } from 'react'
import { useI18n } from '@/i18n/client'
import { toast } from '@/ui/dialog'

/**
 * Download of one credit-note PDF (v1 PartnerStatements). A plain link without JavaScript;
 * with it the PDF is fetched first, so a failed request shows v1's "Download failed."
 * message instead of an error page in a new tab.
 */
export function StatementDownload({ href, label, errorLabel, filename }: { href: string; label: string; errorLabel: string; filename: string }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!failed) return
    const timer = window.setTimeout(() => setFailed(false), 5000)
    return () => window.clearTimeout(timer)
  }, [failed])

  async function download(event: MouseEvent<HTMLAnchorElement>) {
    // Ctrl/Cmd-click and middle-click keep the browser's own behaviour.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      const res = await fetch(href, { credentials: 'same-origin' })
      if (!res.ok || !res.headers.get('Content-Type')?.includes('application/pdf')) throw new Error(String(res.status))
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.append(a)
      a.click()
      a.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
      toast(t('common.downloadStarted'))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className="relative inline-flex flex-col items-end">
      <a
        href={href}
        target="_blank"
        rel="noopener"
        onClick={download}
        aria-busy={busy || undefined}
        className="inline-grid size-11 place-items-center rounded-full bg-surface-sunken text-ink ring-1 ring-line transition hover:text-accent hover:ring-accent/30"
        aria-label={label}
      >
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
      </a>
      <span role="alert" className={failed ? 'mt-1.5 whitespace-nowrap text-xs font-semibold text-[hsl(4_70%_48%)] dark:text-[hsl(4_90%_72%)]' : 'sr-only'}>
        {failed ? errorLabel : ''}
      </span>
    </span>
  )
}
