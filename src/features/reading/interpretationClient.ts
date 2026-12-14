'use client'

/**
 * Browser side of the personal interpretation: one request per drawn reading, shared by
 * the reading tool (which starts it as soon as the last card is turned) and the result view
 * (which shows it). Re-renders and remounts reuse the same promise; the server caches the
 * answer as well. It never rejects: any failure resolves to a fallback, so the result shows
 * its static texts.
 */
import type { Locale } from '@/routes/locales'
import type { InterpretationResponse } from './interpretationRules'
import type { LayoutType, TopicId } from './logic'
import { detectSensitivity } from './sensitivity'

export interface InterpretationRequest {
  locale: Locale
  topic: TopicId
  subtopic: string | null
  question: string | null
  layout: LayoutType
  cards: { id: number; reversed: boolean; position: string }[]
}

/** The request for a reading (same shape from every caller, so they share one request). */
export function interpretationRequest(reading: {
  locale: Locale
  topic: TopicId
  subtopic: string | null
  question: string
  layout: LayoutType
  cards: readonly { id: number; reversed: boolean; position: string }[]
}): InterpretationRequest {
  return {
    locale: reading.locale,
    topic: reading.topic,
    subtopic: reading.subtopic,
    question: reading.question.trim() || null,
    layout: reading.layout,
    cards: reading.cards.map((c) => ({ id: c.id, reversed: c.reversed, position: c.position })),
  }
}

/** Longer than the server's own AI timeout, so the server decides; then the static texts. */
const CLIENT_TIMEOUT_MS = 60_000
const requests = new Map<string, Promise<InterpretationResponse>>()

export const interpretationKey = (request: InterpretationRequest) => JSON.stringify(request)

export function requestInterpretationByKey(key: string): Promise<InterpretationResponse> {
  let pending = requests.get(key)
  if (pending) return pending
  const request = JSON.parse(key) as InterpretationRequest
  const sensitivity = detectSensitivity(request.question)
  if (sensitivity === 'selfHarm') {
    // No AI text at all for these questions; the server would answer the same.
    pending = Promise.resolve({ status: 'safety', notice: 'selfHarm' })
  } else {
    const fallback: InterpretationResponse = { status: 'fallback', reason: 'error', notice: sensitivity }
    pending = fetch('/api/readings/interpretation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: key,
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    })
      .then(async (res) => (res.ok ? ((await res.json()) as InterpretationResponse) : fallback))
      .then((data) => (data && typeof data === 'object' && 'status' in data ? data : fallback))
      .catch(() => fallback)
  }
  requests.set(key, pending)
  return pending
}

export const requestInterpretation = (request: InterpretationRequest) => requestInterpretationByKey(interpretationKey(request))
