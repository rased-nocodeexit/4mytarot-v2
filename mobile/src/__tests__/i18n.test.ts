import { API_ERROR_CODES } from '@/api/client';
import { LANGS } from '@/content/types';
import { STRINGS } from '@/i18n/strings';
import { interpolate, languageFromLocales, translate } from '@/i18n/translate';
import { MOODS } from '@/lib/journal';

type Tree = { [key: string]: string | Tree };

function leaves(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(tree)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out.set(key, v);
    else for (const [kk, vv] of leaves(v, key)) out.set(kk, vv);
  }
  return out;
}

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const english = leaves(STRINGS.en as unknown as Tree);

describe('i18n', () => {
  it.each(LANGS)('%s has every key, no extra key, no empty text', (lang) => {
    const table = leaves(STRINGS[lang] as unknown as Tree);
    expect([...table.keys()].sort()).toEqual([...english.keys()].sort());
    for (const [key, text] of table) expect({ key, empty: text.trim() === '' }).toEqual({ key, empty: false });
  });

  it.each(LANGS)('%s keeps the placeholders of every text', (lang) => {
    const table = leaves(STRINGS[lang] as unknown as Tree);
    for (const [key, text] of english) expect({ key, p: placeholders(table.get(key) ?? '') }).toEqual({ key, p: placeholders(text) });
  });

  it.each(LANGS.filter((l) => l !== 'en'))('%s is translated, not English copy', (lang) => {
    const table = leaves(STRINGS[lang] as unknown as Tree);
    const long = [...english].filter(([, v]) => v.length > 25);
    const same = long.filter(([k, v]) => table.get(k) === v).map(([k]) => k);
    expect(same).toEqual([]);
  });

  it('has a text for every API error code and every mood', () => {
    for (const code of API_ERROR_CODES) expect(english.has(`errors.${code}`)).toBe(true);
    for (const mood of MOODS) expect(english.has(`journal.moods.${mood}`)).toBe(true);
  });

  it('interpolates and falls back', () => {
    expect(interpolate('{a} of {b}', { a: 1, b: 3 })).toBe('1 of 3');
    expect(interpolate('{a} {missing}', { a: 'x' })).toBe('x {missing}');
    expect(translate('tr', 'draw.pickProgress', { picked: 2, count: 3 })).toBe('2/3 seçildi');
  });

  it('follows the device language, English otherwise', () => {
    expect(languageFromLocales(['de-CH', 'en-US'])).toBe('de');
    expect(languageFromLocales(['pt-BR', 'tr-TR'])).toBe('tr');
    expect(languageFromLocales(['ja-JP'])).toBe('en');
    expect(languageFromLocales([])).toBe('en');
  });
});
