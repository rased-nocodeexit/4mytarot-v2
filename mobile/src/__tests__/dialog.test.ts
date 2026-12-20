import { confirmDeleteReading, confirmLeaveReading, leaveReadingDialog, redrawDialog } from '@/features/dialogFlows';
import { translate } from '@/i18n/translate';
import type { StringKey } from '@/i18n/types';
import { createDialogStore, MAX_TOASTS, TOAST_MS } from '@/ui/dialog/store';

/** Fake timers handed to the store (no global timers involved). */
function fakeTimers() {
  let now = 0;
  let next = 1;
  const pending = new Map<number, { at: number; fn: () => void }>();
  return {
    set: (fn: () => void, ms: number) => {
      const id = next++;
      pending.set(id, { at: now + ms, fn });
      return id;
    },
    clear: (id: unknown) => void pending.delete(id as number),
    advance(ms: number) {
      now += ms;
      for (const [id, p] of [...pending].sort((a, b) => a[1].at - b[1].at)) {
        if (p.at <= now) {
          pending.delete(id);
          p.fn();
        }
      }
    },
    get size() {
      return pending.size;
    },
  };
}

const t = (key: StringKey, params?: Record<string, string | number>) => translate('de', key, params);
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('dialog store', () => {
  it('confirm resolves true on yes and false on no or dismiss', async () => {
    const store = createDialogStore(fakeTimers());
    const yes = store.confirm({ title: 'A?' });
    const first = store.getState().dialog!;
    expect(first.kind).toBe('confirm');
    store.answer(first.id, true);
    await expect(yes).resolves.toBe(true);
    expect(store.getState().dialog).toBeNull();

    const no = store.confirm({ title: 'B?' });
    store.answer(store.getState().dialog!.id, false);
    await expect(no).resolves.toBe(false);

    const dismissed = store.confirm({ title: 'C?', destructive: true });
    store.dismiss();
    await expect(dismissed).resolves.toBe(false);
  });

  it('keeps the destructive variant and labels of the request', () => {
    const store = createDialogStore(fakeTimers());
    void store.confirm({ title: 'Delete?', destructive: true, confirmLabel: 'Delete', icon: 'trash-outline' });
    const d = store.getState().dialog!;
    expect(d.kind === 'confirm' && d.options).toEqual({ title: 'Delete?', destructive: true, confirmLabel: 'Delete', icon: 'trash-outline' });
  });

  it('queues a second dialog until the first is answered; a stale answer is ignored', async () => {
    const store = createDialogStore(fakeTimers());
    const a = store.confirm({ title: 'A' });
    const b = store.success({ title: 'B', actions: [{ label: 'Go' }, { label: 'Stay' }] });
    const first = store.getState().dialog!;
    expect(first.options.title).toBe('A');
    expect(store.getState().queue).toHaveLength(1);
    store.answer(first.id, true);
    const second = store.getState().dialog!;
    expect(second.options.title).toBe('B');
    store.answer(first.id, false); // already closed
    expect(store.getState().dialog?.id).toBe(second.id);
    store.answer(second.id, 1);
    await expect(a).resolves.toBe(true);
    await expect(b).resolves.toBe(1);
    expect(store.getState()).toMatchObject({ dialog: null, queue: [] });
  });

  it('a dismissed success dialog resolves null', async () => {
    const store = createDialogStore(fakeTimers());
    const done = store.success({ title: 'Saved', cardKey: 'the-fool' });
    store.dismiss();
    await expect(done).resolves.toBeNull();
  });

  it('notifies subscribers on every change', () => {
    const store = createDialogStore(fakeTimers());
    const seen: number[] = [];
    const off = store.subscribe(() => seen.push(1));
    void store.confirm({ title: 'A' });
    store.dismiss();
    off();
    void store.confirm({ title: 'B' });
    expect(seen).toHaveLength(2);
  });
});

describe('toasts', () => {
  it('go away by themselves (errors stay longer) and can be dismissed', () => {
    const timers = fakeTimers();
    const store = createDialogStore(timers);
    store.toast('Copied');
    store.toast('Failed', { tone: 'error' });
    expect(store.getState().toasts.map((x) => [x.text, x.tone])).toEqual([
      ['Copied', 'success'],
      ['Failed', 'error'],
    ]);
    timers.advance(TOAST_MS.success);
    expect(store.getState().toasts.map((x) => x.text)).toEqual(['Failed']);
    timers.advance(TOAST_MS.error - TOAST_MS.success);
    expect(store.getState().toasts).toEqual([]);

    const id = store.toast('Tap me');
    store.dropToast(id);
    expect(store.getState().toasts).toEqual([]);
    expect(timers.size).toBe(0);
  });

  it(`shows at most ${MAX_TOASTS}, and the same text restarts instead of stacking`, () => {
    const timers = fakeTimers();
    const store = createDialogStore(timers);
    for (const text of ['1', '2', '3', '4']) store.toast(text);
    expect(store.getState().toasts.map((x) => x.text)).toEqual(['2', '3', '4']);
    store.toast('3');
    expect(store.getState().toasts.map((x) => x.text)).toEqual(['2', '4', '3']);
    expect(timers.size).toBe(3);
  });
});

describe('delete a reading', () => {
  it('asks with the destructive variant and deletes only after yes', async () => {
    const store = createDialogStore(fakeTimers());
    const remove = jest.fn(async () => undefined);
    const flow = confirmDeleteReading({ t, confirm: store.confirm, remove });
    const d = store.getState().dialog!;
    expect(d.kind).toBe('confirm');
    expect(d.options).toMatchObject({ title: 'Diese Legung löschen?', confirmLabel: 'Löschen', destructive: true });
    expect(remove).not.toHaveBeenCalled();
    store.answer(d.id, true);
    await expect(flow).resolves.toBe('done');
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('cancelling keeps the reading', async () => {
    const store = createDialogStore(fakeTimers());
    const remove = jest.fn(async () => undefined);
    const flow = confirmDeleteReading({ t, confirm: store.confirm, remove });
    store.dismiss();
    await expect(flow).resolves.toBe('cancelled');
    expect(remove).not.toHaveBeenCalled();
  });

  it('reports a failed delete', async () => {
    const store = createDialogStore(fakeTimers());
    const flow = confirmDeleteReading({ t, confirm: store.confirm, remove: () => Promise.reject(new Error('offline')) });
    store.answer(store.getState().dialog!.id, true);
    await expect(flow).resolves.toBe('failed');
  });
});

describe('leave a reading', () => {
  it('an unsaved reading asks first; "Stay" keeps it', async () => {
    const store = createDialogStore(fakeTimers());
    const leave = jest.fn();
    const flow = confirmLeaveReading({ t, confirm: store.confirm, unsaved: true, leave });
    await flush();
    const d = store.getState().dialog!;
    expect(d.options).toMatchObject({ title: t('draw.leaveTitle'), cancelLabel: 'Bleiben', destructive: true });
    store.answer(d.id, false);
    await expect(flow).resolves.toBe(false);
    expect(leave).not.toHaveBeenCalled();
  });

  it('"Leave" leaves', async () => {
    const store = createDialogStore(fakeTimers());
    const leave = jest.fn();
    const flow = confirmLeaveReading({ t, confirm: store.confirm, unsaved: true, leave });
    store.answer(store.getState().dialog!.id, true);
    await expect(flow).resolves.toBe(true);
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it('a saved reading leaves at once, without a dialog', async () => {
    const store = createDialogStore(fakeTimers());
    const leave = jest.fn();
    await expect(confirmLeaveReading({ t, confirm: store.confirm, unsaved: false, leave })).resolves.toBe(true);
    expect(store.getState().dialog).toBeNull();
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it('redraw uses its own question', async () => {
    const store = createDialogStore(fakeTimers());
    void confirmLeaveReading({ t, confirm: store.confirm, unsaved: true, leave: jest.fn(), dialog: redrawDialog });
    expect(store.getState().dialog!.options.title).toBe('Neue Legung beginnen?');
    expect(redrawDialog(t).title).not.toBe(leaveReadingDialog(t).title);
  });
});
