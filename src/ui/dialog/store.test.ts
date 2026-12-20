import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_TOASTS, TOAST_MS, confirmThen, createDialogStore } from './store'

describe('dialog store', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('confirm resolves true on the main action and false on cancel', async () => {
    const store = createDialogStore()
    const yes = store.confirm({ title: 'Delete?', tone: 'danger' })
    const req = store.getState().current
    expect(req).toMatchObject({ kind: 'confirm', title: 'Delete?', tone: 'danger' })
    store.settle(req!.id, true)
    await expect(yes).resolves.toBe(true)
    expect(store.getState().current).toBeNull()

    const no = store.confirm({ title: 'Delete?' })
    store.settle(store.getState().current!.id, false)
    await expect(no).resolves.toBe(false)
  })

  it('closing a confirm any other way (Esc, backdrop → null) counts as cancel', async () => {
    const store = createDialogStore()
    const answer = store.confirm({ title: 'Sign out?' })
    store.settle(store.getState().current!.id, null)
    await expect(answer).resolves.toBe(false)
  })

  it('shows one dialog at a time and queues the rest in order', async () => {
    const store = createDialogStore()
    const first = store.confirm({ title: 'A' })
    const second = store.success({ title: 'B', actions: [{ id: 'journal', label: 'Zum Tagebuch', href: '/de/meine-legungen/' }] })
    expect(store.getState().current?.title).toBe('A')
    expect(store.getState().queued).toBe(1)
    store.settle(store.getState().current!.id, true)
    await expect(first).resolves.toBe(true)
    expect(store.getState().current).toMatchObject({ kind: 'success', title: 'B' })
    store.settle(store.getState().current!.id, 'journal')
    await expect(second).resolves.toBe('journal')
    expect(store.getState()).toMatchObject({ current: null, queued: 0 })
  })

  it('success resolves null when dismissed', async () => {
    const store = createDialogStore()
    const done = store.success({ title: 'Saved' })
    store.settle(store.getState().current!.id, false)
    await expect(done).resolves.toBeNull()
  })

  it('settling an unknown or settled id changes nothing', () => {
    const store = createDialogStore()
    void store.confirm({ title: 'A' })
    const before = store.getState()
    store.settle(999, true)
    expect(store.getState()).toBe(before)
  })

  it('notifies subscribers and stops after unsubscribe', () => {
    const store = createDialogStore()
    const listener = vi.fn()
    const off = store.subscribe(listener)
    store.toast('Link kopiert')
    expect(listener).toHaveBeenCalledTimes(1)
    off()
    store.toast('Gespeichert')
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('toasts hide by themselves; errors stay longer', () => {
    const store = createDialogStore()
    store.toast('Link kopiert')
    store.toast('Fehlgeschlagen', { tone: 'error' })
    expect(store.getState().toasts.map((t) => t.text)).toEqual(['Link kopiert', 'Fehlgeschlagen'])
    vi.advanceTimersByTime(TOAST_MS.success)
    expect(store.getState().toasts.map((t) => t.text)).toEqual(['Fehlgeschlagen'])
    vi.advanceTimersByTime(TOAST_MS.error - TOAST_MS.success)
    expect(store.getState().toasts).toEqual([])
  })

  it('the same toast again restarts instead of stacking, and at most three are shown', () => {
    const store = createDialogStore()
    store.toast('Link kopiert')
    store.toast('Link kopiert')
    expect(store.getState().toasts).toHaveLength(1)
    for (const text of ['a', 'b', 'c', 'd']) store.toast(text)
    expect(store.getState().toasts.map((t) => t.text)).toEqual(['b', 'c', 'd'])
    expect(store.getState().toasts).toHaveLength(MAX_TOASTS)
  })

  it('a toast can be dismissed by hand', () => {
    const store = createDialogStore()
    const id = store.toast('Gespeichert')
    store.dismissToast(id)
    expect(store.getState().toasts).toEqual([])
  })
})

describe('delete-confirm flow (confirmThen)', () => {
  it('does not delete when the visitor cancels', async () => {
    const store = createDialogStore()
    const remove = vi.fn(async () => undefined)
    const run = confirmThen(store, { title: 'Legung löschen?', tone: 'danger', icon: 'trash', done: 'Gelöscht' }, remove)
    const ask = store.getState().current!
    expect(ask).toMatchObject({ kind: 'confirm', tone: 'danger', icon: 'trash' })
    store.settle(ask.id, false)
    await expect(run).resolves.toBe(false)
    expect(remove).not.toHaveBeenCalled()
    expect(store.getState().toasts).toEqual([])
  })

  it('deletes after "yes" and confirms with a toast', async () => {
    const store = createDialogStore()
    const remove = vi.fn(async () => undefined)
    const run = confirmThen(store, { title: 'Legung löschen?', tone: 'danger', done: 'Legung gelöscht' }, remove)
    store.settle(store.getState().current!.id, true)
    await expect(run).resolves.toBe(true)
    expect(remove).toHaveBeenCalledTimes(1)
    expect(store.getState().toasts[0]).toMatchObject({ text: 'Legung gelöscht', tone: 'success' })
  })

  it('reports a failed delete as an error toast', async () => {
    const store = createDialogStore()
    const run = confirmThen(store, { title: 'Löschen?', tone: 'danger', failed: 'Löschen fehlgeschlagen' }, async () => {
      throw new Error('HTTP 500')
    })
    store.settle(store.getState().current!.id, true)
    await expect(run).resolves.toBe(false)
    expect(store.getState().toasts[0]).toMatchObject({ text: 'Löschen fehlgeschlagen: HTTP 500', tone: 'error' })
  })
})
