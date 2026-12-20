import { readdirSync, readFileSync, statSync } from 'fs';
import { join, relative, sep } from 'path';

import type { AppLink } from '@/api/blocks';
import type { ArticleItem, ArticleList } from '@/api/libraryTypes';
import { otherAreas, sectionItems } from '@/features/library/articles';
import { contactBody, contactErrors, isEmail, newsletterErrors } from '@/features/library/forms';
import { hrefForTarget } from '@/lib/appLinks';
import { splitLinks } from '@/lib/blocks';

const link = (text: string, app: AppLink['app'] = null): AppLink => ({ text, url: `https://4mytarot.com/de/${text}/`, app });

describe('splitLinks', () => {
  it('underlines the next occurrence of each label, in order', () => {
    const a = link('Narr', { screen: 'lexicon', cardId: 0 });
    const b = link('Keltische Kreuz', { screen: 'spread', id: 'celticCross' });
    expect(splitLinks('Der Narr und das Keltische Kreuz.', [a, b])).toEqual([
      { text: 'Der ' },
      { text: 'Narr', link: a },
      { text: ' und das ' },
      { text: 'Keltische Kreuz', link: b },
      { text: '.' },
    ]);
  });

  it('keeps the text when a label is missing and uses each link once across list items', () => {
    const a = link('Turm');
    expect(splitLinks('Ohne Link', [a])).toEqual([{ text: 'Ohne Link' }]);
    const used = new Set<AppLink>();
    expect(splitLinks('Der Turm', [a], used)).toEqual([{ text: 'Der ' }, { text: 'Turm', link: a }]);
    expect(splitLinks('Noch ein Turm', [a], used)).toEqual([{ text: 'Noch ein Turm' }]);
    expect(splitLinks('Text', undefined)).toEqual([{ text: 'Text' }]);
  });
});

describe('hrefForTarget', () => {
  it('maps app targets to the app routes', () => {
    expect(hrefForTarget({ screen: 'lexicon', cardId: 16 })).toBe('/card/16');
    expect(hrefForTarget({ screen: 'article', kind: 'card', slug: 'der-narr-tarot-liebe' })).toBe('/articles/card/der-narr-tarot-liebe');
    expect(hrefForTarget({ screen: 'spread', id: 'celticCross' })).toBe('/spread/celticCross');
    expect(hrefForTarget({ screen: 'spread', id: 'newYear' })).toBe('/new-year');
    expect(hrefForTarget({ screen: 'horoscope', sign: 'leo', period: 'year', year: 2027 })).toBe('/horoscope/leo?period=year&year=2027');
    expect(hrefForTarget({ screen: 'horoscope', sign: 'aries', period: 'day', area: 'love' })).toBe('/horoscope/aries?period=day&area=love');
    expect(hrefForTarget({ screen: 'combinations', group: 'cups' })).toBe('/combinations?group=cups');
    expect(hrefForTarget({ screen: 'retrogrades' })).toBe('/moon/year?tab=retrogrades');
    expect(hrefForTarget({ screen: 'contact' })).toBe('/contact');
  });

  it('opens legal pages natively', () => {
    for (const page of ['privacy', 'terms', 'imprint', 'disclaimer', 'delete-account']) expect(hrefForTarget({ screen: 'legal', page })).toBe(`/legal/${page}`);
  });

  it('returns null for screens the app does not have (the caller opens the website)', () => {
    expect(hrefForTarget({ screen: 'partnerDashboard' })).toBeNull();
    expect(hrefForTarget(null)).toBeNull();
  });
});

describe('contact and newsletter forms', () => {
  const ok = { name: 'Lena', email: 'lena@example.com', subject: 'Frage', message: 'Eine Frage zur App.' };

  it('accepts a complete form and names every refused field', () => {
    expect(contactErrors(ok)).toEqual([]);
    expect(contactErrors({ name: ' ', email: 'lena@', subject: '', message: 'kurz' })).toEqual(['name', 'email', 'subject', 'message']);
    expect(contactErrors({ ...ok, message: 'x'.repeat(5001) })).toEqual(['message']);
    expect(contactErrors({ ...ok, name: 'x'.repeat(101) })).toEqual(['name']);
  });

  it('sends a trimmed body with the language and an empty honeypot', () => {
    expect(contactBody({ ...ok, name: ' Lena ' }, 'tr')).toEqual({ ...ok, language: 'tr', website: '' });
  });

  it('checks e-mail, sign and consent for the daily horoscope', () => {
    expect(isEmail('a@b.ch')).toBe(true);
    expect(isEmail('a@b')).toBe(false);
    expect(newsletterErrors({ email: 'a@b.ch', sign: 'leo', consent: true })).toEqual([]);
    expect(newsletterErrors({ email: '', sign: null, consent: false })).toEqual(['email', 'sign', 'consent']);
  });
});

describe('article directory', () => {
  const item = (over: Partial<ArticleItem>): ArticleItem => ({ kind: 'card', slug: 's', title: 'T', summary: '', category: null, image: null, readMinutes: null, date: null, ...over });
  const list: ArticleList = {
    version: '1',
    lang: 'de',
    labels: { guide: 'Ratgeber', cardArticles: 'Karten', blog: 'Blog', readTime: 'Min.', contexts: { love: 'Liebe', career: 'Beruf' } },
    guides: [item({ kind: 'guide', slug: 'g1', title: 'Tarot für Anfänger', category: 'Anfänger' }), item({ kind: 'guide', slug: 'g2', title: 'Wissen', category: 'Wissen' })],
    blog: [item({ kind: 'blog', slug: 'old', date: '2026-01-01' }), item({ kind: 'blog', slug: 'new', date: '2026-12-01' })],
    cards: [
      item({ slug: 'turm-liebe', title: 'Der Turm in der Liebe', cardId: 16, context: 'love', indexable: true }),
      item({ slug: 'turm-beruf', title: 'Der Turm im Beruf', cardId: 16, context: 'career', indexable: false }),
      item({ slug: 'narr-liebe', title: 'Der Narr in der Liebe', cardId: 0, context: 'love', indexable: true }),
    ],
    featured: ['narr-liebe'],
  };

  it('filters guides by category and finds text without accents', () => {
    expect(sectionItems(list, 'guides', 'Wissen', '', 'de').map((i) => i.slug)).toEqual(['g2']);
    expect(sectionItems(list, 'guides', null, 'anfanger', 'de').map((i) => i.slug)).toEqual(['g1']);
  });

  it('lists indexable card articles by card, all of them when searching', () => {
    expect(sectionItems(list, 'cards', null, '', 'de').map((i) => i.slug)).toEqual(['narr-liebe', 'turm-liebe']);
    expect(sectionItems(list, 'cards', 'career', 'turm', 'de').map((i) => i.slug)).toEqual(['turm-beruf']);
    expect(otherAreas(list, { cardId: 16, slug: 'turm-liebe' }).map((i) => i.slug)).toEqual(['turm-beruf']);
  });

  it('shows the blog newest first', () => {
    expect(sectionItems(list, 'blog', null, '', 'de').map((i) => i.slug)).toEqual(['new', 'old']);
  });
});

/** Every source file of the app (no tests). */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : sources(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe('native legal pages, no in-app browser for them', () => {
  const root = join(__dirname, '..');
  const files = sources(root).map((path) => ({ path: relative(root, path).split(sep).join('/'), text: readFileSync(path, 'utf8') }));

  it('uses the system browser only in lib/external.ts (genuinely external sites)', () => {
    expect(files.filter((f) => f.text.includes('openBrowserAsync') && f.path !== 'lib/external.ts').map((f) => f.path)).toEqual([]);
  });

  it('opens privacy, terms, imprint, disclaimer and account deletion as app screens, never as website links', () => {
    const legalWeb = /legalUrl\(|siteUrl\([^)]*['"](privacy|terms|imprint|accountDeletion)['"]|openExternal\([^)]*(datenschutz|privacy|agb|terms|impressum|imprint|disclaimer|delete-account|konto-loeschen)/;
    expect(files.filter((f) => f.path !== 'i18n/links.ts' && legalWeb.test(f.text)).map((f) => f.path)).toEqual([]);
  });

  it('has a native screen for every legal page', () => {
    expect(files.some((f) => f.path === 'app/legal/[page].tsx')).toBe(true);
  });

  it('never embeds a WebView', () => {
    expect(files.filter((f) => /react-native-webview|<WebView\b/.test(f.text)).map((f) => f.path)).toEqual([]);
  });
});
