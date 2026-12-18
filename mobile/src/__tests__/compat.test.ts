import type { ChineseYearText } from '@/api/astroTypes';
import type { CompatBundle } from '@/api/compatTypes';
import { animalOfYear, bornBeforeNewYear, chineseYearOf, visibleYearText, zurichDay, type ChineseYearRow } from '@/lib/chinese';
import { cellLabel, compatSharePayload, findChinese, findMoon, findSun, isoFromParts, moonView, normalizeTime, ratingFor, ratingRanges, tipView } from '@/lib/compat';

const ratingMin = { veryGood: 80, good: 65 };

const texts: Record<string, string> = {
  'zodiacComparison.table.range.veryGood': 'ab {min} %',
  'zodiacComparison.table.range.good': '{min}–{max} %',
  'zodiacComparison.table.range.challenging': 'unter {max} %',
  'zodiacComparison.table.cell': '{first} und {second}: {rating}, {score} %. Vergleich öffnen',
  'zodiacComparison.table.sameSign': '{first} und {second}: {rating}, {score} %',
  'zodiacComparison.table.rating.veryGood': 'sehr gut',
  'zodiac.compatibility.tips.aries_leo': 'Zwei Feuerzeichen, die gemeinsam leuchten!',
  'moonCompatibility.dynamics.harmonious': 'Harmonische Seelenverbindung',
  'moonCompatibility.elementInfluence.fire': 'Leidenschaftliche, spontane Emotionen',
  'moonCompatibility.insight.harmonious': 'Eure Mondzeichen harmonieren wunderbar.',
};

const sunScores = { overall: 92, love: 90, communication: 88, trust: 91, values: 89 };
const bundle: Pick<CompatBundle, 'sun' | 'moon' | 'chineseTable' | 'texts' | 'ratingMin'> = {
  ratingMin,
  texts,
  sun: [
    { a: 'aries', b: 'leo', scores: sunScores, dynamics: 'harmonious', rating: 'veryGood', tip: 'zodiac.compatibility.tips.aries_leo' },
    { a: 'leo', b: 'aries', scores: sunScores, dynamics: 'harmonious', rating: 'veryGood', tip: 'zodiac.compatibility.tips.aries_leo' },
    { a: 'aries', b: 'taurus', scores: { overall: 53, love: 49, communication: 54, trust: 60, values: 48 }, dynamics: 'challenging', rating: 'challenging', tip: null },
  ],
  moon: [
    { a: 'aries', b: 'leo', scores: { overall: 90, emotional: 94, intuition: 82, comfort: 80 }, dynamics: 'harmonious', dynamicsKey: 'moonCompatibility.dynamics.harmonious' },
  ],
  chineseTable: [
    { a: 'rat', b: 'ox', scores: { overall: 88, love: 90, friendship: 85, business: 86, communication: 84 }, dynamics: 'harmonious', trineGroup: false },
    { a: 'ox', b: 'rat', scores: { overall: 86, love: 88, friendship: 83, business: 85, communication: 82 }, dynamics: 'harmonious', trineGroup: false },
  ],
};

describe('compatibility display', () => {
  it('classifies scores with the website bands', () => {
    expect(ratingFor(80, ratingMin)).toBe('veryGood');
    expect(ratingFor(79, ratingMin)).toBe('good');
    expect(ratingFor(65, ratingMin)).toBe('good');
    expect(ratingFor(64, ratingMin)).toBe('challenging');
    expect(ratingFor(0, ratingMin)).toBe('challenging');
  });

  it('fills the legend ranges from the bundle templates', () => {
    expect(ratingRanges(bundle)).toEqual({ veryGood: 'ab 80 %', good: '65–79 %', challenging: 'unter 65 %' });
  });

  it('finds sun and moon pairs in either order, Chinese pairs only in order', () => {
    expect(findSun(bundle, 'leo', 'aries')?.scores.overall).toBe(92);
    expect(findSun(bundle, 'taurus', 'aries')?.dynamics).toBe('challenging');
    expect(findMoon(bundle, 'leo', 'aries')?.scores.overall).toBe(90);
    expect(findChinese(bundle, 'rat', 'ox')?.scores.overall).toBe(88);
    expect(findChinese(bundle, 'ox', 'rat')?.scores.overall).toBe(86);
    expect(findChinese(bundle, 'rat', 'tiger')).toBeNull();
  });

  it('shows the relationship tip only to premium members', () => {
    const pair = findSun(bundle, 'aries', 'leo')!;
    expect(tipView(pair, texts, true)).toEqual({ kind: 'tip', text: 'Zwei Feuerzeichen, die gemeinsam leuchten!' });
    expect(tipView(pair, texts, false)).toEqual({ kind: 'teaser' });
    expect(tipView(findSun(bundle, 'aries', 'taurus')!, texts, false)).toEqual({ kind: 'none' });
  });

  it('gives the moon layer overall and dynamics free, details with premium', () => {
    const pair = findMoon(bundle, 'aries', 'leo')!;
    const free = moonView(pair, texts, false, () => 'fire');
    expect(free).toEqual({ overall: 90, dynamics: 'Harmonische Seelenverbindung', details: null });
    const paid = moonView(pair, texts, true, () => 'fire');
    expect(paid.details).toEqual({
      scores: pair.scores,
      elementInfluence: 'Leidenschaftliche, spontane Emotionen',
      insight: 'Eure Mondzeichen harmonieren wunderbar.',
    });
  });

  it('labels table cells for screen readers', () => {
    expect(cellLabel(bundle, 'Widder', 'Löwe', 'veryGood', 92)).toBe('Widder und Löwe: sehr gut, 92 %. Vergleich öffnen');
    expect(cellLabel(bundle, 'Widder', 'Widder', 'veryGood', 90)).toBe('Widder und Widder: sehr gut, 90 %');
  });

  it('checks dates and times of the analysis form', () => {
    const now = new Date(2026, 11, 18);
    expect(isoFromParts('15', '6', '1990', now)).toBe('1990-06-15');
    expect(isoFromParts('31', '2', '1990', now)).toBeNull();
    expect(isoFromParts('1', '1', '1899', now)).toBeNull();
    expect(isoFromParts('19', '12', '2026', now)).toBeNull();
    expect(isoFromParts('', '1', '1990', now)).toBeNull();
    expect(normalizeTime('')).toBeNull();
    expect(normalizeTime('9:05')).toBe('09:05');
    expect(normalizeTime('14.30')).toBe('14:30');
    expect(normalizeTime('24:00')).toBeUndefined();
    expect(normalizeTime('abc')).toBeUndefined();
  });

  it('builds the share payload with the website link on its own line', () => {
    const payload = compatSharePayload({ title: 'Ost-West Kompatibilitätsanalyse', first: 'Lena', second: 'Jonas', score: 68.4, url: 'https://4mytarot.com/de/kompatibilitaet-analyse/' });
    expect(payload).toEqual({
      title: 'Ost-West Kompatibilitätsanalyse',
      message: 'Ost-West Kompatibilitätsanalyse: Lena & Jonas – 68 %\nhttps://4mytarot.com/de/kompatibilitaet-analyse/',
      url: 'https://4mytarot.com/de/kompatibilitaet-analyse/',
    });
  });
});

describe('Chinese zodiac', () => {
  const years: ChineseYearRow[] = [
    { year: 1989, sign: 'snake', element: 'earth', yinYang: 'yin', start: '1989-02-06', end: '1990-01-26' },
    { year: 1990, sign: 'horse', element: 'metal', yinYang: 'yang', start: '1990-01-27', end: '1991-02-14' },
    { year: 2027, sign: 'goat', element: 'fire', yinYang: 'yin', start: '2027-02-06', end: '2028-01-25' },
  ];

  it('finds the animal by the Chinese New Year boundaries', () => {
    expect(chineseYearOf('1990-01-26', years)?.sign).toBe('snake');
    expect(chineseYearOf('1990-01-27', years)?.sign).toBe('horse');
    expect(chineseYearOf('1991-02-14', years)?.sign).toBe('horse');
    expect(chineseYearOf('2027-02-05', years)).toBeNull();
    expect(chineseYearOf('2027-02-06', years)?.sign).toBe('goat');
    expect(chineseYearOf('1920-05-01', years)).toBeNull();
  });

  it('knows when a date falls before that year’s New Year', () => {
    const row = chineseYearOf('1990-01-20', years)!;
    expect(row.year).toBe(1989);
    expect(bornBeforeNewYear('1990-01-20', row)).toBe(true);
    expect(bornBeforeNewYear('1990-06-15', chineseYearOf('1990-06-15', years)!)).toBe(false);
  });

  it('gives the animal of a Gregorian year (birth-year quiz)', () => {
    expect(animalOfYear(1900)).toBe('rat');
    expect(animalOfYear(1990)).toBe('horse');
    expect(animalOfYear(2027)).toBe('goat');
    expect(animalOfYear(1985)).toBe('ox');
  });

  it('shows a year text only inside its window (inclusive)', () => {
    const text = { year: 2027, showFrom: '2026-11-01', showUntil: '2027-10-31' } as ChineseYearText;
    expect(visibleYearText([text], '2026-10-31')).toBeNull();
    expect(visibleYearText([text], '2026-11-01')).toBe(text);
    expect(visibleYearText([text], '2027-10-31')).toBe(text);
    expect(visibleYearText([text], '2027-11-01')).toBeNull();
    expect(visibleYearText(undefined, '2027-01-01')).toBeNull();
  });

  it('uses the Zurich calendar day', () => {
    // 23:30 UTC on 31 December is already 1 January in Zurich.
    expect(zurichDay(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
  });
});
