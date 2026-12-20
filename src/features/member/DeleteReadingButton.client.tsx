'use client'

import { Loader2, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { DialogClose, DialogShell, dialogButton, toast } from '@/ui/dialog'
import { Button } from '@/ui/primitives'
import { cn } from '@/ui/cn'
import { api } from './client'
import { errorText } from './ui'

/**
 * v1 MeineLegungenPage delete: the site's destructive confirm dialog (it stays open with a
 * spinner while the request runs, an error shows inside it), then a toast; the server list
 * re-renders afterwards.
 */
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
  const cancelRef = useRef<HTMLButtonElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await api<{ ok: true }>(`/api/readings/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setOpen(false)
      toast(labels.deleted)
      router.refresh()
    } catch (e) {
      setError(`${labels.error}${e instanceof Error && e.message ? `: ${e.message}` : ''}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        aria-label={labels.delete}
        aria-haspopup="dialog"
        onClick={() => {
          setError(null)
          setOpen(true)
        }}
        className="size-11 px-0 text-ink-muted hover:bg-[hsl(4_90%_95%)] hover:text-[hsl(4_70%_40%)] dark:hover:bg-rose-400/15 dark:hover:text-rose-300"
      >
        <Trash2 className="size-4" aria-hidden />
      </Button>
      <DialogShell
        open={open}
        onOpenChange={(next) => !busy && setOpen(next)}
        role="alertdialog"
        tone="danger"
        icon="trash"
        title={labels.title}
        description={labels.confirm}
        initialFocus={cancelRef}
        actions={
          <>
            <button type="button" onClick={() => void remove()} disabled={busy} className={dialogButton.danger}>
              {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
              {labels.delete}
            </button>
            <DialogClose ref={cancelRef} className={dialogButton.secondary} disabled={busy}>
              {labels.cancel}
            </DialogClose>
          </>
        }
      >
        {error ? (
          <p role="alert" className={cn('text-center text-sm font-medium', errorText)}>
            {error}
          </p>
        ) : null}
      </DialogShell>
    </>
  )
}
