/**
 * The dialog and toast state of the app (pure, no React): one dialog at a time (later ones
 * wait in a queue), a short stack of toasts. `DialogProvider` (../Dialog.tsx) renders it;
 * the tests drive it directly.
 */
import type { IconName } from '../Icon';

export interface ConfirmOptions {
  title: string;
  message?: string;
  icon?: IconName;
  /** Label of the confirming button (default "Continue"). */
  confirmLabel?: string;
  /** Label of the dismissing button (default "Cancel"). */
  cancelLabel?: string;
  /** Irreversible or losing something: red icon and button, a warning haptic. */
  destructive?: boolean;
}

export interface SuccessAction {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  /** primary: the gold pill (one per dialog); secondary: hairline; ghost: text only. */
  kind?: 'primary' | 'secondary' | 'ghost';
}

export interface SuccessOptions {
  title: string;
  message?: string;
  /** An icon in the medallion (default a check mark) … */
  icon?: IconName;
  /** … or a card's artwork instead (its content key). */
  cardKey?: string | null;
  /** A choice rather than a completion: gold medallion, no success haptic. */
  neutral?: boolean;
  /** Next steps; without any, a single "Done" closes the dialog. */
  actions?: SuccessAction[];
}

export type DialogRequest =
  | { id: number; kind: 'confirm'; options: ConfirmOptions; resolve: (ok: boolean) => void }
  | { id: number; kind: 'success'; options: SuccessOptions; resolve: (action: number | null) => void };

export type ToastTone = 'info' | 'success' | 'error';

export interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

export interface DialogState {
  /** The dialog on screen (null: none). */
  dialog: DialogRequest | null;
  /** Dialogs asked for while another was open, in order. */
  queue: DialogRequest[];
  /** Toasts on screen, oldest first. */
  toasts: Toast[];
}

/** At most this many toasts at once; a new one pushes the oldest out. */
export const MAX_TOASTS = 3;
/** How long a toast stays (ms); errors a little longer. */
export const TOAST_MS = { info: 2600, success: 2600, error: 4200 } as const;

type Timers = { set: (fn: () => void, ms: number) => unknown; clear: (handle: unknown) => void };
const realTimers: Timers = { set: (fn, ms) => setTimeout(fn, ms), clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>) };

export function createDialogStore(timers: Timers = realTimers) {
  let state: DialogState = { dialog: null, queue: [], toasts: [] };
  let nextId = 1;
  const listeners = new Set<() => void>();
  const toastTimers = new Map<number, unknown>();

  const set = (next: DialogState) => {
    state = next;
    for (const l of listeners) l();
  };

  const open = (request: DialogRequest) => {
    if (state.dialog) set({ ...state, queue: [...state.queue, request] });
    else set({ ...state, dialog: request });
  };

  /** Closes the current dialog with an answer and shows the next one waiting. */
  const settle = (id: number, value: boolean | number | null) => {
    const current = state.dialog;
    if (!current || current.id !== id) return;
    const [next = null, ...rest] = state.queue;
    set({ ...state, dialog: next, queue: rest });
    if (current.kind === 'confirm') current.resolve(value === true);
    else current.resolve(typeof value === 'number' ? value : null);
  };

  const dropToast = (id: number) => {
    const handle = toastTimers.get(id);
    if (handle !== undefined) timers.clear(handle);
    toastTimers.delete(id);
    if (state.toasts.some((t) => t.id === id)) set({ ...state, toasts: state.toasts.filter((t) => t.id !== id) });
  };

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Asks; resolves true when confirmed, false when cancelled or dismissed (back, Esc, backdrop). */
    confirm(options: ConfirmOptions): Promise<boolean> {
      return new Promise((resolve) => open({ id: nextId++, kind: 'confirm', options, resolve }));
    },
    /** Shows a completion; resolves with the index of the chosen action, null when dismissed. */
    success(options: SuccessOptions): Promise<number | null> {
      return new Promise((resolve) => open({ id: nextId++, kind: 'success', options, resolve }));
    },
    /** Answers the dialog `id` (confirm: true/false; success: an action index or null). */
    answer: settle,
    /** Dismisses the current dialog (cancel / no action). */
    dismiss() {
      if (state.dialog) settle(state.dialog.id, state.dialog.kind === 'confirm' ? false : null);
    },
    /** A short note that goes away by itself; the same text again restarts it instead of stacking. */
    toast(text: string, options: { tone?: ToastTone; duration?: number } = {}): number {
      const tone = options.tone ?? 'success';
      const same = state.toasts.find((t) => t.text === text);
      if (same) dropToast(same.id);
      const toast: Toast = { id: nextId++, text, tone };
      const kept = state.toasts.slice(-(MAX_TOASTS - 1));
      for (const old of state.toasts) if (!kept.includes(old)) dropToast(old.id);
      set({ ...state, toasts: [...state.toasts.filter((t) => kept.includes(t)), toast] });
      toastTimers.set(toast.id, timers.set(() => dropToast(toast.id), options.duration ?? TOAST_MS[tone]));
      return toast.id;
    },
    dropToast,
  };
}

export type DialogStore = ReturnType<typeof createDialogStore>;
