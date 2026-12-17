import { isSign, type Sign } from '@/lib/astro';

/**
 * In-app route of a link from a notification. The server sends `4mytarot://daily-card` (the
 * contract); the app's registered scheme is `fourmytarot://` because a URL scheme cannot
 * start with a digit. Both, and a bare path, are routed here by their path.
 */
export type LinkRoute = '/' | '/journal' | '/draw' | '/explore' | '/moon' | '/signs' | '/lexicon' | '/insights' | `/horoscope/${Sign}` | `/card/${number}`;

/**
 * In-app route of a link from a notification or another app. Deep links the app answers:
 * daily-card, journal, spreads/draw, explore, horoscope/<sign>, moon, signs, lexicon,
 * card/<0–77>, insights (also with the server's 4mytarot:// spelling).
 */
export function routeForUrl(url: string | null | undefined): LinkRoute | null {
  if (!url) return null;
  const path = url
    .replace(/^[a-z0-9+.-]*:\/\//i, '')
    .replace(/^\/+/, '')
    .split(/[?#]/)[0]
    .replace(/\/+$/, '');
  const [head, arg, ...rest] = path.split('/');
  if (rest.length) return null;
  switch (head) {
    case 'daily-card':
    case 'today':
    case '':
      return arg ? null : '/';
    case 'journal':
      return arg ? null : '/journal';
    case 'spreads':
    case 'draw':
      return arg ? null : '/draw';
    case 'explore':
    case 'moon':
    case 'signs':
    case 'lexicon':
    case 'insights':
      return arg ? null : (`/${head}` as LinkRoute);
    case 'horoscope':
      return isSign(arg) ? `/horoscope/${arg}` : null;
    case 'card': {
      const id = /^\d{1,2}$/.test(arg ?? '') ? Number(arg) : -1;
      return id >= 0 && id < 78 ? `/card/${id}` : null;
    }
    default:
      return null;
  }
}

export const DAILY_CARD_URL = '4mytarot://daily-card';

/** "HH:MM" ↔ hour and minute. */
export function parseTime(value: string): { hour: number; minute: number } | null {
  const m = /^(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return hour < 24 && minute < 60 ? { hour, minute } : null;
}

export const formatTime = (hour: number, minute: number) => `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

/** Moves a time by `delta` minutes, wrapping around midnight. */
export function shiftTime(value: string, delta: number): string {
  const t = parseTime(value) ?? { hour: 8, minute: 0 };
  const total = (((t.hour * 60 + t.minute + delta) % 1440) + 1440) % 1440;
  return formatTime(Math.floor(total / 60), total % 60);
}

export const DEFAULT_REMINDER_TIME = '08:00';
