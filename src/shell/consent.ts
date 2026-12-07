/**
 * Cookie-consent constants shared by the server layout (inline <head> script) and the client
 * banner (./CookieConsent). Same storage key and one-year expiry as v1 (useCookieConsent).
 */
export const CONSENT_KEY = '4mytarot_cookie_consent'

/** A choice is asked again after a year (v1 CONSENT_EXPIRY_DAYS). */
export const CONSENT_EXPIRY_DAYS = 365

/**
 * Runs in <head> before the first paint: no stored choice, or one older than a year, marks the
 * document so the server-rendered banner shows at once (CSS on html[data-consent=none]).
 */
export const CONSENT_INIT_SCRIPT = `try{var c=JSON.parse(localStorage.getItem('${CONSENT_KEY}')||'null'),t=c&&(typeof c.timestamp==='number'?c.timestamp:Date.parse(c.timestamp));if(!c||(t&&Date.now()-t>${CONSENT_EXPIRY_DAYS}*864e5))document.documentElement.dataset.consent='none'}catch(e){document.documentElement.dataset.consent='none'}`
