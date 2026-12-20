/**
 * The site's dialog and toast queue, framework-free (src/ui/dialog/DialogHost.client.tsx
 * renders it). Any client component can ask without a context:
 *
 *   if (await confirmDialog({ tone: 'danger', title, description, confirmLabel })) …
 *   const choice = await successDialog({ title, actions: [{ id: 'journal', label, href }, …] })
 *   toast('Link kopiert')
 *
 * One dialog is shown at a time; later requests wait in line. A dialog that is closed by
 * Esc, the backdrop or the close button resolves like "cancel" (false / null).
 */

export type DialogTone = 'accent' | 'danger' | 'success'

/** Named icons (mapped to lucide in the host, so this module stays React-free). */
export type DialogIcon =
  | 'trash'
  | 'logout'
  | 'link'
  | 'unlink'
  | 'leave'
  | 'redraw'
  | 'check'
  | 'journal'
  | 'file'
  | 'shield'
  | 'mail'
  | 'user'
  | 'sparkles'
  | 'alert'

export interface ConfirmOptions {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  /** `danger`: a destructive action (red confirm, warning icon). */
  tone?: DialogTone
  icon?: DialogIcon
}

export interface SuccessAction {
  /** Returned by successDialog() when this action is chosen. */
  id: string
  label: string
  /** A link: the host navigates (client-side) after closing. */
  href?: string
  /** The one main next step (foil button). */
  primary?: boolean
}

export interface SuccessOptions {
  title: string
  description?: string
  icon?: DialogIcon
  /** A tarot card (0–77) shown, lit, instead of the icon. */
  art?: { cardId: number; alt: string; reversed?: boolean }
  /** A value the reader may want to keep (share link): shown in a field with a copy button. */
  copyValue?: string
  actions?: SuccessAction[]
}

export type ToastTone = 'success' | 'info' | 'error'

export interface Toast {
  id: number
  text: string
  tone: ToastTone
  /** ms until it hides by itself. */
  duration: number
}

interface ConfirmRequest extends ConfirmOptions {
  kind: 'confirm'
  id: number
  resolve: (value: boolean) => void
}
interface SuccessRequest extends SuccessOptions {
  kind: 'success'
  id: number
  resolve: (value: string | null) => void
}
export type DialogRequest = ConfirmRequest | SuccessRequest

export interface DialogState {
  /** The dialog on screen (the head of the queue). */
  current: DialogRequest | null
  /** Waiting dialogs. */
  queued: number
  toasts: readonly Toast[]
}

/** Toasts on screen at once; the oldest goes first. */
export const MAX_TOASTS = 3
export const TOAST_MS = { success: 2800, info: 2800, error: 5000 } as const

export function createDialogStore() {
  let seq = 0
  let queue: DialogRequest[] = []
  let toasts: Toast[] = []
  let state: DialogState = { current: null, queued: 0, toasts }
  const listeners = new Set<() => void>()
  const timers = new Map<number, ReturnType<typeof setTimeout>>()

  const emit = () => {
    state = { current: queue[0] ?? null, queued: Math.max(0, queue.length - 1), toasts }
    for (const l of listeners) l()
  }

  function confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      queue = [...queue, { ...options, kind: 'confirm', id: ++seq, resolve }]
      emit()
    })
  }

  function success(options: SuccessOptions): Promise<string | null> {
    return new Promise<string | null>((resolve) => {
      queue = [...queue, { ...options, kind: 'success', id: ++seq, resolve }]
      emit()
    })
  }

  /** Closes dialog `id` with its answer (true / an action id, or false / null for cancel). */
  function settle(id: number, value: boolean | string | null) {
    const request = queue.find((r) => r.id === id)
    if (!request) return
    queue = queue.filter((r) => r.id !== id)
    if (request.kind === 'confirm') request.resolve(value === true)
    else request.resolve(typeof value === 'string' ? value : null)
    emit()
  }

  function dismissToast(id: number) {
    const timer = timers.get(id)
    if (timer) clearTimeout(timer)
    timers.delete(id)
    if (!toasts.some((t) => t.id === id)) return
    toasts = toasts.filter((t) => t.id !== id)
    emit()
  }

  function toast(text: string, options: { tone?: ToastTone; duration?: number } = {}): number {
    const tone = options.tone ?? 'success'
    // The same message again restarts it instead of stacking a copy ("Link kopiert" twice).
    const same = toasts.find((t) => t.text === text && t.tone === tone)
    if (same) dismissToast(same.id)
    const item: Toast = { id: ++seq, text, tone, duration: options.duration ?? TOAST_MS[tone] }
    toasts = [...toasts, item]
    while (toasts.length > MAX_TOASTS) dismissToast(toasts[0].id)
    timers.set(
      item.id,
      setTimeout(() => dismissToast(item.id), item.duration),
    )
    emit()
    return item.id
  }

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    confirm,
    success,
    settle,
    toast,
    dismissToast,
  }
}

export type DialogStore = ReturnType<typeof createDialogStore>

/** The page's one store (mounted by <DialogHost /> in the [lang] layout). */
export const dialogs: DialogStore = createDialogStore()

export const confirmDialog = (options: ConfirmOptions) => dialogs.confirm(options)
export const successDialog = (options: SuccessOptions) => dialogs.success(options)
export const toast = (text: string, options?: { tone?: ToastTone; duration?: number }) => dialogs.toast(text, options)

/**
 * The delete / withdraw pattern: ask first (destructive), run only on "yes", then a toast
 * with the outcome. Returns whether the action ran and succeeded.
 */
export async function confirmThen(
  store: Pick<DialogStore, 'confirm' | 'toast'>,
  options: ConfirmOptions & { done?: string; failed?: string },
  action: () => Promise<unknown>,
): Promise<boolean> {
  const { done, failed, ...ask } = options
  if (!(await store.confirm(ask))) return false
  try {
    await action()
    if (done) store.toast(done, { tone: 'success' })
    return true
  } catch (error) {
    if (failed) store.toast(error instanceof Error && error.message ? `${failed}: ${error.message}` : failed, { tone: 'error' })
    return false
  }
}
