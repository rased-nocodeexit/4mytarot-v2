'use client'

/**
 * The v1 toasts (premium layout locked, reading saved, PDF failed …) as one polite live
 * region at the bottom of the viewport. Fixed position: no layout shift.
 */
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'

export interface NoticeData {
  title: string
  description?: string
  tone?: 'default' | 'error'
  action?: { label: string; href: string }
}

export function useNotice() {
  const [notice, setNotice] = useState<NoticeData | null>(null)
  const show = useCallback((n: NoticeData) => setNotice(n), [])
  const hide = useCallback(() => setNotice(null), [])
  return { notice, show, hide }
}

export function Notice({ notice, onClose }: { notice: NoticeData | null; onClose: () => void }) {
  const { t } = useI18n()
  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(onClose, notice.action ? 9000 : 5000)
    return () => window.clearTimeout(id)
  }, [notice, onClose])

  const error = notice?.tone === 'error'
  const Icon = error ? AlertCircle : CheckCircle2
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 sm:bottom-6">
      {notice ? (
        <div className="rd-stepIn pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-3xl bg-surface-raised/95 p-4 pr-3 shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl">
          <span
            aria-hidden
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-2xl',
              error ? 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] dark:bg-[hsl(4_90%_60%/0.15)] dark:text-[hsl(4_90%_75%)]' : 'bg-accent-soft text-accent',
            )}
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="font-bold leading-snug text-ink">{notice.title}</p>
            {notice.description ? <p className="mt-1 text-sm leading-relaxed text-ink-muted">{notice.description}</p> : null}
            {notice.action ? (
              <Link href={notice.action.href} className={buttonClass('primary', 'sm', 'mt-3 h-10')}>
                {notice.action.label}
              </Link>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted transition hover:bg-ink/[0.06] hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
    </div>
  )
}
