import { moonSignOf, SIGNS } from '@/lib/astro';
import { daysBetween, horoscopeYears, moonSignList, nextFullMoon, retrogradesNow, zurichTime, zurichToday } from '@/lib/cosmos';

const moons = [
  { date: '2026-11-24', time: '2026-11-24T14:53:00Z' },
  { date: '2026-12-24', time: '2026-12-24T01:28:45Z' },
  { date: '2027-01-22', time: '2027-01-22T13:17:00Z' },
];

describe('full moon countdown', () => {
  it('counts calendar days between Zurich days', () => {
    expect(daysBetween('2026-12-17', '2026-12-24')).toBe(7);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2); // across the DST switch
  });

  it('picks the first full moon from today, with today / tomorrow / days', () => {
    expect(nextFullMoon(moons, '2026-12-17')).toEqual({ moon: moons[1], countdown: { kind: 'days', count: 7 } });
    expect(nextFullMoon(moons, '2026-12-23')?.countdown).toEqual({ kind: 'tomorrow' });
    expect(nextFullMoon(moons, '2026-12-24')?.countdown).toEqual({ kind: 'today' });
    expect(nextFullMoon(moons, '2026-12-25')?.moon.date).toBe('2027-01-22');
    expect(nextFullMoon(moons, '2027-02-01')).toBeNull();
  });

  it('formats times in Zurich whatever the device zone', () => {
    expect(zurichTime('2026-12-24T01:28:45Z', 'de')).toBe('02:28');
    expect(zurichTime('2027-07-01T10:00:00Z', 'de')).toBe('12:00');
    expect(zurichToday(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
  });
});

describe('yearly horoscope picker', () => {
  it('offers last year, this year and next year', () => {
    expect(horoscopeYears(2026)).toEqual([2025, 2026, 2027]);
  });
});

describe('retrogrades now', () => {
  const list = [
    { planet: 'mercury', start: { time: '2026-11-09T07:00:00Z' }, end: { time: '2026-11-29T19:00:00Z' } },
    { planet: 'uranus', start: { time: '2026-09-10T18:40:43Z' }, end: { time: '2027-02-08T12:23:10Z' } },
    { planet: 'mars', start: { time: '2027-01-10T00:00:00Z' }, end: { time: '2027-04-01T00:00:00Z' } },
  ];
  it('lists the periods running at the moment (start inclusive, end exclusive)', () => {
    expect(retrogradesNow(list, new Date('2026-12-18T12:00:00Z')).map((r) => r.planet)).toEqual(['uranus']);
    expect(retrogradesNow(list, new Date('2026-11-20T12:00:00Z')).map((r) => r.planet)).toEqual(['mercury', 'uranus']);
    expect(retrogradesNow(list, new Date('2027-02-08T12:23:10Z')).map((r) => r.planet)).toEqual(['mars']);
    expect(retrogradesNow(list, new Date('2027-05-01T00:00:00Z'))).toEqual([]);
  });
});

describe('moon signs', () => {
  const page = {
    signs: [...SIGNS].reverse().map((key) => ({ key, name: key.toUpperCase(), symbol: '', element: { key: 'fire', name: 'Feuer' }, emotional: `${key} feels`, keywords: ['a'] })),
  };
  it('lists the twelve profiles in zodiac order, the own one first and marked', () => {
    const list = moonSignList(page, 'leo');
    expect(list).toHaveLength(12);
    expect(list[0]).toMatchObject({ key: 'leo', mine: true });
    expect(list.slice(1).map((s) => s.key)).toEqual(SIGNS.filter((s) => s !== 'leo'));
    expect(list.filter((s) => s.mine)).toHaveLength(1);
  });
  it('keeps zodiac order without an own sign and ignores unknown keys', () => {
    const list = moonSignList({ signs: [...page.signs, { ...page.signs[0], key: 'ophiuchus' as never }] }, null);
    expect(list.map((s) => s.key)).toEqual([...SIGNS]);
    expect(moonSignList(null, 'leo')).toEqual([]);
  });
  it('calculates the moon sign of a birth (exact with a time)', () => {
    // 15 June 1990: the Moon is in Pisces all day (website example).
    expect(moonSignOf('1990-06-15', '14:30')).toEqual({ sign: 'pisces', exact: true });
    expect(moonSignOf('1990-06-15')).toEqual({ sign: 'pisces', exact: false });
    expect(moonSignOf('1990-02-30')).toBeNull();
  });
});
