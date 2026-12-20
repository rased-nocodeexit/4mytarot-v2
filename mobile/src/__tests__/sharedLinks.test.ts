/**
 * Shared analyses and the password reset link: website URLs → app screens, the incoming-link
 * router with the server resolver missing or failing, the reset token kept in memory only, and
 * the viewers' error states.
 */
import { ApiError } from '@/api/client';
import { sharedFailure } from '@/features/shared/useShared';
import { hrefForTarget } from '@/lib/appLinks';
import { incomingRoute, RESET_ROUTE, type IncomingDeps } from '@/lib/incomingLinks';
import { clearResetToken, pendingResetToken, stashResetToken } from '@/lib/resetToken';
import { matchWebUrl, resetTokenOf, routeForResolved } from '@/lib/webLinks';

const ID = '0123456789abcdef01234567';
const TOKEN = 'Ab3_-xYz0123456789abcdefghijklmnopqrstuvwx';

function deps(over: Partial<IncomingDeps> = {}) {
  const stashed: (string | null)[] = [];
  const opened: string[] = [];
  const d: IncomingDeps = {
    resolve: jest.fn(async () => {
      throw new ApiError('not_found', 404, 'not_found');
    }),
    openBrowser: (url) => void opened.push(url),
    appLang: async () => 'de',
    stashResetToken: (token) => void stashed.push(token),
    ...over,
  };
  return { d, stashed, opened };
}

describe('shared analyses', () => {
  it('open their viewer straight from the website link, in every language, offline too', () => {
    expect(matchWebUrl(`https://4mytarot.com/de/astro-profil/${ID}/`)).toEqual({ kind: 'app', href: `/shared/astro/${ID}` });
    expect(matchWebUrl(`https://4mytarot.com/fr/profil-astrologique/${ID}`)).toEqual({ kind: 'app', href: `/shared/astro/${ID}` });
    expect(matchWebUrl(`https://www.4mytarot.com/de/kompatibilitaet-analyse/${ID}/?utm_source=whatsapp`)).toEqual({ kind: 'app', href: `/shared/compat/${ID}` });
    expect(matchWebUrl(`https://4mytarot.com/tr/uyumluluk-analizi/${ID}/`)).toEqual({ kind: 'app', href: `/shared/compat/${ID}` });
  });

  it('leave anything else below the folders to the server', () => {
    expect(matchWebUrl('https://4mytarot.com/de/astro-profil/not-an-id/')).toMatchObject({ kind: 'resolve', fallback: '/astro' });
    expect(matchWebUrl(`https://4mytarot.com/de/astro-profil/${ID}/extra/`)).toMatchObject({ kind: 'resolve', fallback: '/astro' });
  });

  it('map the server targets to the viewers', () => {
    expect(hrefForTarget({ screen: 'sharedAstro', shareId: ID })).toBe(`/shared/astro/${ID}`);
    expect(hrefForTarget({ screen: 'sharedCompatibility', shareId: ID })).toBe(`/shared/compat/${ID}`);
    expect(hrefForTarget({ screen: 'sharedAstro', shareId: '../x' })).toBe('/astro');
    expect(routeForResolved({ url: 'u', lang: 'de', app: { screen: 'sharedCompatibility', shareId: ID } }, 'en')).toBe(`/shared/compat/${ID}`);
  });

  it('tell a withdrawn link from a failed request', () => {
    expect(sharedFailure(new ApiError('not_found', 404))).toEqual({ status: 'notFound' });
    expect(sharedFailure(new ApiError('offline'))).toEqual({ status: 'error', code: 'offline' });
    expect(sharedFailure(new Error('x'))).toEqual({ status: 'error', code: 'unknown' });
  });
});

describe('incoming links without GET /api/app/v1/link', () => {
  it('fall back to the folder when the endpoint is missing (404) or the network fails', async () => {
    const missing = deps();
    expect(await incomingRoute('https://4mytarot.com/de/lexikon/der-narr/', false, missing.d)).toBe('/lexicon');
    expect(missing.opened).toEqual([]);
    const offline = deps({
      resolve: async () => {
        throw new ApiError('network');
      },
    });
    expect(await incomingRoute('https://4mytarot.com/en/zodiac-signs/leo/', true, offline.d)).toBe('/signs');
    // An unexpected answer (an HTML error page parsed as nothing) counts as no answer.
    const empty = deps({ resolve: async () => null as never });
    expect(await incomingRoute('https://4mytarot.com/de/lexikon/der-narr/', false, empty.d)).toBe('/lexicon');
  });

  it('use the resolver when it answers, and the browser for pages without a screen', async () => {
    const ok = deps({ resolve: async (url) => ({ url, lang: 'de', app: { screen: 'lexicon', cardId: 0 } }) });
    expect(await incomingRoute('https://4mytarot.com/de/lexikon/der-narr/', false, ok.d)).toBe('/card/0');
    const none = deps({ resolve: async (url) => ({ url, lang: 'de', app: null }) });
    expect(await incomingRoute('https://4mytarot.com/de/lexikon/alt/', true, none.d)).toBe('/');
    expect(none.opened).toEqual(['https://4mytarot.com/de/lexikon/alt/']);
  });

  it('need no server at all for shared analyses', async () => {
    const { d } = deps();
    expect(await incomingRoute(`https://4mytarot.com/en/astro-profile/${ID}/`, true, d)).toBe(`/shared/astro/${ID}`);
    expect(d.resolve).not.toHaveBeenCalled();
  });
});

describe('password reset link', () => {
  afterEach(() => clearResetToken());

  it('opens the reset screen in every language; the token never enters the route', async () => {
    for (const url of [
      `https://4mytarot.com/de/passwort-zuruecksetzen/?token=${TOKEN}`,
      `https://4mytarot.com/en/reset-password?token=${TOKEN}&utm_source=mail`,
      `https://4mytarot.com/es/restablecer-contrasena/?token=${TOKEN}`,
      `https://4mytarot.com/fr/reinitialiser-mot-de-passe/?token=${TOKEN}`,
      `https://4mytarot.com/it/reimposta-password/?token=${TOKEN}`,
      `https://4mytarot.com/tr/sifre-sifirla/?token=${TOKEN}`,
    ]) {
      expect(matchWebUrl(url)).toEqual({ kind: 'reset', token: TOKEN });
      const { d, stashed } = deps();
      const route = await incomingRoute(url, true, d);
      expect(route).toBe(RESET_ROUTE);
      expect(route).not.toContain(TOKEN);
      expect(stashed).toEqual([TOKEN]);
      expect(d.resolve).not.toHaveBeenCalled();
    }
  });

  it('refuses tokens that cannot be one (the screen then offers a new link)', async () => {
    expect(matchWebUrl('https://4mytarot.com/de/passwort-zuruecksetzen/')).toEqual({ kind: 'reset', token: null });
    expect(resetTokenOf('?token=short')).toBeNull();
    expect(resetTokenOf('?token=%E0%A4%A')).toBeNull();
    expect(resetTokenOf(`?a=1&token=${TOKEN}`)).toBe(TOKEN);
    expect(resetTokenOf('?link=1')).toBeNull();
  });

  it('keeps the token in memory until it is used, for an hour at most', () => {
    stashResetToken(TOKEN, 1_000);
    expect(pendingResetToken(2_000)).toBe(TOKEN);
    // Read twice (re-render, strict mode): still there.
    expect(pendingResetToken(2_000)).toBe(TOKEN);
    clearResetToken();
    expect(pendingResetToken(2_000)).toBeNull();
    stashResetToken(TOKEN, 0);
    expect(pendingResetToken(60 * 60_000 + 1)).toBeNull();
    stashResetToken('not a token', 0);
    expect(pendingResetToken(1)).toBeNull();
  });
});
