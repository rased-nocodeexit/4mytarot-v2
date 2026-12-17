/**
 * In-app route of a link from a notification. The server sends `4mytarot://daily-card` (the
 * contract); the app's registered scheme is `fourmytarot://` because a URL scheme cannot
 * start with a digit. Both, and a bare path, are routed here by their path.
 */
export function routeForUrl(url: string | null | undefined): '/' | '/journal' | '/spreads' | null {
  if (!url) return null;
  const path = url
    .replace(/^[a-z0-9+.-]*:\/\//i, '')
    .replace(/^\/+/, '')
    .split(/[?#]/)[0]
    .replace(/\/+$/, '');
  switch (path) {
    case 'daily-card':
    case 'today':
    case '':
      return '/';
    case 'journal':
      return '/journal';
    case 'spreads':
      return '/spreads';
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
