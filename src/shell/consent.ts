/**
 * Cookie-consent constants shared by the server layout (inline <head> script) and the client
 * banner (./CookieConsent). Same storage key and one-year expiry as v1 (useCookieConsent).
 */
export const CONSENT_KEY = '4mytarot_cookie_consent'

/** A choice is asked again after a year (v1 CONSENT_EXPIRY_DAYS). */
export const CONSENT_EXPIRY_DAYS = 365

/**
 * The marketing category changed on this day (OpenAI measurement pixel and Conversions API for
 * ChatGPT ads, added to the privacy policy and the banner text): a marketing consent given
 * before it did not cover that provider, so the visitor is asked again. Choices without
 * marketing consent stay valid.
 */
export const MARKETING_POLICY_SINCE = Date.UTC(2026, 11, 13)

/** True when a stored choice must be asked again (expired, or marketing granted under the old policy). */
export function consentOutdated(c: { marketing?: boolean; timestamp?: number | string } | null, now = Date.now()): boolean {
  if (!c) return true
  const t = typeof c.timestamp === 'number' ? c.timestamp : c.timestamp ? Date.parse(c.timestamp) : NaN
  if (t && now - t > CONSENT_EXPIRY_DAYS * 86_400_000) return true
  return Boolean(c.marketing) && !(t >= MARKETING_POLICY_SINCE)
}

/**
 * Runs in <head> before the first paint: no stored choice, or an outdated one (see
 * consentOutdated, same rules), marks the document so the server-rendered banner shows at once
 * (CSS on html[data-consent=none]).
 */
export const CONSENT_INIT_SCRIPT = `try{var c=JSON.parse(localStorage.getItem('${CONSENT_KEY}')||'null'),t=c&&(typeof c.timestamp==='number'?c.timestamp:Date.parse(c.timestamp));if(!c||(t&&Date.now()-t>${CONSENT_EXPIRY_DAYS}*864e5)||(c.marketing&&!(t>=${MARKETING_POLICY_SINCE})))document.documentElement.dataset.consent='none'}catch(e){document.documentElement.dataset.consent='none'}`
