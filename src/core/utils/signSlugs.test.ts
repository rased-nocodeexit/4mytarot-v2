import { describe, it, expect } from 'vitest';
import {
  localizedSignSlug,
  resolveWesternSign,
  resolveChineseSign,
} from './legacySlugs';
import { SUPPORTED_LANGUAGES } from '@core/i18n/types';

// The sign pages are addressed by the LOCALIZED sign name (/de/sternzeichen/widder/),
// not the English key. Two properties keep that safe, and neither is obvious enough to
// leave unguarded:
//
//  1. Every slug we emit must resolve back to its own key IN ITS OWN LANGUAGE, or the
//     page 404s or, worse, renders a different sign than the URL promises.
//  2. Every English key must STILL resolve, because that is the form Google has indexed
//     and the form ~576 live URLs use today — it is the source of the 301s.
const WESTERN = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
const CHINESE = ['rat','ox','tiger','rabbit','dragon','snake','horse','goat','monkey','rooster','dog','pig'];

describe('localized sign slugs', () => {
  it('round-trips every western sign in every language', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      for (const key of WESTERN) {
        const slug = localizedSignSlug(lang, key);
        expect(slug, `${lang}/${key} produced an empty slug`).toBeTruthy();
        expect(slug, `${lang}/${key} slug "${slug}" is not URL-safe`).toMatch(/^[a-z0-9-]+$/);
        expect(resolveWesternSign(lang, slug), `${lang}: ${slug} should resolve to ${key}`).toBe(key);
      }
    }
  });

  it('round-trips every chinese sign in every language', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      for (const key of CHINESE) {
        const slug = localizedSignSlug(lang, key);
        expect(slug, `${lang}/${key} produced an empty slug`).toBeTruthy();
        expect(slug, `${lang}/${key} slug "${slug}" is not URL-safe`).toMatch(/^[a-z0-9-]+$/);
        expect(resolveChineseSign(lang, slug), `${lang}: ${slug} should resolve to ${key}`).toBe(key);
      }
    }
  });

  it('keeps the English keys resolvable — they are what the old URLs 301 from', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      for (const key of WESTERN) expect(resolveWesternSign(lang, key)).toBe(key);
      for (const key of CHINESE) expect(resolveChineseSign(lang, key)).toBe(key);
    }
  });

  it('leaves /en/ URLs untouched', () => {
    for (const key of [...WESTERN, ...CHINESE]) {
      expect(localizedSignSlug('en', key)).toBe(key);
    }
  });

  it('never maps two signs to the same slug within one language', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      for (const set of [WESTERN, CHINESE]) {
        const slugs = set.map((k) => localizedSignSlug(lang, k));
        expect(new Set(slugs).size, `${lang}: ${slugs.join(' ')}`).toBe(set.length);
      }
    }
  });

  it('matches the slugs Google already has indexed', () => {
    // Sampled straight from Search Console's report — these URLs are in the index
    // today, which is why moving to them is a return rather than a rename.
    expect(localizedSignSlug('de', 'aries')).toBe('widder');
    expect(localizedSignSlug('de', 'leo')).toBe('loewe');
    expect(localizedSignSlug('fr', 'gemini')).toBe('gemeaux');
    expect(localizedSignSlug('fr', 'pisces')).toBe('poissons');
    expect(localizedSignSlug('fr', 'aquarius')).toBe('verseau');
    expect(localizedSignSlug('tr', 'virgo')).toBe('basak');
    expect(localizedSignSlug('tr', 'capricorn')).toBe('oglak');
    expect(localizedSignSlug('tr', 'pisces')).toBe('balik');
    expect(localizedSignSlug('de', 'dog')).toBe('hund');
    expect(localizedSignSlug('tr', 'tiger')).toBe('kaplan');
  });
});
