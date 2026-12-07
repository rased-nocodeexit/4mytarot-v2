/**
 * hreflang alternates for the parameterised astrology routes.
 *
 * SEOHead can build an alternate set for any route it can name with a RouteKey, and it
 * deliberately builds none for pages whose slug is per-language and stored in the database
 * (lexicon entries, card articles) — guessing there would point every language at the wrong
 * URL, and scripts/prerender-db-pages.ts bakes the real set in from the DB instead.
 *
 * The astrology routes fall between those two cases. They are parameterised, so they have
 * no RouteKey of their own, but their parameter is not stored anywhere: the sign slug is a
 * pure function of the sign key and the language (localizedSignSlug), and so is the life
 * area. The whole alternate set is therefore computable, which is exactly what the Supabase
 * prerender function already did for these URLs.
 *
 * That matters now that the pages are pre-rendered to static files: the snapshot captures
 * whatever the DOM holds, so anything SEOHead does not emit is simply gone. Six languages
 * of near-identical zodiac pages with no hreflang between them is how you get
 * "Duplicate, Google chose a different canonical than the user".
 */

import {
  ROUTE_MAPPINGS,
  SUPPORTED_LANGUAGES,
  type Language,
} from '@core/i18n/types';
import {
  LIFE_AREA_SLUGS,
  localizedSignSlug,
  resolveChineseSign,
  resolveWesternSign,
  type LifeArea,
} from '@core/utils/legacySlugs';

/** Build `/<lang>/<prefix>/<suffix>/` for every language. */
function forEachLanguage(
  prefix: (lang: Language) => string,
  suffix: (lang: Language) => string
): Record<Language, string> {
  const out = {} as Record<Language, string>;
  for (const lang of SUPPORTED_LANGUAGES) {
    out[lang] = `/${lang}/${prefix(lang)}/${suffix(lang)}/`;
  }
  return out;
}

/**
 * Alternates for one of the astrology routes, or null when `segments` is not one of them.
 *
 * `segments` is the path AFTER the language prefix, e.g. ['sternzeichen', 'widder'] for
 * /de/sternzeichen/widder/. Returns paths, not absolute URLs — the caller adds the origin.
 */
export function astroAlternatePaths(
  language: Language,
  segments: string[]
): Record<Language, string> | null {
  const routes = ROUTE_MAPPINGS[language];

  // /<lang>/<westernSigns>/<sign>/ — e.g. /de/sternzeichen/widder/
  if (segments.length === 2 && segments[0] === routes.westernSigns) {
    const key = resolveWesternSign(language, segments[1]);
    if (!key) return null;
    return forEachLanguage(
      (lang) => ROUTE_MAPPINGS[lang].westernSigns,
      (lang) => localizedSignSlug(lang, key)
    );
  }

  // /<lang>/<chineseSigns>/<animal>/ — e.g. /de/chinesische-sternzeichen/ratte/
  if (segments.length === 2 && segments[0] === routes.chineseSigns) {
    const key = resolveChineseSign(language, segments[1]);
    if (!key) return null;
    return forEachLanguage(
      (lang) => ROUTE_MAPPINGS[lang].chineseSigns,
      (lang) => localizedSignSlug(lang, key)
    );
  }

  // The daily and weekly paths are themselves two segments ("horoskope/heute"), so the
  // sign is the third. Compare against the whole prefix rather than segments[0].
  const prefix = segments.slice(0, -1).join('/');
  const last = segments[segments.length - 1];

  if (segments.length === 3 && (prefix === routes.dailyHoroscope || prefix === routes.weeklyHoroscope)) {
    const daily = prefix === routes.dailyHoroscope;
    const key = resolveWesternSign(language, last);
    if (!key) return null;
    return forEachLanguage(
      (lang) => (daily ? ROUTE_MAPPINGS[lang].dailyHoroscope : ROUTE_MAPPINGS[lang].weeklyHoroscope),
      (lang) => localizedSignSlug(lang, key)
    );
  }

  // /<lang>/<horoscopesOverview>/<area>/<sign>/ — e.g. /de/horoskope/liebe/widder/
  if (segments.length === 3 && segments[0] === routes.horoscopesOverview) {
    const areaEntry = (Object.entries(LIFE_AREA_SLUGS[language]) as [LifeArea, string][]).find(
      ([, slug]) => slug === segments[1]
    );
    const key = resolveWesternSign(language, last);
    if (!areaEntry || !key) return null;
    const [area] = areaEntry;
    return forEachLanguage(
      (lang) => `${ROUTE_MAPPINGS[lang].horoscopesOverview}/${LIFE_AREA_SLUGS[lang][area]}`,
      (lang) => localizedSignSlug(lang, key)
    );
  }

  return null;
}
