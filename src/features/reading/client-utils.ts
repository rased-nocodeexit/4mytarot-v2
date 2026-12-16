'use client'

/**
 * Small browser helpers shared by the tarot islands: hydration flag, a localStorage
 * store that React can subscribe to, lazily fetched message groups and the v1 GTM
 * events (names and parameters identical to v1 src/utils/gtmTracking.ts).
 */
import { useCallback, useState, useSyncExternalStore } from 'react'
import type { Locale } from '@/routes/locales'
import { track } from '@/shell/Analytics'
import { callAction } from '@/ui/staleDeployment'
import { drawQuickCards, fetchCardTexts, fetchToolMessages } from './actions'
import type { MessageGroup } from './messages'
import type { CardText, QuickCard } from './server'

type Messages = Record<string, string | readonly string[]>

const noopSubscribe = () => () => {}

/** false during SSR and hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}

// ---- localStorage ------------------------------------------------------------

const storageListeners = new Set<() => void>()

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Writes (or removes with null) and notifies every subscribed component. */
export function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* private mode: the value lives until the tab closes via the listeners below */
  }
  storageListeners.forEach((listener) => listener())
}

function subscribeStorage(listener: () => void) {
  storageListeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    storageListeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** The stored string for `key` (null on the server and before hydration). */
export function useStoredValue(key: string): string | null {
  return useSyncExternalStore(
    subscribeStorage,
    () => readStorage(key),
    () => null,
  )
}

// ---- lazily loaded texts -------------------------------------------------------

const messageCache = new Map<string, Promise<Messages>>()

export function loadMessageGroup(locale: Locale, group: MessageGroup): Promise<Messages> {
  const key = `${locale}:${group}`
  let pending = messageCache.get(key)
  if (!pending) {
    pending = callAction(() => fetchToolMessages(locale, group)).then((m) => m as Messages)
    pending.catch(() => messageCache.delete(key))
    messageCache.set(key, pending)
  }
  return pending
}

/** Messages of a group once fetched; `load()` starts (or retries) the request. */
export function useLazyMessages(locale: Locale, group: MessageGroup) {
  const [messages, setMessages] = useState<Messages | null>(null)
  const [failed, setFailed] = useState(false)
  const load = useCallback(() => {
    setFailed(false)
    return loadMessageGroup(locale, group)
      .then((m) => {
        setMessages(m)
        return m
      })
      .catch(() => {
        setFailed(true)
        return null
      })
  }, [locale, group])
  return { messages, failed, load }
}

export function loadCardTexts(locale: Locale, ids: number[]): Promise<CardText[]> {
  return callAction(() => fetchCardTexts(locale, ids))
}

/** Three cards for the instant draw, drawn and worded on the server. */
export function loadQuickDraw(locale: Locale): Promise<QuickCard[]> {
  return callAction(() => drawQuickCards(locale))
}

// ---- GTM events (v1 names) -----------------------------------------------------

export const gtm = {
  readingStarted: (topic: string, subtopic?: string) => track('reading_started', { reading_topic: topic, reading_subtopic: subtopic }),
  cardDrawn: (cardName: string, position: number, isReversed: boolean) =>
    track('card_drawn', { card_name: cardName, card_position: position, card_reversed: isReversed }),
  readingCompleted: (topic: string, cardCount: number, isPremium: boolean) =>
    track('reading_completed', { reading_topic: topic, card_count: cardCount, is_premium: isPremium }),
  readingSaved: (readingId: string, topic: string) => track('reading_saved', { reading_id: readingId, reading_topic: topic }),
  pdfDownloaded: () => track('pdf_downloaded', { content_type: 'reading' }),
}
