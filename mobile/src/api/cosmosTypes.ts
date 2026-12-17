/**
 * Moon year (GET /api/app/v1/moon/{lang}/year) and sign essays (GET /api/app/v1/signs/{lang}/{sign}).
 * Server: src/features/app/moonYear.ts, signs.ts (AppSignEssay).
 */
import type { AppBlock } from './blocks';

/** Refine against the server's AppMoonYear. */
export interface MoonYear {
  lang: string;
  year: number;
  timeZone: string;
  today: string;
  next: Record<string, unknown>[];
  fullMoons: Record<string, unknown>[];
  newMoons: Record<string, unknown>[];
  lunarEclipses: Record<string, unknown>[];
  solarEclipses: Record<string, unknown>[];
  retrogrades: Record<string, unknown>[];
  copy: Record<string, unknown>;
}

export interface SignEssay {
  version: string;
  schema: number;
  lang: string;
  sign: string;
  kind: 'western' | 'chinese';
  name: string;
  title: string | null;
  blocks: AppBlock[];
}
