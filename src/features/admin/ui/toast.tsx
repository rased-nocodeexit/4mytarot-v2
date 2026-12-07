'use client'

import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { cn } from '@/ui/cn'
import { TONE_SOFT } from './tones'

/**
 * Toasts: `toast.success('Gespeichert')` anywhere in admin client code. Announced via
 * an aria-live region; errors stay until dismissed, others close after 5 s.
 */
type Kind = 'success' | 'error' | 'info'
interface ToastItem {
  id: number
  kind: Kind
  title: string
  description?: string
}

let items: ToastItem[] = []
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function push(kind: Kind, title: string, description?: string) {
  items = [...items.slice(-4), { id: nextId++, kind, title, description }]
  emit()
}

export function dismissToast(id: number) {
  items = items.filter((t) => t.id !== id)
  emit()
}

export const toast = {
  success: (title: string, description?: string) => push('success', title, description),
  error: (title: string, description?: string) => push('error', title, description),
  info: (title: string, description?: string) => push('info', title, description),
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const EMPTY: ToastItem[] = []

const ICONS = { success: CheckCircle2, error: TriangleAlert, info: Info }

function ToastView({ item, dismissLabel }: { item: ToastItem; dismissLabel: string }) {
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (item.kind === 'error' || paused) return
    const timer = setTimeout(() => dismissToast(item.id), 5000)
    return () => clearTimeout(timer)
  }, [item, paused])
  const Icon = ICONS[item.kind]
  return (
    <li
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        'pointer-events-auto flex w-full animate-[admin-rise_220ms_cubic-bezier(0.2,0.8,0.2,1)] items-start gap-3 rounded-xl bg-surface-raised p-2.5 pr-1.5 text-[0.8125rem] shadow-[var(--shadow-float)] ring-1 ring-line',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'grid size-7 shrink-0 place-items-center rounded-lg ring-1 ring-inset',
          TONE_SOFT[item.kind === 'error' ? 'danger' : item.kind === 'success' ? 'success' : 'info'],
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <p className="leading-5 font-medium text-ink">{item.title}</p>
        {item.description ? <p className="mt-0.5 break-words text-[0.8125rem] text-ink-muted">{item.description}</p> : null}
      </div>
      <button
        type="button"
        onClick={() => dismissToast(item.id)}
        aria-label={dismissLabel}
        className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-ink/[0.06] hover:text-ink sm:size-7"
      >
        <X className="size-4" aria-hidden />
      </button>
    </li>
  )
}

export function Toaster({ dismissLabel = 'Schließen', regionLabel = 'Benachrichtigungen' }: { dismissLabel?: string; regionLabel?: string }) {
  const list = useSyncExternalStore(subscribe, () => items, () => EMPTY)
  return (
    <section aria-label={regionLabel} className="pointer-events-none fixed right-3 bottom-3 z-[100] w-[min(24rem,calc(100vw-1.5rem))] sm:right-5 sm:bottom-5">
      <ol aria-live="polite" aria-relevant="additions" className="flex flex-col gap-2">
        {list.map((item) => (
          <ToastView key={item.id} item={item} dismissLabel={dismissLabel} />
        ))}
      </ol>
    </section>
  )
}
