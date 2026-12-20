'use client'

/**
 * Renders the dialog queue and the toasts of ./store.ts. Mounted once in the [lang] layout
 * (inside the I18nProvider, which carries the `dialog.` strings).
 */
import { AlertTriangle, Check, Copy, Info, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { DialogShell, dialogButton } from './DialogShell.client'
import { dialogs, type DialogRequest, type DialogState, type Toast } from './store'

const subscribe = dialogs.subscribe
const getState = dialogs.getState
const EMPTY: DialogState = { current: null, queued: 0, toasts: [] }
const getServerState = () => EMPTY

export function DialogHost() {
  const state = useSyncExternalStore(subscribe, getState, getServerState)
  return (
    <>
      <QueuedDialog current={state.current} />
      <Toaster toasts={state.toasts} />
    </>
  )
}

function QueuedDialog({ current }: { current: DialogRequest | null }) {
  const { t } = useI18n()
  const router = useRouter()
  // The last request stays rendered while the panel animates out.
  const [last, setLast] = useState<DialogRequest | null>(current)
  if (current && current !== last) setLast(current)
  const request = current ?? last
  const cancelRef = useRef<HTMLButtonElement>(null)
  const primaryRef = useRef<HTMLElement>(null)

  if (!request) return null
  const open = current !== null && current.id === request.id
  const close = (value: boolean | string | null) => dialogs.settle(request.id, value)

  if (request.kind === 'confirm') {
    const danger = request.tone === 'danger'
    return (
      <DialogShell
        open={open}
        onOpenChange={(next) => !next && close(false)}
        role="alertdialog"
        tone={request.tone ?? 'accent'}
        icon={request.icon ?? (danger ? 'alert' : undefined)}
        title={request.title}
        description={request.description}
        // A destructive question starts on the safe answer.
        initialFocus={danger ? cancelRef : primaryRef}
        actions={
          <>
            <button
              ref={primaryRef as RefObject<HTMLButtonElement>}
              type="button"
              onClick={() => close(true)}
              className={danger ? dialogButton.danger : dialogButton.primary}
            >
              {request.confirmLabel ?? t('common.confirm')}
            </button>
            <button ref={cancelRef} type="button" onClick={() => close(false)} className={dialogButton.secondary}>
              {request.cancelLabel ?? t('common.cancel')}
            </button>
          </>
        }
      />
    )
  }

  const actions = request.actions?.length ? request.actions : [{ id: 'ok', label: t('dialog.continue'), primary: true }]
  const choose = (id: string, href?: string) => {
    close(id)
    if (href) router.push(href)
  }
  return (
    <DialogShell
      open={open}
      onOpenChange={(next) => !next && close(null)}
      tone="success"
      icon={request.icon ?? 'check'}
      art={request.art}
      title={request.title}
      description={request.description}
      closeLabel={t('common.close')}
      featured
      initialFocus={primaryRef}
      actions={actions.map((action) =>
        action.href ? (
          <a
            key={action.id}
            ref={action.primary ? (primaryRef as RefObject<HTMLAnchorElement>) : undefined}
            href={action.href}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
              event.preventDefault()
              choose(action.id, action.href)
            }}
            className={action.primary ? dialogButton.primary : dialogButton.secondary}
          >
            {action.label}
          </a>
        ) : (
          <button
            key={action.id}
            ref={action.primary ? (primaryRef as RefObject<HTMLButtonElement>) : undefined}
            type="button"
            onClick={() => choose(action.id)}
            className={action.primary ? dialogButton.primary : dialogButton.secondary}
          >
            {action.label}
          </button>
        ),
      )}
    >
      {request.copyValue ? <CopyField value={request.copyValue} /> : null}
    </DialogShell>
  )
}

/** Read-only value + copy button; feedback stays inside the dialog (outside is inert while it is open). */
function CopyField({ value }: { value: string }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(id)
  }, [copied])
  const copy = async () => {
    if (await copyText(value)) setCopied(true)
  }
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-surface-sunken p-1.5 pl-4 ring-1 ring-line">
      <input
        readOnly
        value={value}
        aria-label={t('dialog.linkLabel')}
        onFocus={(e) => e.currentTarget.select()}
        className="min-w-0 flex-1 truncate bg-transparent text-sm text-ink outline-none"
      />
      <button
        type="button"
        onClick={() => void copy()}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-surface-raised px-4 text-sm font-semibold text-ink ring-1 ring-line transition hover:ring-accent/40"
      >
        {copied ? <Check className="size-4 text-accent" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        {copied ? t('dialog.copied') : t('dialog.copy')}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? t('dialog.copied') : ''}
      </span>
    </div>
  )
}

/** Clipboard with the old execCommand fallback (http origins, older Safari). */
export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = value
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    } catch {
      return false
    }
  }
}

const TOAST_ICON = { success: Check, info: Info, error: AlertTriangle } as const

function Toaster({ toasts }: { toasts: readonly Toast[] }) {
  const { t } = useI18n()
  return (
    <section
      aria-label={t('dialog.notifications')}
      className="pointer-events-none fixed inset-x-0 bottom-[max(6rem,calc(env(safe-area-inset-bottom)+5.5rem))] z-[110] flex flex-col items-center gap-2 px-4 lg:bottom-8"
    >
      {toasts.map((item) => {
        const Icon = TOAST_ICON[item.tone]
        return (
          <div
            key={item.id}
            role={item.tone === 'error' ? 'alert' : 'status'}
            className="dlg-toast glass-strong pointer-events-auto flex max-w-[min(30rem,100%)] items-center gap-3 rounded-full py-1.5 pr-1.5 pl-2 text-[0.92rem] font-medium text-ink"
          >
            <span
              aria-hidden
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-full',
                item.tone === 'error'
                  ? 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] dark:bg-rose-400/15 dark:text-rose-300'
                  : 'bg-accent text-accent-ink',
              )}
            >
              <Icon className="size-4" strokeWidth={2.4} />
            </span>
            <span className="min-w-0 flex-1 py-1.5 leading-snug">{item.text}</span>
            <button
              type="button"
              onClick={() => dialogs.dismissToast(item.id)}
              aria-label={t('common.close')}
              className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted transition hover:bg-ink/[0.07] hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )
      })}
    </section>
  )
}
