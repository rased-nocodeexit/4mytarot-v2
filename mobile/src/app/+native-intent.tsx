import { api } from '@/api';
import { openExternal } from '@/lib/external';
import { incomingRoute } from '@/lib/incomingLinks';
import { stashResetToken } from '@/lib/resetToken';
import { storedLanguage } from '@/state/settings';

/**
 * Every URL that opens the app passes here first (expo-router native intent); the rules are in
 * src/lib/incomingLinks.ts: website links become the matching screen, the app's own scheme goes
 * on unchanged, pages without a screen open in the browser. A password reset link's token stays
 * in memory (src/lib/resetToken.ts): the route returned here never contains it.
 */
export async function redirectSystemPath({ path, initial }: { path: string; initial: boolean }): Promise<string | null> {
  return incomingRoute(path, initial, {
    resolve: (url) => api.resolveLink(url),
    openBrowser: (url) => void openExternal(url),
    appLang: storedLanguage,
    stashResetToken,
  });
}
