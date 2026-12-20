import type { AppPageId } from '@/api/libraryTypes';
import type { StringKey } from '@/i18n/types';
import type { IconName } from '@/ui/Icon';

/** The website pages the app shows natively (GET /api/app/v1/pages/{lang}/{page}): route /pages/<id>. */
export const APP_PAGE_IDS: readonly AppPageId[] = ['about', 'faq', 'why-us'];

export const isAppPageId = (value: unknown): value is AppPageId => typeof value === 'string' && (APP_PAGE_IDS as readonly string[]).includes(value);

/** Short label of a page (menus, header before the document has loaded): the website's nav labels. */
export function pageTitleKey(page: AppPageId): StringKey {
  return page === 'faq' ? 'extras.pages.faq' : page === 'why-us' ? 'extras.pages.whyUs' : 'extras.pages.about';
}

export const PAGE_ICONS: Record<AppPageId, IconName> = {
  about: 'people-outline',
  faq: 'help-buoy-outline',
  'why-us': 'diamond-outline',
};
