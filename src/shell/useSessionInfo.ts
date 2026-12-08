'use client'

import { useEffect, useState } from 'react'
import { onSessionChanged } from '@/features/session/client'

export interface SessionInfo {
  user?: { name?: string | null; email?: string | null; roles?: string[] }
}

/**
 * The signed-in user for the header and mobile menu. The header is static (cached for
 * everyone), so the state is read after hydration from /api/auth/session, and again after a
 * login or logout without a page load.
 */
/** One request shared by every component on the page; a session change starts a new one. */
let pending: Promise<SessionInfo | null> | null = null
let watching = false
function fetchSession() {
  if (!watching) {
    // Registered before any component's own listener, so the cache is dropped first.
    watching = true
    onSessionChanged(() => {
      pending = null
    })
  }
  if (!pending) {
    pending = fetch('/api/auth/session', { cache: 'no-store' })
      .then((r) => (r.ok ? (r.json() as Promise<SessionInfo>) : null))
      .catch(() => null)
  }
  return pending
}

export function useSessionInfo(): SessionInfo | null {
  const [session, setSession] = useState<SessionInfo | null>(null)
  useEffect(() => {
    let alive = true
    const load = () => fetchSession().then((data) => alive && setSession(data))
    load()
    const off = onSessionChanged(load)
    return () => {
      alive = false
      off()
    }
  }, [])
  return session
}

/** v1 header: the display name, else the part of the email before the @. */
export function displayName(user: NonNullable<SessionInfo['user']>): string {
  return user.name?.trim() || user.email?.split('@')[0] || ''
}
