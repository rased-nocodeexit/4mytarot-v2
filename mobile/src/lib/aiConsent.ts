/**
 * Consent to the personal AI interpretation (App Review 5.1.2(i)): before the app sends a
 * reading (cards, topic, question) to our server, which has Google Gemini write the text, the
 * user agrees once in a clear notice. The decision is kept on this device for this account
 * (another account on the same phone, or the same account on another phone, is asked again)
 * and can be withdrawn in Settings at any time. Without consent only the static card texts
 * show; nothing is sent.
 */

/** Bump when what is sent or to whom changes: everyone is asked again. */
export const AI_CONSENT_VERSION = 1;

export type AiConsentState = 'unknown' | 'granted' | 'declined';

export interface StoredAiConsent {
  granted: boolean;
  version: number;
  /** ISO time of the decision. */
  at: string;
}

export const aiConsentKey = (userId: string) => `aiConsent.v1.${userId}`;

export function serializeAiConsent(granted: boolean, now: Date = new Date()): string {
  const value: StoredAiConsent = { granted, version: AI_CONSENT_VERSION, at: now.toISOString() };
  return JSON.stringify(value);
}

/** Stored decision → state; anything unreadable or of an older version counts as not asked yet. */
export function parseAiConsent(raw: string | null | undefined): AiConsentState {
  if (!raw) return 'unknown';
  try {
    const value = JSON.parse(raw) as Partial<StoredAiConsent>;
    if (value.version !== AI_CONSENT_VERSION || typeof value.granted !== 'boolean') return 'unknown';
    return value.granted ? 'granted' : 'declined';
  } catch {
    return 'unknown';
  }
}

/**
 * What tapping "Get personal interpretation" does: send the reading only with consent,
 * otherwise show the notice first (also after a withdrawal: the user asked again). Signed out,
 * the interpretation is available too (POST /api/app/v1/reading/interpretation, bearer
 * optional) and the decision is kept for the device (AiConsentProvider). `agreedHere`: this
 * screen already has the user's agreement. `signedIn` is kept for callers; the rule is the same.
 */
export function interpretationGate(signedIn: boolean, consent: AiConsentState, agreedHere = false): 'request' | 'ask' {
  if (agreedHere) return 'request';
  return consent === 'granted' ? 'request' : 'ask';
}
