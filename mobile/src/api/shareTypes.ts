/**
 * Public share links (POST/DELETE /api/share, bearer) and the shared analyses for the native
 * viewers (GET /api/app/v1/share/{kind}/{shareId}; server src/features/app/share.ts).
 */
import type { Lang } from '@/content/types';

/** What the share API needs: a saved East-West analysis by id, or the astro chart by its signs. */
export type ShareLinkRequest =
  | { kind: 'compatibility'; id: string; lang: Lang }
  | { kind: 'astroChart'; sunSign: string; moonSign: string; risingSign: string | null; lang: Lang };

export interface SharedSign {
  sign: string;
  name: string;
}

export interface SharedAstro {
  kind: 'astroChart';
  shareId: string;
  /** The public page on the website. */
  url: string;
  /** Language the analysis was written in. */
  textLang: Lang;
  createdAt: string;
  sun: SharedSign;
  moon: SharedSign;
  rising: SharedSign | null;
  analysis: {
    personality: string;
    strengths: { title: string; description: string }[];
    weaknesses: { title: string; description: string; growth: string }[];
    relationships: string;
    career: string;
  };
}

export interface SharedPerson {
  label: string;
  sun: SharedSign;
  moon: SharedSign | null;
  chinese: SharedSign;
}

export interface SharedSystem {
  key: 'western' | 'moon' | 'chinese';
  title: string;
  score: number;
  pair: string;
  label: string | null;
  detail: string | null;
}

export interface SharedCompatibility {
  kind: 'compatibility';
  shareId: string;
  url: string;
  createdAt: string;
  combined: number;
  people: [SharedPerson, SharedPerson];
  systems: SharedSystem[];
}

export type SharedKind = 'astro' | 'compatibility';
