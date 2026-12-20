/**
 * Where an URL that opens the app goes (expo-router native intent, src/app/+native-intent.tsx),
 * with its effects injected so the rules are unit-tested: website links (universal links / App
 * Links) become the matching screen (src/lib/webLinks.ts), the app's own scheme
 * (fourmytarot://card/16, notifications) goes on unchanged. A website page the app has no screen
 * for opens in the browser and the app stays where it is (or on Today at a cold start).
 *
 * GET /api/app/v1/link may be missing (an older server) or unreachable: any failure of
 * `resolve` falls back to the claimed folder's own screen, never to an error.
 */
import type { Lang } from '@/content/types';

import { matchWebUrl, routeForResolved, type ResolvedWebLink } from './webLinks';

export interface IncomingDeps {
  resolve: (url: string) => Promise<ResolvedWebLink>;
  openBrowser: (url: string) => void;
  appLang: () => Promise<Lang>;
  /** Keeps a reset link's token for the reset screen (memory only). */
  stashResetToken: (token: string | null) => void;
}

/** The reset screen: its route never carries the token. */
export const RESET_ROUTE = '/account/reset';

export async function incomingRoute(path: string, initial: boolean, deps: IncomingDeps): Promise<string | null> {
  const stay = initial ? '/' : null;
  try {
    const match = matchWebUrl(path);
    switch (match.kind) {
      case 'none':
        return path;
      case 'app':
        return match.href;
      case 'reset':
        deps.stashResetToken(match.token);
        return RESET_ROUTE;
      case 'browser':
        deps.openBrowser(match.url);
        return stay;
      case 'resolve': {
        const resolved = await deps.resolve(match.url).catch(() => null);
        // Offline, an older server without the endpoint (404) or no answer: the folder's own screen.
        if (!resolved || typeof resolved !== 'object') return match.fallback;
        const route = routeForResolved(resolved, await deps.appLang());
        if (route) return route;
        deps.openBrowser(resolved.url);
        return stay;
      }
    }
  } catch {
    return stay;
  }
}
