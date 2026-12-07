import { describe, it, expect } from 'vitest';
import { astroAlternatePaths } from './astroAlternates';
import { LIFE_AREA_SLUGS, LIFE_AREA_KEYS, localizedSignSlug } from './legacySlugs';
import { ROUTE_MAPPINGS, SUPPORTED_LANGUAGES, type Language } from '@core/i18n/types';

const WESTERN = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
const CHINESE = ['rat','ox','tiger','rabbit','dragon','snake','horse','goat','monkey','rooster','dog','pig'];

/** Every astrology URL the sitemap advertises, as {language, path}. 576 of them. */
function everyAstroPath(): { lang: Language; path: string }[] {
  const out: { lang: Language; path: string }[] = [];
  for (const lang of SUPPORTED_LANGUAGES) {
    const routes = ROUTE_MAPPINGS[lang];
    for (const key of WESTERN) {
      const slug = localizedSignSlug(lang, key);
      out.push({ lang, path: `/${lang}/${routes.westernSigns}/${slug}/` });
      out.push({ lang, path: `/${lang}/${routes.dailyHoroscope}/${slug}/` });
      out.push({ lang, path: `/${lang}/${routes.weeklyHoroscope}/${slug}/` });
      for (const area of LIFE_AREA_KEYS) {
        out.push({
          lang,
          path: `/${lang}/${routes.horoscopesOverview}/${LIFE_AREA_SLUGS[lang][area]}/${slug}/`,
        });
      }
    }
    for (const key of CHINESE) {
      out.push({ lang, path: `/${lang}/${routes.chineseSigns}/${localizedSignSlug(lang, key)}/` });
    }
  }
  return out;
}

const segmentsOf = (path: string) => path.split('/').filter(Boolean).slice(1);

describe('astro hreflang alternates', () => {
  const paths = everyAstroPath();

  it('covers all 576 astrology URLs', () => {
    expect(paths).toHaveLength(576);
    const unrecognised = paths.filter(({ lang, path }) => !astroAlternatePaths(lang, segmentsOf(path)));
    expect(
      unrecognised.map((p) => p.path).join(', '),
      'these astrology URLs would ship with no hreflang at all'
    ).toBe('');
  });

  // A page whose hreflang set does not include itself tells Google the canonical version
  // is some other language — the surest way to have it drop the page as a duplicate.
  it('always includes a self-reference', () => {
    for (const { lang, path } of paths) {
      const alternates = astroAlternatePaths(lang, segmentsOf(path))!;
      expect(alternates[lang], `${path} does not point at itself`).toBe(path);
    }
  });

  // Each alternate must be a URL that actually exists, which here means: it is itself one
  // of the 576, and it names the same page in another language.
  it('points every alternate at a real page that maps back to the same set', () => {
    const known = new Set(paths.map((p) => p.path));
    for (const { lang, path } of paths) {
      const alternates = astroAlternatePaths(lang, segmentsOf(path))!;
      for (const other of SUPPORTED_LANGUAGES) {
        const target = alternates[other];
        expect(known.has(target), `${path} [${other}] -> ${target} is not a published URL`).toBe(true);
        // …and following it in its own language produces the same set, so the six pages
        // form one closed group rather than a chain.
        const back = astroAlternatePaths(other, segmentsOf(target));
        expect(back, `${target} is not recognised in ${other}`).not.toBeNull();
        expect(back![lang], `${target} [${lang}] disagrees with ${path}`).toBe(path);
      }
    }
  });

  it('returns null for paths that are not astrology routes', () => {
    expect(astroAlternatePaths('de', ['legung'])).toBeNull();
    expect(astroAlternatePaths('de', ['lexikon', 'der-narr-tarot-lexikon'])).toBeNull();
    expect(astroAlternatePaths('de', ['ratgeber', 'karten', 'x'])).toBeNull();
    expect(astroAlternatePaths('de', ['sternzeichen', 'nonsense'])).toBeNull();
    expect(astroAlternatePaths('de', ['horoskope', 'nonsense', 'widder'])).toBeNull();
  });

  it('matches the URLs the sitemap publishes', () => {
    // Spot-checked against sitemap-astro.xml.
    const de = astroAlternatePaths('de', ['horoskope', 'liebe', 'widder'])!;
    expect(de.de).toBe('/de/horoskope/liebe/widder/');
    expect(de.en).toBe('/en/horoscopes/love/aries/');
    expect(de.it).toBe('/it/oroscopi/amore/ariete/');
    expect(de.fr).toBe('/fr/horoscopes/amour/belier/');
    expect(de.tr).toBe('/tr/burclar/ask/koc/');

    const tr = astroAlternatePaths('tr', ['burc-isaretleri', 'koc'])!;
    expect(tr.de).toBe('/de/sternzeichen/widder/');
    expect(tr.es).toBe('/es/signos-zodiacales/aries/');
  });
});
