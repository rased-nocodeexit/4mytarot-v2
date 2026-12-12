import { describe, expect, it } from 'vitest'
import { CONSENT_INIT_SCRIPT, CONSENT_KEY, MARKETING_POLICY_SINCE, consentOutdated } from './consent'

const now = Date.UTC(2027, 0, 10)
const before = MARKETING_POLICY_SINCE - 86_400_000
const after = MARKETING_POLICY_SINCE + 86_400_000

/** Runs the <head> script against a stored value; true when it marks the banner as needed. */
function initMarksBanner(stored: unknown): boolean {
  const dataset: Record<string, string> = {}
  const localStorage = { getItem: (k: string) => (k === CONSENT_KEY && stored !== undefined ? JSON.stringify(stored) : null) }
  const document = { documentElement: { dataset } }
  const realNow = Date.now
  Date.now = () => now
  try {
    new Function('localStorage', 'document', CONSENT_INIT_SCRIPT)(localStorage, document)
  } finally {
    Date.now = realNow
  }
  return dataset.consent === 'none'
}

describe('consentOutdated (and the identical <head> script)', () => {
  const cases: [string, unknown, boolean][] = [
    ['no choice', undefined, true],
    ['marketing granted before the OpenAI pixel was added', { analytics: true, marketing: true, timestamp: before }, true],
    ['marketing granted after', { analytics: true, marketing: true, timestamp: after }, false],
    ['marketing refused before (still valid)', { analytics: true, marketing: false, timestamp: before }, false],
    ['everything refused before', { analytics: false, marketing: false, timestamp: before }, false],
    ['marketing without timestamp', { analytics: false, marketing: true }, true],
    ['older than a year', { analytics: false, marketing: false, timestamp: now - 400 * 86_400_000 }, true],
  ]
  for (const [name, stored, outdated] of cases) {
    it(name, () => {
      expect(consentOutdated((stored ?? null) as Parameters<typeof consentOutdated>[0], now)).toBe(outdated)
      expect(initMarksBanner(stored)).toBe(outdated)
    })
  }
})
