'use client'

import { unstable_isUnrecognizedActionError } from 'next/navigation'

const KEY = '4m_reloaded_after_deploy'

/**
 * A page that was opened before a deployment calls server actions by ids the new build no
 * longer has ("Failed to find Server Action"). Nothing the visitor can do helps except a
 * reload, so do it for them: once a minute at most, so a real fault cannot loop.
 * Returns true when the page is being reloaded.
 */
export function reloadIfStaleDeployment(error: unknown): boolean {
  if (!unstable_isUnrecognizedActionError(error)) return false
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0)
    if (Date.now() - last < 60_000) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    /* no storage (private mode): reload anyway */
  }
  window.location.reload()
  return true
}

/** Runs a server action; a stale page reloads itself, every other error is passed on. */
export async function callAction<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (error) {
    // Keep the caller waiting while the page reloads instead of showing an error first.
    if (reloadIfStaleDeployment(error)) return new Promise<T>(() => {})
    throw error
  }
}
