'use client'

import { useSyncExternalStore } from 'react'

/** Fired when the dashboard tabs change the hash with replaceState (no native hashchange). */
const SECTION_EVENT = 'app:section'

function subscribe(fn: () => void) {
  window.addEventListener('hashchange', fn)
  window.addEventListener(SECTION_EVENT, fn)
  return () => {
    window.removeEventListener('hashchange', fn)
    window.removeEventListener(SECTION_EVENT, fn)
  }
}

/** The location hash without "#" ('' on the server). */
export const useHash = () =>
  useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => '',
  )

/** Sets the hash without scrolling or a history entry and tells every useHash reader. */
export function announceSection(id: string) {
  const url = new URL(window.location.href)
  url.hash = id
  window.history.replaceState(window.history.state, '', url)
  window.dispatchEvent(new Event(SECTION_EVENT))
}
