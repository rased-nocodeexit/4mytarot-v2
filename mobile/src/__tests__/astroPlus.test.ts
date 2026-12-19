import { profileSigns, signOrigin } from '@/features/astroProfile/calc';
import { annualEnergy, areaPath, cardEnergyScore, chartPoints, energyBand, signAtPoint, smoothPath, wheelPoint, wheelSegmentPath } from '@/lib/chartLogic';
import { horoscopeCacheKey, personalFitsSign, personalTypeFor, weekKey } from '@/lib/horoscopeView';

describe('horoscope screen rules', () => {
  const now = new Date(2026, 11, 17, 10, 0); // Thursday

  it('keys the device copy by period, or by area and day', () => {
    expect(horoscopeCacheKey('de', 'aries', 'day', null, null, now)).toBe('horoscope.de.aries.day.2026-12-17');
    expect(horoscopeCacheKey('de', 'aries', 'week', null, null, now)).toBe('horoscope.de.aries.week.2026-12-14');
    expect(horoscopeCacheKey('de', 'aries', 'year', 2027, null, now)).toBe('horoscope.de.aries.year.2027');
    expect(horoscopeCacheKey('de', 'aries', 'day', null, 'love', now)).toBe('horoscope.de.aries.area-love.2026-12-17');
    // The area copy never collides with the general one, whatever period was selected before.
    expect(horoscopeCacheKey('de', 'aries', 'week', null, 'health', now)).toBe('horoscope.de.aries.area-health.2026-12-17');
    expect(weekKey(new Date(2026, 11, 20, 23, 0))).toBe('2026-12-14');
  });

  it('picks the personal text of the website page', () => {
    expect(personalTypeFor('day', null)).toBe('daily-horoscope');
    expect(personalTypeFor('week', null)).toBe('weekly-horoscope');
    expect(personalTypeFor('tomorrow', null)).toBeNull();
    expect(personalTypeFor('month', null)).toBeNull();
    expect(personalTypeFor('year', null)).toBeNull();
    expect(personalTypeFor('week', 'career')).toBe('life-area-horoscope');
  });

  it('shows a stored personal text only for the sign it was written for', () => {
    expect(personalFitsSign('daily-horoscope', 'aries', 'aries')).toBe(true);
    expect(personalFitsSign('daily-horoscope', null, 'aries')).toBe(true);
    expect(personalFitsSign('daily-horoscope', 'leo', 'aries')).toBe(false);
    expect(personalFitsSign('weekly-horoscope', null, 'aries')).toBe(false);
    expect(personalFitsSign('weekly-horoscope', 'aries', 'aries')).toBe(true);
    expect(personalFitsSign('life-area-horoscope', 'leo', 'aries')).toBe(true);
  });
});

describe('signs chosen by hand', () => {
  const none = { date: null, time: null, place: null };

  it('uses the chosen signs without birth data and marks them as chosen', () => {
    const p = profileSigns(null, none, { sun: 'leo', moon: 'pisces', rising: null });
    expect(p).toMatchObject({ sun: 'leo', moon: 'pisces', rising: null, source: 'device', moonApprox: false });
    expect(p.origin).toEqual({ sun: 'chosen', moon: 'chosen', rising: null });
  });

  it('lets a chosen sign win over the calculated one (the website rule)', () => {
    const p = profileSigns(null, { date: '1991-04-12', time: null, place: null }, { sun: 'leo', moon: null, rising: null });
    expect(p.sun).toBe('leo');
    expect(p.origin.sun).toBe('chosen');
    expect(p.origin.moon).toBe('birth');
    expect(p.moonApprox).toBe(true);
  });

  it('counts an override equal to the calculation as calculated (the website stores both)', () => {
    expect(signOrigin('aries', 'aries', 'aries')).toBe('birth');
    expect(signOrigin('aries', null, 'aries')).toBe('birth');
    expect(signOrigin('leo', 'leo', 'aries')).toBe('chosen');
    expect(signOrigin(null, 'leo', null)).toBeNull();
    const account = profileSigns({ sun: 'aries', moon: 'pisces', rising: 'libra' }, { date: '1991-04-12', time: '08:00', place: 'Zürich' }, { sun: 'aries', moon: null, rising: 'libra' });
    expect(account).toMatchObject({ sun: 'aries', source: 'account' });
    expect(account.origin.sun).toBe('birth');
    expect(account.origin.rising).toBe('birth');
    // Without complete birth data a stored rising sign was chosen.
    expect(profileSigns({ sun: 'aries', moon: 'pisces', rising: 'libra' }, none, { sun: 'aries', moon: 'pisces', rising: 'libra' }).origin).toEqual({
      sun: 'chosen',
      moon: 'chosen',
      rising: 'chosen',
    });
  });
});

describe('annual energy chart (website cardEnergyScore)', () => {
  it('scores the cards like the website', () => {
    expect(cardEnergyScore(0, false)).toBe(85); // The Fool
    expect(cardEnergyScore(0, true)).toBe(60);
    expect(cardEnergyScore(13, false)).toBe(35); // Death
    expect(cardEnergyScore(13, true)).toBe(45);
    expect(cardEnergyScore(12, false)).toBe(50);
    expect(cardEnergyScore(2, false)).toBe(70);
    expect(cardEnergyScore(36, false)).toBe(80); // Ace of Cups
    expect(cardEnergyScore(40, false)).toBe(45); // Five of Cups
    expect(cardEnergyScore(52, false)).toBe(35); // Three of Swords
    expect(cardEnergyScore(64, false)).toBe(78); // Ace of Pentacles
    expect(cardEnergyScore(26, true)).toBe(55); // Five of Wands reversed
    expect([80, 75, 60, 59, 45, 44].map(energyBand)).toEqual(['high', 'high', 'balanced', 'reflective', 'reflective', 'deep']);
  });

  it('sorts the months, averages and names the power and rest months', () => {
    const data = annualEnergy(
      [
        { month: 3, cardId: 13, reversed: false },
        { month: 1, cardId: 0, reversed: false },
        { month: 2, cardId: 2, reversed: false },
      ],
      'de',
      2,
    );
    expect(data.months.map((m) => [m.name, m.energy, m.current])).toEqual([
      ['Jan', 85, false],
      ['Feb', 70, true],
      ['Mär', 35, false],
    ]);
    expect(data.average).toBe(63);
    expect(data.high).toEqual(['Jan']);
    expect(data.low).toEqual(['Mär']);
    expect(annualEnergy([], 'en', null).months).toEqual([]);
  });

  it('draws the points inside the padding', () => {
    const pad = { top: 10, right: 10, bottom: 20, left: 30 };
    const pts = chartPoints([100, 0, 50], 240, 130, pad);
    expect(pts).toEqual([
      { x: 30, y: 10 },
      { x: 130, y: 110 },
      { x: 230, y: 60 },
    ]);
    expect(chartPoints([120], 240, 130, pad)).toEqual([{ x: 130, y: 10 }]);
    expect(smoothPath(pts).startsWith('M30,10 C')).toBe(true);
    expect(areaPath(pts, 110).endsWith('L230,110 L30,110 Z')).toBe(true);
    expect(smoothPath([])).toBe('');
  });
});

describe('zodiac wheel geometry', () => {
  it('starts with Aries at the top and runs clockwise', () => {
    expect(wheelSegmentPath(0, 100, 60, 150, 150).startsWith('M 150.000 50.000')).toBe(true);
    const leo = wheelPoint(4, 80, 150, 150);
    expect(leo.x).toBeCloseTo(150 + 80 * Math.cos((45 * Math.PI) / 180));
    expect(leo.y).toBeCloseTo(150 + 80 * Math.sin((45 * Math.PI) / 180));
  });

  it('finds the sign under a touch, on any wheel size', () => {
    // Just right of the top: Aries; just left of the top: Pisces.
    expect(signAtPoint(155, 70, 300)).toBe(0);
    expect(signAtPoint(145, 70, 300)).toBe(11);
    expect(signAtPoint(230, 150, 300)).toBe(3); // 3 o'clock: Cancer starts at 90°
    expect(signAtPoint(77.5, 35, 150)).toBe(0); // the same Aries spot on a half-size wheel
    expect(signAtPoint(150, 150, 300)).toBeNull(); // the centre
    expect(signAtPoint(2, 2, 300)).toBeNull(); // outside the ring
  });
});
