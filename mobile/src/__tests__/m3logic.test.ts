import { bundledTools, validateTools } from '@/content/tools';
import { initialContent } from '@/content/store';
import { LANGS } from '@/content/types';
import { moonAt, parseDate, phaseOf, signElement, sunSign } from '@/lib/astro';
import { computeInsights, computeStreak, shiftMonth, suitOf, toInsightReadings } from '@/lib/insights';
import { filterCards, fold } from '@/lib/lexicon';
import { drawUpright, pickVariant } from '@/lib/tools';
import { routeForUrl } from '@/notifications/links';
import { birthCards, birthCardSteps, daysInMonth, defaultYearCardYear, universalYearCard, yearCard, yearCardSteps } from '@/lib/tarotNumbers';

describe('birth cards (offline, as on the website)', () => {
  it('follows the worked examples', () => {
    // 14 + 3 + 1985 = 2002 → 4: The Emperor, single-digit = both cards.
    expect(birthCards(14, 3, 1985)).toMatchObject({ total: 2002, number: 4, personality: 4, soul: 4, middle: null, steps: [2002, 4] });
    expect(birthCardSteps(14, 3, 1985)).toBe('14 + 3 + 1985 = 2002 → 2 + 0 + 0 + 2 = 4');
  });

  it('gives The Sun with the Wheel and The Magician for 19', () => {
    // 1 + 1 + 1988 = 1990 → 19 → 10 → 1
    expect(birthCards(1, 1, 1988)).toMatchObject({ number: 19, personality: 19, soul: 1, middle: 10, steps: [1990, 19, 10, 1] });
  });

  it('maps 22 to The Fool and its soul card to 4', () => {
    // 1 + 1 + 1991 = 1993 → 1 + 9 + 9 + 3 = 22
    const cards = birthCards(1, 1, 1991)!;
    expect(cards).toMatchObject({ number: 22, personality: 0, soul: 4, middle: null });
  });

  it('keeps two-digit numbers up to 22 and reduces them once for the soul card', () => {
    // 9 + 9 + 1999 = 2017 → 10 → 1
    expect(birthCards(9, 9, 1999)).toMatchObject({ number: 10, personality: 10, soul: 1, middle: null, steps: [2017, 10, 1] });
  });

  it('refuses dates that do not exist', () => {
    expect(birthCards(29, 2, 2023)).toBeNull();
    expect(birthCards(31, 4, 1990)).toBeNull();
    expect(birthCards(29, 2, 2024)).not.toBeNull();
    expect(daysInMonth(2, 2024)).toBe(29);
    expect(daysInMonth(2, 1900)).toBe(28);
  });
});

describe('year card (offline)', () => {
  it('adds the birthday to the year and reduces to ≤ 22', () => {
    // 14 + 3 + 2027 = 2044 → 10
    expect(yearCard(14, 3, 2027)).toBe(10);
    expect(yearCardSteps(14, 3, 2027)).toBe('14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10');
  });

  it('accepts 29 February in any year and maps 22 to The Fool', () => {
    expect(yearCard(29, 2, 2027)).not.toBeNull();
    // 1 + 1 + 1991 = 1993 → 22 → The Fool
    expect(yearCard(1, 1, 1991)).toBe(0);
    expect(yearCard(31, 2, 2027)).toBeNull();
  });

  it('has the universal year card and the default year', () => {
    expect(universalYearCard(2027)).toBe(11);
    expect(defaultYearCardYear(new Date(2026, 9, 1))).toBe(2027);
    expect(defaultYearCardYear(new Date(2026, 8, 30))).toBe(2026);
  });
});

describe('astro (offline)', () => {
  it('finds the sun sign of a birth date', () => {
    expect(sunSign('1985-03-14')).toBe('pisces');
    expect(sunSign('1990-07-30')).toBe('leo');
    expect(sunSign('2000-01-01')).toBe('capricorn');
    expect(sunSign('2001-02-30')).toBeNull();
    expect(sunSign(null)).toBeNull();
    expect(parseDate('1990-13-01')).toBeNull();
    expect(signElement('leo')).toBe('fire');
    expect(signElement('pisces')).toBe('water');
  });

  it('knows the phase of the Moon', () => {
    // Full moon 2026-12-24 01:28 UTC, new moon 2026-12-09 00:52 UTC (astronomy tables).
    expect(moonAt(new Date('2026-12-24T01:00:00Z'))).toMatchObject({ phase: 'fullMoon' });
    expect(moonAt(new Date('2026-12-24T01:00:00Z')).illumination).toBeGreaterThan(97);
    expect(moonAt(new Date('2026-12-09T01:00:00Z'))).toMatchObject({ phase: 'newMoon' });
    expect(moonAt(new Date('2026-12-14T12:00:00Z')).phase).toBe('waxingCrescent');
    expect(phaseOf(200)).toBe('waningGibbous');
    expect(phaseOf(359)).toBe('newMoon');
  });
});

describe('insights computed on the device', () => {
  const readings = toInsightReadings([
    { createdAt: new Date(2026, 11, 3, 10).toISOString(), topic: 'love', layout: 'threeCard', cards: [{ cardId: 0, reversed: false }, { cardId: 40, reversed: true }, { cardId: 0, reversed: true }] },
    { createdAt: new Date(2026, 11, 5, 10).toISOString(), topic: 'love', layout: 'single', cards: [{ cardId: 60, reversed: false }] },
    { createdAt: new Date(2026, 10, 20, 10).toISOString(), topic: 'career', layout: 'single', cards: [{ cardId: 70, reversed: false }] },
    { createdAt: 'broken', topic: null, layout: 'x', cards: [] },
  ]);
  const daily = [
    { day: '2026-12-15', cardId: 0, reversed: false },
    { day: '2026-12-16', cardId: 23, reversed: false },
    { day: '2026-12-17', cardId: 37, reversed: true },
    { day: '2026-11-30', cardId: 5, reversed: false },
  ];

  it('counts the month: cards, suits, shares, recurring cards, topics, spreads', () => {
    const i = computeInsights(readings, daily, { month: '2026-12', today: '2026-12-17' });
    expect(i.readings).toBe(2);
    expect(i.dailyCards).toBe(3);
    expect(i.totalCards).toBe(7);
    expect(i.activeDays).toBe(5);
    expect(i.suits).toEqual({ major: 3, wands: 1, cups: 2, swords: 1, pentacles: 0 });
    expect(i.topCards[0]).toEqual({ cardId: 0, count: 3, reversed: 1 });
    expect(i.recurringCards.map((c) => c.cardId)).toEqual([0]);
    expect(i.majorShare).toBe(0.429);
    expect(i.reversedShare).toBe(0.429);
    expect(i.topics).toEqual([{ topic: 'love', count: 2 }]);
    expect(i.layouts).toEqual([
      { layout: 'single', count: 1 },
      { layout: 'threeCard', count: 1 },
    ]);
    expect(i.streak).toEqual({ current: 3, best: 3, drawnToday: true });
    expect(i.months).toEqual(['2026-12', '2026-11']);
    expect(i.allTime).toMatchObject({ readings: 3, dailyCards: 4, totalCards: 9 });
  });

  it('is empty but valid for a month without data', () => {
    const i = computeInsights([], [], { month: '2027-01', today: '2027-01-02' });
    expect(i).toMatchObject({ readings: 0, totalCards: 0, majorShare: 0, reversedShare: 0, topCards: [], months: ['2027-01'] });
  });

  it('keeps a streak while today is still open, and resets after a gap', () => {
    expect(computeStreak(['2026-12-15', '2026-12-16'], '2026-12-17')).toEqual({ current: 2, best: 2, drawnToday: false });
    expect(computeStreak(['2026-12-10', '2026-12-16'], '2026-12-18')).toEqual({ current: 0, best: 1, drawnToday: false });
  });

  it('knows suits and months', () => {
    expect([0, 21, 22, 35, 36, 50, 64, 77, 78].map(suitOf)).toEqual(['major', 'major', 'wands', 'wands', 'cups', 'swords', 'pentacles', 'pentacles', null]);
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });
});

describe('documented test vectors (docs/app/API.md)', () => {
  it('birth cards', () => {
    expect(birthCards(14, 3, 1985)).toMatchObject({ personality: 4, soul: 4 });
    expect(birthCards(6, 5, 1969)).toMatchObject({ total: 1980, number: 18, personality: 18, soul: 9, steps: [1980, 18, 9] });
    expect(birthCards(1, 1, 1997)).toMatchObject({ total: 1999, number: 10, personality: 10, soul: 1, steps: [1999, 28, 10, 1] });
    expect(birthCards(1, 1, 1988)).toMatchObject({ number: 19, middle: 10, soul: 1 });
    expect(birthCards(1, 1, 1991)).toMatchObject({ number: 22, personality: 0, soul: 4 });
  });

  it('year cards', () => {
    expect(yearCard(14, 3, 2027)).toBe(10);
    expect(yearCard(29, 2, 2027)).toBe(15);
    expect(yearCard(1, 1, 1991)).toBe(0);
  });
});

describe('card tools (offline)', () => {
  it('draws distinct upright cards from all 78', () => {
    let seed = 1;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 200; i++) {
      const three = drawUpright(3, random);
      expect(new Set(three).size).toBe(3);
      three.forEach((id) => expect(id >= 0 && id < 78).toBe(true));
    }
    expect(drawUpright(1, () => 0.9999)).toEqual([77]);
    expect(pickVariant(['a', 'b'], () => 0.99)).toBe('b');
    expect(pickVariant([], Math.random)).toBeNull();
  });

  it.each(LANGS)('ships a valid tools bundle for %s', (lang) => {
    const tools = bundledTools(lang);
    expect(tools.yesNo.cards.map((c) => c.id)).toEqual(Array.from({ length: 78 }, (_, i) => i));
    expect(tools.birthCard.cards).toHaveLength(22);
    expect(tools.yearCard.copy.result).toContain('{year}');
    expect(tools.love.cards.every((c) => c.texts.length > 0)).toBe(true);
    expect(validateTools({ ...tools, lang: 'xx' }, lang)).toBeNull();
    expect(validateTools({ ...tools, schema: 2 }, lang)).toBeNull();
  });
});

describe('lexicon search', () => {
  const cards = initialContent('tr').cards;
  it('finds cards by name or keyword, accent- and case-insensitive, with a suit filter', () => {
    expect(filterCards(cards, '', null, 'tr')).toHaveLength(78);
    expect(filterCards(cards, '', 'cups', 'tr')).toHaveLength(14);
    expect(filterCards(cards, '', 'major', 'tr')).toHaveLength(22);
    expect(filterCards(cards, 'kule', null, 'tr').map((c) => c.id)).toContain(16);
    expect(filterCards(cards, 'KULE', 'cups', 'tr')).toHaveLength(0);
    expect(fold('Aşık İçin', 'tr')).toBe('asik icin');
  });
});

describe('deep links', () => {
  it('routes horoscope, moon, card and the other paths', () => {
    expect(routeForUrl('fourmytarot://horoscope/leo')).toBe('/horoscope/leo');
    expect(routeForUrl('4mytarot://horoscope/dragon')).toBeNull();
    expect(routeForUrl('fourmytarot://moon')).toBe('/moon');
    expect(routeForUrl('fourmytarot://card/16')).toBe('/card/16');
    expect(routeForUrl('fourmytarot://card/78')).toBeNull();
    expect(routeForUrl('fourmytarot://card/x')).toBeNull();
    expect(routeForUrl('4mytarot://spreads')).toBe('/draw');
    expect(routeForUrl('fourmytarot://insights')).toBe('/insights');
    expect(routeForUrl('fourmytarot://moon/extra')).toBeNull();
  });
});
