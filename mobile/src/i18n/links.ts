import { API_BASE } from '@/config';
import type { Lang } from '@/content/types';

/**
 * Legal pages of the website per language (ROUTE_PATHS in src/routes/paths.ts of the website;
 * keep in sync if a slug ever changes there).
 */
const LEGAL: Record<Lang, { privacy: string; terms: string; imprint: string }> = {
  de: { privacy: 'datenschutz', terms: 'agb', imprint: 'impressum' },
  en: { privacy: 'privacy-policy', terms: 'terms', imprint: 'imprint' },
  es: { privacy: 'privacidad', terms: 'terminos', imprint: 'aviso-legal' },
  it: { privacy: 'privacy', terms: 'termini', imprint: 'note-legali' },
  fr: { privacy: 'confidentialite', terms: 'conditions', imprint: 'mentions-legales' },
  tr: { privacy: 'gizlilik', terms: 'kosullar', imprint: 'yasal' },
};

export type LegalPage = 'privacy' | 'terms' | 'imprint';

export const legalUrl = (lang: Lang, page: LegalPage) => `${API_BASE}/${lang}/${LEGAL[lang][page]}/`;
export const homeUrl = (lang: Lang) => `${API_BASE}/${lang}/`;
