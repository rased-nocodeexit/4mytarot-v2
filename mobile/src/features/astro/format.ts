import type { Lang } from '@/content/types';

/** Local time of an ISO instant in the device's zone, e.g. "14:05". */
export const timeOf = (iso: string, lang: Lang) => new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

/** "17. Dez., 14:05" style date + time of an ISO instant. */
export const dateTimeOf = (iso: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

/** A Zurich day "YYYY-MM-DD" as a weekday + date (no time-zone shift: read at noon UTC). */
export const dayLabel = (day: string, lang: Lang, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric' }) =>
  new Intl.DateTimeFormat(lang, { ...opts, timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`));
