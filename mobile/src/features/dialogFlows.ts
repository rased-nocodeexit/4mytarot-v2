/**
 * The app's confirm-first flows, written against the dialog API only (no React), so the
 * screens and the tests run the same steps: ask, then act only on "yes".
 */
import type { StringKey } from '@/i18n/types';
import type { ConfirmOptions } from '@/ui/dialog/store';

type T = (key: StringKey, params?: Record<string, string | number>) => string;
type Confirm = (options: ConfirmOptions) => Promise<boolean>;

export type FlowResult = 'cancelled' | 'done' | 'failed';

/** The question before a saved reading is deleted (destructive). */
export const deleteReadingDialog = (t: T): ConfirmOptions => ({
  icon: 'trash-outline',
  title: t('dialog.deleteReading.title'),
  message: t('dialog.deleteReading.text'),
  confirmLabel: t('common.delete'),
  destructive: true,
});

/** Delete a reading: asks first; `remove` runs only when confirmed. */
export async function confirmDeleteReading({ t, confirm, remove }: { t: T; confirm: Confirm; remove: () => Promise<unknown> }): Promise<FlowResult> {
  if (!(await confirm(deleteReadingDialog(t)))) return 'cancelled';
  try {
    await remove();
    return 'done';
  } catch {
    return 'failed';
  }
}

/** The question before an unsaved reading is left (its cards would be lost). */
export const leaveReadingDialog = (t: T): ConfirmOptions => ({
  icon: 'exit-outline',
  title: t('draw.leaveTitle'),
  message: t('draw.leaveText'),
  confirmLabel: t('draw.leave'),
  cancelLabel: t('dialog.leave.stay'),
  destructive: true,
});

/** The question before a new reading replaces an unsaved result. */
export const redrawDialog = (t: T): ConfirmOptions => ({
  icon: 'refresh',
  title: t('dialog.redraw.title'),
  message: t('dialog.redraw.text'),
  confirmLabel: t('dialog.redraw.confirm'),
  cancelLabel: t('dialog.leave.stay'),
  destructive: true,
});

/**
 * Leaving a reading: a saved one (or one not started) goes at once; an unsaved one only after
 * "Leave". Returns whether `leave` ran.
 */
export async function confirmLeaveReading({
  t,
  confirm,
  unsaved,
  leave,
  dialog = leaveReadingDialog,
}: {
  t: T;
  confirm: Confirm;
  /** Cards are on the table and not saved. */
  unsaved: boolean;
  leave: () => void;
  dialog?: (t: T) => ConfirmOptions;
}): Promise<boolean> {
  if (unsaved && !(await confirm(dialog(t)))) return false;
  leave();
  return true;
}
