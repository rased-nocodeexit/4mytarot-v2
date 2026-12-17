/**
 * Place search for the ascendant calculator, on the device (the server has no geocoder):
 * OpenStreetMap Nominatim, as on the website. Usage policy: an identifying User-Agent, at
 * most one request per second, no autocomplete — the app searches only when the user taps
 * "Find place", and spaces requests at least 1.1 s apart. Only the typed place name is sent.
 */
export interface Place {
  name: string;
  lat: number;
  lon: number;
}

const ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = '4mytarot-app/1.0 (+https://4mytarot.com)';
let last = 0;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function searchPlace(query: string, lang: string, fetchImpl: typeof fetch = fetch): Promise<Place | null> {
  const q = query.trim();
  if (q.length < 2) return null;
  const gap = last + 1100 - Date.now();
  if (gap > 0) await wait(gap);
  last = Date.now();
  const url = `${ENDPOINT}?${new URLSearchParams({ format: 'jsonv2', q, limit: '1', 'accept-language': lang }).toString()}`;
  const res = await fetchImpl(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`geocoding_http_${res.status}`);
  const list = (await res.json()) as { lat?: string; lon?: string; display_name?: string }[];
  const hit = Array.isArray(list) ? list[0] : null;
  if (!hit?.lat || !hit.lon) return null;
  const lat = Number(hit.lat);
  const lon = Number(hit.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { name: hit.display_name ?? q, lat, lon };
}

/** The device's IANA zone, or null. */
export function deviceTimeZone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

/** True for a zone name the device's Intl knows (e.g. "Europe/Istanbul"). */
export function isValidTimeZone(zone: string): boolean {
  if (!/^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){1,2}$/.test(zone) && zone !== 'UTC') return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

/** Zones offered as one-tap choices (the app's markets first), after the device's own. */
export const COMMON_ZONES = [
  'Europe/Berlin',
  'Europe/Zurich',
  'Europe/Vienna',
  'Europe/Istanbul',
  'Europe/Madrid',
  'Europe/Rome',
  'Europe/Paris',
  'Europe/London',
  'America/New_York',
  'America/Mexico_City',
  'America/Bogota',
  'America/Buenos_Aires',
  'America/Los_Angeles',
];
