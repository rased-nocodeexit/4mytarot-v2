import { api } from '@/api';
import { openExternal } from '@/lib/external';
import { matchWebUrl, routeForResolved } from '@/lib/webLinks';
import { storedLanguage } from '@/state/settings';

/**
 * Every URL that opens the app passes here first (expo-router native intent): website links
 * (universal links / App Links) become the matching screen (src/lib/webLinks.ts), the app's
 * own scheme (fourmytarot://card/16, notifications) goes on unchanged. A website page the app
 * has no screen for opens in the browser and the app stays where it is (or on Today at a cold
 * start).
 */
export async function redirectSystemPath({ path, initial }: { path: string; initial: boolean }): Promise<string | null> {
  const stay = initial ? '/' : null;
  try {
    const match = matchWebUrl(path);
    switch (match.kind) {
      case 'none':
        return path;
      case 'app':
        return match.href;
      case 'browser':
        void openExternal(match.url);
        return stay;
      case 'resolve': {
        const resolved = await api.resolveLink(match.url).catch(() => null);
        // Offline or no answer: the folder's own screen (the lexicon, the signs …).
        if (!resolved) return match.fallback;
        const route = routeForResolved(resolved, await storedLanguage());
        if (route) return route;
        void openExternal(resolved.url);
        return stay;
      }
    }
  } catch {
    return stay;
  }
}
