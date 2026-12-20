import { PARTNER_AREA_ENABLED } from '@/config';
import type { LegalPageId } from '@/api/libraryTypes';
import type { StringKey } from '@/i18n/types';

/** The legal pages the app shows natively (GET /api/app/v1/legal/{lang}/{page}). */
export const LEGAL_PAGE_IDS: readonly LegalPageId[] = ['privacy', 'terms', 'imprint', 'disclaimer', 'delete-account', 'ads-disclaimer', 'affiliate-terms'];

/** The pages listed in the app's legal index and settings. */
// The affiliate terms belong to the partner programme: listed only with the partner area on (src/config.ts).
export const LEGAL_MENU: readonly LegalPageId[] = ['privacy', 'terms', 'imprint', 'disclaimer', 'ads-disclaimer', ...(PARTNER_AREA_ENABLED ? (['affiliate-terms'] as const) : []), 'delete-account'];

/** Short label of a page (before the document has loaded). */
export function legalTitleKey(page: LegalPageId): StringKey {
  switch (page) {
    case 'terms':
      return 'library.legal.terms';
    case 'imprint':
      return 'library.legal.imprint';
    case 'disclaimer':
      return 'library.legal.disclaimer';
    // The website's footer labels of these two pages.
    case 'ads-disclaimer':
      return 'extras.legal.adsDisclaimer';
    case 'affiliate-terms':
      return 'extras.legal.affiliateTerms';
    case 'delete-account':
      return 'library.legal.deleteAccount';
    default:
      return 'library.legal.privacy';
  }
}
