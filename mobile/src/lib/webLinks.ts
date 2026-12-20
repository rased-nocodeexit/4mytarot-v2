/**
 * Website URLs → app screens (universal links on iOS, App Links on Android).
 *
 * The pages the app claims and their paths in every language come from the website
 * (webRoutes.json, written by `npm run app:web-routes` in the repository root; a website test
 * keeps it in step with the server's /.well-known/ files). A claimed page opens its screen at
 * once, offline too. A page below a claimed folder (a lexicon card, a sign, an article …) is
 * resolved by the server (GET /api/app/v1/link: slugs live in the database), with the folder's
 * own screen as the answer when that fails. Anything else on the site, or a page the app has
 * no screen for, opens in the system browser.
 */
import { PARTNER_AREA_ENABLED } from '@/config';
import type { AppTarget } from '@/api/blocks';
import type { Lang } from '@/content/types';

import { hrefForTarget, SHARE_ID } from './appLinks';
import { LINK_TOKEN } from './resetToken';
import WEB_ROUTES from './webRoutes.json';

type RouteKey = keyof typeof WEB_ROUTES.routes;

export type WebLinkMatch =
  /** Open this app route. */
  | { kind: 'app'; href: string }
  /**
   * The reset page of a password mail: the token (null when missing or malformed) goes to the
   * reset screen in memory only (src/lib/resetToken.ts), never into a route or its params.
   */
  | { kind: 'reset'; token: string | null }
  /** Ask the server which screen it is; `fallback` when it cannot say. */
  | { kind: 'resolve'; url: string; fallback: string }
  /** A page of the site the app has no screen for. */
  | { kind: 'browser'; url: string }
  /** Not a website URL (the app's own scheme, another site). */
  | { kind: 'none' };

const HOSTS = new Set(['4mytarot.com', 'www.4mytarot.com']);
const LANGS = Object.keys(WEB_ROUTES.paths) as Lang[];

/** App route of a claimed page. The horoscope hub opens the reader's own sign ("mine" → their sign, else Aries). */
function appRoute(key: RouteKey): string {
  const app: string = WEB_ROUTES.routes[key].app;
  return app === '/horoscope' ? '/horoscope/mine' : app;
}

/** Path segments after the language of a website URL, or null when it is not one. */
function parse(input: string): { url: string; lang: Lang | null; rest: string; query: string } | null {
  const m = /^https?:\/\/([^/?#]+)(\/[^?#]*)?(\?[^#]*)?/i.exec(input.trim());
  if (!m || !HOSTS.has(m[1].toLowerCase())) return null;
  const segments = (m[2] ?? '/').toLowerCase().split('/').filter(Boolean);
  const lang = (LANGS as string[]).includes(segments[0] ?? '') ? (segments[0] as Lang) : null;
  return { url: input.trim(), lang, rest: segments.slice(1).join('/'), query: m[3] ?? '' };
}

/** The token of a reset link's query (?token=…), null when there is none or it cannot be one. */
export function resetTokenOf(query: string): string | null {
  for (const part of query.replace(/^\?/, '').split('&')) {
    const [name, ...value] = part.split('=');
    if (name !== 'token') continue;
    let token: string;
    try {
      token = decodeURIComponent(value.join('='));
    } catch {
      return null;
    }
    return LINK_TOKEN.test(token) ? token : null;
  }
  return null;
}

/** Shared analyses (/<lang>/astro-profil/<id>/ …): their viewer at once, offline too; the server knows them as well. */
const SHARED: Partial<Record<RouteKey, string>> = { astroProfile: '/shared/astro/', combinedCompatibility: '/shared/compat/' };

/** Where a website URL goes in the app (no network). */
/** Pages of the partner programme: in the app only with the partner area on (src/config.ts). */
const PARTNER_KEYS: ReadonlySet<string> = new Set(['partner', 'affiliateTerms']);

export function matchWebUrl(input: string): WebLinkMatch {
  const parsed = parse(input);
  if (!parsed) return { kind: 'none' };
  const { url, lang, rest, query } = parsed;
  if (!lang) return { kind: 'browser', url };
  const paths = WEB_ROUTES.paths[lang] as Partial<Record<RouteKey, string>>;
  let folder: { key: RouteKey; length: number } | null = null;
  for (const [key, path] of Object.entries(paths) as [RouteKey, string][]) {
    if (path === rest) {
      if (!PARTNER_AREA_ENABLED && PARTNER_KEYS.has(key)) return { kind: 'browser', url };
      return key === 'resetPassword' ? { kind: 'reset', token: resetTokenOf(query) } : { kind: 'app', href: appRoute(key) };
    }
    const shared = SHARED[key];
    if (shared && path && rest.startsWith(`${path}/`)) {
      const id = rest.slice(path.length + 1);
      if (SHARE_ID.test(id)) return { kind: 'app', href: `${shared}${id}` };
    }
    if (path && WEB_ROUTES.routes[key].nested && rest.startsWith(`${path}/`) && path.length > (folder?.length ?? -1)) folder = { key, length: path.length };
  }
  if (folder) return { kind: 'resolve', url, fallback: appRoute(folder.key) };
  return { kind: 'browser', url };
}

/** The server's answer for a page below a claimed folder (GET /api/app/v1/link). */
export interface ResolvedWebLink {
  url: string;
  lang: Lang | null;
  app: AppTarget | null;
}

/**
 * App route of a resolved page, null when the app has none. Articles exist per language: one
 * in another language than the app's opens with its own (`?lang=`).
 */
export function routeForResolved(resolved: ResolvedWebLink, appLang: Lang): string | null {
  const href = hrefForTarget(resolved.app);
  if (!href) return null;
  if (resolved.app?.screen === 'article' && resolved.lang && resolved.lang !== appLang && href.startsWith('/articles/')) {
    return `${href}${href.includes('?') ? '&' : '?'}lang=${resolved.lang}`;
  }
  return href;
}
