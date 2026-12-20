import { api } from '@/api';
import type { AppPageId, ArticleKind, LegalPageId } from '@/api/libraryTypes';
import type { Lang } from '@/content/types';
import { useRemote } from '@/lib/remote';

const HOUR = 60 * 60_000;

/** The article directory (kept on the device; refreshed after 15 minutes like the server cache). */
export const useArticles = (lang: Lang) => useRemote(`articles.${lang}`, () => api.articles(lang), 15 * 60_000);

export const useArticle = (lang: Lang, kind: ArticleKind, slug: string) =>
  useRemote(slug ? `article.${lang}.${kind}.${slug}` : null, () => api.article(lang, kind, slug), 6 * HOUR);

export const useLegal = (lang: Lang, page: LegalPageId) => useRemote(`legal.${lang}.${page}`, () => api.legal(lang, page), 24 * HOUR);

export const usePage = (lang: Lang, page: AppPageId) => useRemote(`page.${lang}.${page}`, () => api.page(lang, page), 24 * HOUR);

export const useCombinations = (lang: Lang) => useRemote(`combinations.${lang}`, () => api.combinations(lang), 24 * HOUR);

/** Pull to refresh for a remote state: spins while a forced reload runs. */
export const refreshProps = (state: { refreshing: boolean; status: string; reload: () => void }) => ({
  onRefresh: state.reload,
  refreshing: state.refreshing && state.status === 'ready',
});
