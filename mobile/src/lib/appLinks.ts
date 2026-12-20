/**
 * Where an app link of a long-form text goes (AppTarget from the server, docs/app/API.md
 * "Long-form blocks"). The single table of the app's routes for in-text links; screens the app
 * does not have return null (the caller opens the website URL in the browser instead).
 */
import type { AppTarget } from '@/api/blocks';

const PLAIN: Record<string, string> = {
  reading: '/reading/new',
  dailyCard: '/',
  yesNo: '/tools/yes-no',
  loveTarot: '/tools/love',
  birthCard: '/tools/birth-card',
  yearCard: '/tools/year-card',
  lifePath: '/tools/life-path',
  rauhnaechte: '/rauhnaechte',
  lexicon: '/lexicon',
  spreads: '/draw',
  articles: '/articles',
  signs: '/signs',
  chineseSigns: '/chinese',
  moonSigns: '/moon-signs',
  moon: '/moon',
  fullMoon: '/moon/year',
  retrogrades: '/moon/year?tab=retrogrades',
  ascendant: '/ascendant',
  horoscopes: '/horoscope/aries',
  compatibility: '/compat',
  contact: '/contact',
  quickDraw: '/quick-draw',
  about: '/pages/about',
  faq: '/pages/faq',
  whyUs: '/pages/why-us',
  premium: '/paywall',
  journal: '/journal',
  account: '/settings',
  astroProfile: '/astro',
  combinations: '/combinations',
};

/** A public share id (96 random bits, lowercase hex; website SHARE_ID_RE). */
export const SHARE_ID = /^[0-9a-f]{24}$/;

const q = (params: Record<string, string | number | undefined>) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== '') as [string, string | number][];
  return entries.length ? `?${entries.map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&')}` : '';
};

/** The app route of a link target, or null when the app has no such screen. */
export function hrefForTarget(target: AppTarget | null | undefined): string | null {
  if (!target) return null;
  const t = target as AppTarget & Record<string, unknown>;
  switch (t.screen) {
    case 'lexicon':
      return typeof t.cardId === 'number' ? `/card/${t.cardId}` : '/lexicon';
    case 'article':
      return typeof t.kind === 'string' && typeof t.slug === 'string' ? `/articles/${t.kind}/${encodeURIComponent(t.slug)}` : '/articles';
    case 'spread':
      return typeof t.id === 'string' ? (t.id === 'newYear' ? '/new-year' : `/spread/${t.id}`) : '/draw';
    case 'horoscope':
      return typeof t.sign === 'string' ? `/horoscope/${t.sign}${q({ period: t.period as string | undefined, year: t.year as number | undefined, area: t.area as string | undefined })}` : '/horoscope/aries';
    case 'sign':
      return typeof t.sign === 'string' ? `/sign/${t.sign}` : '/signs';
    case 'chineseSign':
      return typeof t.sign === 'string' ? `/chinese/${t.sign}` : '/chinese';
    case 'moon':
      return `/moon${q({ year: t.year as number | undefined, month: t.month as number | undefined })}`;
    case 'retrogrades':
      return `/moon/year${q({ year: t.year as number | undefined, tab: 'retrogrades' })}`;
    case 'combinations':
      return `/combinations${q({ group: t.group as string | undefined })}`;
    case 'legal':
      return typeof t.page === 'string' ? `/legal/${t.page}` : null;
    case 'sharedAstro':
      return typeof t.shareId === 'string' && SHARE_ID.test(t.shareId) ? `/shared/astro/${t.shareId}` : '/astro';
    case 'sharedCompatibility':
      return typeof t.shareId === 'string' && SHARE_ID.test(t.shareId) ? `/shared/compat/${t.shareId}` : '/compat/analysis';
    default:
      return PLAIN[t.screen] ?? null;
  }
}
