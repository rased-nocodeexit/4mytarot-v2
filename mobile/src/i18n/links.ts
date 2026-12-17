import { API_BASE } from '@/config';
import type { Lang } from '@/content/types';

import { SITE_PATHS, type SitePage } from './sitePaths';

/**
 * Legal pages of the website per language (ROUTE_PATHS in src/routes/paths.ts of the website;
 * keep in sync if a slug ever changes there).
 */
const LEGAL: Record<Lang, Record<LegalPage, string>> = {
  de: { privacy: 'datenschutz', terms: 'agb', imprint: 'impressum', accountDeletion: 'konto-loeschen' },
  en: { privacy: 'privacy-policy', terms: 'terms', imprint: 'imprint', accountDeletion: 'delete-account' },
  es: { privacy: 'privacidad', terms: 'terminos', imprint: 'aviso-legal', accountDeletion: 'eliminar-cuenta' },
  it: { privacy: 'privacy', terms: 'termini', imprint: 'note-legali', accountDeletion: 'elimina-account' },
  fr: { privacy: 'confidentialite', terms: 'conditions', imprint: 'mentions-legales', accountDeletion: 'supprimer-compte' },
  tr: { privacy: 'gizlilik', terms: 'kosullar', imprint: 'yasal', accountDeletion: 'hesap-silme' },
};

/** accountDeletion: how to delete the account and data without the app (Google Play requirement). */
export type LegalPage = 'privacy' | 'terms' | 'imprint' | 'accountDeletion';

export const legalUrl = (lang: Lang, page: LegalPage) => `${API_BASE}/${lang}/${LEGAL[lang][page]}/`;
export const homeUrl = (lang: Lang) => `${API_BASE}/${lang}/`;

/** A website page in the language (share links, pages the app does not have). */
export const siteUrl = (lang: Lang, page: SitePage, suffix = '') => {
  const path = SITE_PATHS[lang][page];
  return `${API_BASE}/${lang}/${path ? `${path}/` : ''}${suffix ? `${suffix.replace(/^\/+/, '')}` : ''}`;
};
