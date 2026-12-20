/**
 * Milestone 5: the printable documents (personal texts, astro profile, compatibility, moon pages,
 * Rauhnächte wish sheet), the tool-page extras of the tools bundle, the quick draw copy, the
 * About / FAQ / Why pages and the complete legal menu.
 */
import { PARTNER_AREA_ENABLED } from '@/config';
import type { MoonMonth } from '@/api/astroTypes';
import type { MoonYear } from '@/api/cosmosTypes';
import type { PersonalRows, PersonalType } from '@/api/personalTypes';
import { PERSONAL_TYPES } from '@/api/personalTypes';
import { bundledTools } from '@/content/tools';
import { LANGS, type Lang } from '@/content/types';
import { astroProfilePdfHtml } from '@/features/astroProfile/pdf';
import { moonMonthPdfHtml, moonYearPdfHtml } from '@/features/astro/pdf';
import { compatPdfHtml } from '@/features/compat/pdf';
import { LEGAL_MENU, legalTitleKey } from '@/features/library/legal';
import { APP_PAGE_IDS, isAppPageId, pageTitleKey } from '@/features/library/pages';
import { personalBlocks, personalPdfHtml } from '@/features/personal/pdf';
import { WISH_COUNT, wishSheetHtml } from '@/features/rauhnaechte/pdf';
import { blockHtml, documentHtml, imageUrl } from '@/features/share/pdfDoc';
import { yearCardFaq } from '@/features/tools/pageText';
import { translate } from '@/i18n/translate';
import type { Params, StringKey } from '@/i18n/types';
import { MAJOR_NUMERALS, fillTemplate, formatList, possibleYearCards, yearCardFacts, yearCardPath } from '@/lib/tarotNumbers';

const content = require('../../assets/content/de.json') as { cards: { id: number; name: string; image: string }[] };
const tr = (lang: Lang) => (key: StringKey, params?: Params) => translate(lang, key, params);
const card = (id: number) => content.cards[id];
const base = { id: 'x', language: 'de', createdAt: '2026-12-14T08:00:00Z', seenAt: null, sunSign: 'aries', moonSign: 'pisces' };

/** One row of every personal type, each text unique so the test can find it in the HTML. */
const ROWS: { [T in PersonalType]: PersonalRows[T] } = {
  'daily-horoscope': { ...base, date: '2026-12-14', theme: 'THEME-DH', opportunities: 'OPP-DH', challenges: 'CH-DH', advice: 'ADV-DH' },
  'weekly-horoscope': { ...base, weekStart: '2026-12-14', theme: 'THEME-WH', opportunities: 'OPP-WH', challenges: 'CH-WH', advice: 'ADV-WH', luckyDays: ['LUCKY-1'], focusAreas: ['FOCUS-1'] },
  'life-area-horoscope': { ...base, date: '2026-12-14', lifeArea: 'career', theme: 'THEME-LA', currentEnergy: 'EN-LA', opportunities: 'OPP-LA', challenges: 'CH-LA', advice: 'ADV-LA' },
  'daily-tarot-astro-fusion': { ...base, date: '2026-12-14', cardId: 17, cardReversed: true, fusionNarrative: 'NARR-F', elementHarmony: 'supportive', energyScore: 72, advice: 'ADV-F', isNewMoon: false, moonPhase: 'full_moon' },
  'morning-impulse': { ...base, date: '2026-12-14', message: 'MSG-MI', focusWord: 'WORD-MI', affirmation: 'AFF-MI' },
  'weekly-energy': {
    ...base,
    weekStart: '2026-12-14',
    overview: 'OV-WE',
    actionDays: ['ACT-1'],
    restDays: ['REST-1'],
    focusArea: 'FA-WE',
    dailyScores: [
      { day: 'Mo', score: 40, label: 'calm' },
      { day: 'Di', score: 90, label: 'strong' },
    ],
    focusCardId: 3,
    focusCardReversed: false,
    focusCardMessage: 'LEIT-WE',
  },
  'weekly-impulse': { ...base, weekStart: '2026-12-14', cardId: 9, cardReversed: false, message: 'MSG-WI', advice: 'ADV-WI', theme: 'love' },
  'monthly-message': { ...base, monthStart: '2026-12-01', focusCardId: 1, focusCardReversed: false, challengeCardId: 16, challengeCardReversed: true, message: 'MSG-MM', focusAdvice: 'FA-MM', challengeAdvice: 'CA-MM', theme: null },
  'monthly-outlook': {
    ...base,
    monthStart: '2026-12-01',
    overview: 'OV-MO',
    keyDates: [{ date: '24.', description: 'KEY-MO' }],
    dailyEnergies: [{ date: '2026-12-01', score: 55, symbol: null, label: 'DAY-MO' }],
    challenges: 'CH-MO',
    opportunities: 'OPP-MO',
    advice: 'ADV-MO',
  },
  'annual-reading': {
    ...base,
    year: 2027,
    cards: [
      { month: 2, cardId: 5, reversed: false },
      { month: 1, cardId: 21, reversed: true },
    ],
    messages: [{ month: 1, impulse: 'JAN-AR' }],
    overallTheme: 'THEME-AR',
    overallAdvice: 'ADV-AR',
  },
  'personal-summary': { ...base, narrative: 'NARR-1\n\nNARR-2', focusPoints: ['FP-1', 'FP-2'], reflectionQuestion: 'Q-PS?' },
};

describe('printable documents (brand frame)', () => {
  it('escapes every text, keeps the language and leaves out empty blocks', () => {
    const html = documentHtml({
      lang: 'fr',
      title: '<script>alert("x")</script>',
      subtitle: "l'été & co",
      badges: ['A<b>', null, ''],
      blocks: [
        { kind: 'text', label: 'L<', text: 'one\n\ntwo' },
        { kind: 'text', label: 'EMPTY', text: '  ' },
        { kind: 'list', items: ['<i>x</i>'], numbered: true },
        { kind: 'table', head: ['', ''], rows: [['a', 'b']] },
        { kind: 'lines', count: 3 },
      ],
      closing: 'Fin',
      footer: '4mytarot.com',
    });
    expect(html).toContain('<html lang="fr">');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(html).toContain('l&#39;été &amp; co');
    expect(html).toContain('A&lt;b&gt;');
    expect(html).toContain('<p>one</p><p>two</p>');
    expect(html).not.toContain('EMPTY');
    expect(html).toContain('<ol class="list"><li>&lt;i&gt;x&lt;/i&gt;</li></ol>');
    // A table whose head cells are all empty has no head row.
    expect(html).not.toContain('<thead>');
    expect(html.match(/class="line"/g)).toHaveLength(3);
    expect(html).toContain('<p class="closing">Fin</p>');
    expect(html).toContain('4mytarot</div>');
  });

  it('uses only website paths and https URLs for images', () => {
    expect(imageUrl('/cards/major-00.jpg')).toMatch(/^https?:\/\/.+\/cards\/major-00\.jpg$/);
    expect(imageUrl('https://cdn.example/x.jpg')).toBe('https://cdn.example/x.jpg');
    expect(imageUrl('//evil.example/x.jpg')).toBeNull();
    expect(imageUrl('javascript:alert(1)')).toBeNull();
    expect(blockHtml({ kind: 'cards', cards: [{ name: 'N', image: 'javascript:x', reversed: true }] }, 'rev')).not.toContain('<img');
    expect(blockHtml({ kind: 'cards', cards: [{ name: 'N', image: '/cards/a.jpg', reversed: true }] }, 'rev')).toContain('rotate(180deg)');
  });
});

describe('PDF of every personal text', () => {
  it.each(PERSONAL_TYPES)('%s: title, period, signs, every section of the screen, closing', (type) => {
    const t = tr('de');
    const row = ROWS[type];
    const html = personalPdfHtml(type, row, { lang: 'de', t, card });
    expect(html).toContain('<html lang="de">');
    // Every text of the row is in the document.
    const texts = JSON.stringify(row).match(/[A-Z]+-[A-Z0-9]+\??/g) ?? [];
    expect(texts.length).toBeGreaterThan(0);
    for (const text of texts) expect(html).toContain(text);
    if (type !== 'personal-summary' && type !== 'annual-reading') expect(html).toContain('Widder');
    expect(html).toContain(t('extras.pdf.noReplacement'));
  });

  it('names the cards with their images, the reversed ones turned, the months in order', () => {
    const t = tr('en');
    const html = personalPdfHtml('annual-reading', ROWS['annual-reading'], { lang: 'en', t, card });
    expect(html).toContain('Annual Reading 2027');
    expect(html.indexOf('January')).toBeLessThan(html.indexOf('February'));
    expect(html).toContain(card(21).name);
    expect(html).toContain(card(21).image);
    expect(html).toContain('rotate(180deg)');
    const fusion = personalPdfHtml('daily-tarot-astro-fusion', ROWS['daily-tarot-astro-fusion'], { lang: 'en', t, card });
    expect(fusion).toContain('72%');
    expect(fusion).toContain(t('extras.pdf.closing.dailyFusion'));
    expect(personalBlocks('weekly-energy', ROWS['weekly-energy'], { lang: 'en', t, card }).find((b) => b.kind === 'facts')).toMatchObject({
      items: [{ value: '90' }, { value: '65' }, { value: '40' }],
    });
  });

  it('has the closing line of the website PDF in every language', () => {
    for (const lang of LANGS) {
      const html = personalPdfHtml('morning-impulse', ROWS['morning-impulse'], { lang, t: tr(lang), card });
      expect(html).toContain(translate(lang, 'extras.pdf.closing.morningImpulse').replace(/'/g, '&#39;'));
    }
  });
});

describe('PDF of the astro profile, the compatibility result and the moon pages', () => {
  it('prints the astro analysis with signs, elements, strengths, shadows and growth tips', () => {
    const t = tr('de');
    const html = astroProfilePdfHtml({
      lang: 'de',
      t,
      sun: 'leo',
      moon: 'cancer',
      rising: 'virgo',
      analysis: {
        personalityAnalysis: 'PERS',
        strengths: [{ title: 'S1', description: 'SD1' }],
        weaknesses: [{ title: 'W1', description: 'WD1', growth: 'G1' }],
        careerGuidance: 'CAREER',
        relationshipInsights: 'REL',
      },
    });
    for (const s of ['PERS', 'S1: SD1', 'W1: WD1', 'G1', 'CAREER', 'REL', 'Löwe', 'Krebs', 'Jungfrau', t('extras.pdf.astroTitle'), t('extras.pdf.astroDisclaimer'), '50%']) expect(html).toContain(s);
  });

  it('prints a compatibility result with people, scores and texts', () => {
    const html = compatPdfHtml({
      lang: 'en',
      t: tr('en'),
      title: 'Zodiac comparison',
      people: ['Aries & Leo'],
      overall: { label: 'Overall', value: 86.4, dynamics: 'Fire meets fire', rating: 'Excellent' },
      scores: [{ label: 'Detailed', items: [{ label: 'Love', value: 90 }] }],
      texts: [{ label: 'Tip', text: 'TIP', quote: true }],
    });
    for (const s of ['Aries &amp; Leo', '86%', 'Fire meets fire', 'Excellent', 'Love', '90%', 'TIP', translate('en', 'extras.pdf.compatFooter')]) expect(html).toContain(s);
  });

  it('prints a month of the moon calendar and the moon year', () => {
    const t = tr('en');
    const month = {
      lang: 'en',
      year: 2026,
      month: 12,
      monthName: 'December',
      days: [
        { date: '2026-12-01', phaseName: 'Waxing', signName: 'Leo', illumination: 80, ingress: { signName: 'Virgo', time: '2026-12-01T10:00:00Z' }, void: null },
      ],
      mainPhases: [{ title: 'Full moon in Gemini', time: '2026-12-24T01:28:00Z', question: 'What is complete?' }],
      retrogrades: [{ planetName: 'Mercury', note: 'NOTE', start: { time: '2026-12-01T00:00:00Z' }, end: { time: '2026-12-20T00:00:00Z' } }],
    } as unknown as MoonMonth;
    const html = moonMonthPdfHtml(month, { lang: 'en', t });
    for (const s of ['December 2026', 'Full moon in Gemini', 'What is complete?', 'Waxing · Leo', '80 % lit', 'enters Virgo', 'Mercury', 'NOTE']) expect(html).toContain(s);

    const year = {
      year: 2027,
      fullMoons: [{ date: '2027-01-22', time: '2027-01-22T12:00:00Z', zone: 'CET', signName: 'Leo', supermoon: true, blueMoon: false, lunarEclipse: null }],
      newMoons: [{ time: '2027-01-07T12:00:00Z', signName: 'Capricorn' }],
      lunarEclipses: [],
      solarEclipses: [],
      retrogrades: [],
      copy: {
        fullMoon: { supermoon: 'Supermoon', blueMoon: 'Blue moon' },
        year: { title: 'Moon calendar', intro: 'INTRO', fullTitle: 'FULL', fullIntro: '', newTitle: 'NEW', newIntro: '', eclipsesTitle: 'ECL', eclipsesIntro: '', lunarTitle: 'L', solarTitle: 'S', methodTitle: 'METHOD', methodText: 'MT' },
        retrogrades: { title: 'RETRO', none: 'NONE', th: {}, stationRetrograde: 'R', stationDirect: 'D' },
        timeNote: 'ZURICH',
      },
    } as unknown as MoonYear;
    const y = moonYearPdfHtml(year, { lang: 'en', t });
    for (const s of ['INTRO', 'FULL', 'Supermoon', 'Leo', 'NEW', 'Capricorn', 'RETRO', 'NONE', 'METHOD', 'ZURICH', '2027']) expect(y).toContain(s);
  });

  it('prints the Rauhnächte wish sheet with thirteen lines', () => {
    const r = bundledTools('de').rauhnaechte!;
    expect(r.guide.wishes.printButton).toBeTruthy();
    const html = wishSheetHtml(r.guide.wishes, 'de', 'FOOT');
    expect(html).toContain(r.guide.wishes.sheetTitle);
    expect(html.match(/class="line"/g)).toHaveLength(WISH_COUNT);
  });
});

describe('tool pages from the tools bundle (Milestone 5)', () => {
  it.each(LANGS)('has the tables, lists, FAQs and the quick draw copy in %s', (lang) => {
    const tools = bundledTools(lang);
    expect(tools.yesNo.table?.title).toBeTruthy();
    expect(tools.yesNo.faq?.items.length).toBeGreaterThan(1);
    expect(tools.love.faq?.items.length).toBeGreaterThan(1);
    expect(tools.birthCard.table?.rows).toHaveLength(21);
    expect(tools.birthCard.list?.title).toBeTruthy();
    expect(tools.birthCard.faq?.items.length).toBeGreaterThan(1);
    expect(tools.yearCard.list?.heading).toContain('{card}');
    expect(tools.yearCard.faq?.items.length).toBeGreaterThan(1);
    expect(tools.quickDraw?.pick).toContain('{position}');
    // The year-card FAQ is filled for the year shown: no placeholder is left.
    for (const f of yearCardFaq(tools, 2027, lang)) expect(`${f.question} ${f.answer}`).not.toMatch(/\{\w+\}/);
  });

  it('computes the cards a year can give like the website (possibleYearCards)', () => {
    const cards = possibleYearCards(2027);
    expect([...cards.values()].flat().sort((a, b) => a - b)).toEqual(Array.from({ length: 42 }, (_, i) => i + 2));
    // 14 March 2027: 14 + 3 + 2027 = 2044 → 10 (the worked example).
    expect([...cards.entries()].find(([, sums]) => sums.includes(17))?.[0]).toBe(10);
    const facts = yearCardFacts(2027, bundledTools('en').names, 'en');
    expect(facts).toMatchObject({ year: 2027, steps: '14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10', card: 'Wheel of Fortune', count: cards.size, min: 2029, max: 2070 });
    expect(formatList(['a', 'b', 'c'], 'en', 'disjunction')).toBe('a, b, or c');
    expect(fillTemplate('{year} {x}', { year: 1 })).toBe('1 {x}');
  });
});

describe('year card result and yes/no reasons (seo/year-card-yesno)', () => {
  it.each(LANGS)('has questions, an example and the method section for every year card in %s', (lang) => {
    const r = bundledTools(lang).yearCard.reflection;
    expect(r).toBeDefined();
    expect(r!.cards.map((c) => c.id)).toEqual(Array.from({ length: 22 }, (_, i) => i));
    for (const c of r!.cards) {
      expect(c.questions.length).toBeGreaterThanOrEqual(2);
      expect(c.questions.length).toBeLessThanOrEqual(3);
      expect(c.example).toBeTruthy();
    }
    const texts = [r!.labels.path, r!.labels.questions, r!.labels.example, r!.method.title, ...r!.method.ours, r!.method.note, ...r!.method.differ.flatMap((d) => [d.title, d.text])];
    for (const text of texts) expect(text).not.toMatch(/[{}]/);
    expect(r!.method.differ[0]?.text).toContain('14 + 3 + 2027 = 2044');
  });

  it.each(LANGS)('gives every one of the 78 cards its own yes/no reason in %s', (lang) => {
    const texts = bundledTools(lang).yesNo.cards.map((c) => c.text);
    expect(new Set(texts).size).toBe(78);
  });

  it('writes the path from birthday to card like the website', () => {
    expect(yearCardPath(14, 3, 2027, 'Wheel of Fortune')).toBe('14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10 → Wheel of Fortune (X)');
    expect(yearCardPath(10, 10, 2, 'The Fool')).toBe('10 + 10 + 2 = 22 → The Fool (0)');
    expect(yearCardPath(31, 2, 2027, 'x')).toBe('');
    expect([MAJOR_NUMERALS[8], MAJOR_NUMERALS[11]]).toEqual(['VIII', 'XI']);
  });
});

describe('pages and legal menu', () => {
  it('lists About, FAQ and Why 4mytarot with the website nav labels', () => {
    expect(APP_PAGE_IDS).toEqual(['about', 'faq', 'why-us']);
    expect(isAppPageId('faq')).toBe(true);
    expect(isAppPageId('imprint')).toBe(false);
    expect(translate('de', pageTitleKey('why-us'))).toBe('Warum 4mytarot.com');
    expect(translate('en', pageTitleKey('about'))).toBe('About Us');
  });

  it.each(LANGS)('shows every legal page in the menu with its own title in %s', (lang) => {
    expect(LEGAL_MENU).toEqual(expect.arrayContaining(['ads-disclaimer']));
    // The affiliate terms only with the partner area on (EXPO_PUBLIC_PARTNER_AREA, off by default).
    expect(LEGAL_MENU.includes('affiliate-terms')).toBe(PARTNER_AREA_ENABLED);
    const titles = LEGAL_MENU.map((p) => translate(lang, legalTitleKey(p)));
    expect(new Set(titles).size).toBe(LEGAL_MENU.length);
    for (const title of titles) expect(title).not.toMatch(/^[a-z]+\.[a-zA-Z.]+$/);
  });
});
