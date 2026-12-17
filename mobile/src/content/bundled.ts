import type { AppContent, Lang } from './types';

/**
 * The snapshot shipped with the app: the daily card and every free spread work offline from
 * the first start. Replaced by a newer copy from the API when one has been downloaded.
 */
const BUNDLED: Record<Lang, () => AppContent> = {
  de: () => require('@/assets/content/de.json') as AppContent,
  en: () => require('@/assets/content/en.json') as AppContent,
  es: () => require('@/assets/content/es.json') as AppContent,
  fr: () => require('@/assets/content/fr.json') as AppContent,
  it: () => require('@/assets/content/it.json') as AppContent,
  tr: () => require('@/assets/content/tr.json') as AppContent,
};

export function bundledContent(lang: Lang): AppContent {
  return BUNDLED[lang]();
}
