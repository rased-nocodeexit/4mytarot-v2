/**
 * The Rauhnächte (German only, as on the website): twelve nights counted from 24/25 December to
 * 4/5 January, one card per night from one shared deck (no repeats), upright, kept on the device
 * per season. The season is named by its December (2026 = 2026/27) and ends on 6 January
 * (website src/core/utils/rauhnaechte.ts). Pure; covered by profile.test.ts.
 */
import { DECK_SIZE } from '@/content/types';

export const NIGHT_COUNT = 12;
/** Days before 24 December from which the app shows the ritual as a teaser. */
export const TEASER_DAYS = 7;

/** The season a local date belongs to: 2026 for 18 Dec 2026 … 6 Jan 2027. */
export function rauhnachtSeason(today: Date): number {
  const year = today.getFullYear();
  return today.getMonth() === 0 && today.getDate() <= 6 ? year - 1 : year;
}

/** "2026/27" */
export const seasonLabel = (season: number) => `${season}/${String((season + 1) % 100).padStart(2, '0')}`;

export type RauhnaechtePhase = 'closed' | 'teaser' | 'open';

/**
 * Where a date stands: `open` from 24 December (the first evening) to 6 January, `teaser` the
 * TEASER_DAYS days before, `closed` otherwise.
 */
export function rauhnaechtePhase(today: Date): RauhnaechtePhase {
  const m = today.getMonth();
  const d = today.getDate();
  if ((m === 11 && d >= 24) || (m === 0 && d <= 6)) return 'open';
  if (m === 11 && d >= 24 - TEASER_DAYS) return 'teaser';
  return 'closed';
}

/** Whether the app offers the ritual at all (entry points): German, teaser or open. */
export const rauhnaechteVisible = (lang: string, today: Date = new Date()) => lang === 'de' && rauhnaechtePhase(today) !== 'closed';

/** Whole days from `today` until the first evening (24 December of the season), 0 once it began. */
export function daysUntilStart(today: Date): number {
  const season = rauhnachtSeason(today);
  const start = Date.UTC(season, 11, 24);
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(0, Math.round((start - now) / 86_400_000));
}

/**
 * The night (0–11) whose evening has begun by `today`: 24 Dec → 0, 31 Dec → 7, 4 Jan → 11;
 * 5–6 January stay on the last night; null before the first evening or out of season.
 */
export function currentNight(today: Date): number | null {
  if (rauhnaechtePhase(today) !== 'open') return null;
  const season = rauhnachtSeason(today);
  const index = Math.round((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(season, 11, 24)) / 86_400_000);
  return Math.min(NIGHT_COUNT - 1, Math.max(0, index));
}

/** A card not yet drawn for another night (one shared deck), or null when none is left. */
export function drawNightCard(drawn: readonly number[], random: () => number = Math.random): number | null {
  const left = Array.from({ length: DECK_SIZE }, (_, id) => id).filter((id) => !drawn.includes(id));
  return left.length ? left[Math.floor(random() * left.length)] : null;
}

/** Stored draws of a season: night index → card id (invalid entries dropped). */
export function parseDrawn(raw: string | null): Record<number, number> {
  if (!raw) return {};
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<number, number> = {};
    for (const [k, v] of Object.entries(value)) {
      const night = Number(k);
      if (Number.isInteger(night) && night >= 0 && night < NIGHT_COUNT && Number.isInteger(v) && (v as number) >= 0 && (v as number) < DECK_SIZE) out[night] = v as number;
    }
    return out;
  } catch {
    return {};
  }
}

/** Storage key per season (the website uses `rauhnaechte-<season>` in the browser). */
export const storageKey = (season: number) => `rauhnaechte.v1.${season}`;
