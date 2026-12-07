'use client'

import * as AlertDialog from '@radix-ui/react-dialog'
import { Loader2, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/ui/primitives'
import { api } from './client'
import { dangerButton, dialogOverlay, dialogPanel, errorText } from './ui'
import { cn } from '@/ui/cn'

/** v1 MeineLegungenPage delete with confirmation; the server list re-renders afterwards. */
export function DeleteReadingButton({
  id,
  labels,
}: {
  id: string
  labels: {
    title: string
    confirm: string
    cancel: string
    delete: string
    deleted: string
    error: string
  }
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null)

  const remove = async () => {
    setBusy(true)
    setMsg(null)
    try {
      await api<{ ok: true }>(`/api/readings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      setOpen(false)
      setMsg({ text: labels.deleted })
      router.refresh()
    } catch (e) {
      setMsg({
        text: `${labels.error}: ${e instanceof Error ? e.message : ''}`,
        error: true,
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <AlertDialog.Root open={open} onOpenChange={setOpen}>
        <AlertDialog.Trigger asChild>
          <Button
            variant="ghost"
            size="sm"
            aria-label={labels.delete}
            className="size-11 px-0 text-ink-muted hover:bg-[hsl(4_90%_95%)] hover:text-[hsl(4_70%_40%)] dark:hover:bg-rose-400/15 dark:hover:text-rose-300"
          >
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className={dialogOverlay} />
          <AlertDialog.Content role="alertdialog" className={dialogPanel}>
            <span
              className="grid size-14 place-items-center rounded-2xl bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] dark:bg-rose-400/15 dark:text-rose-300"
              aria-hidden
            >
              <Trash2 className="size-6" />
            </span>
            <AlertDialog.Title className="mt-5 font-serif text-2xl text-ink">{labels.title}</AlertDialog.Title>
            <AlertDialog.Description className="mt-2 text-sm leading-relaxed text-ink-muted">{labels.confirm}</AlertDialog.Description>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialog.Close asChild>
                <Button variant="ghost">{labels.cancel}</Button>
              </AlertDialog.Close>
              <Button onClick={() => void remove()} disabled={busy} className={dangerButton}>
                {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                {labels.delete}
              </Button>
            </div>
            {msg?.error ? (
              <p role="alert" className={cn('mt-3 text-sm font-medium', errorText)}>
                {msg.text}
              </p>
            ) : null}
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <span role="status" aria-live="polite" className="sr-only">
        {msg && !msg.error ? msg.text : ''}
      </span>
    </>
  )
}
