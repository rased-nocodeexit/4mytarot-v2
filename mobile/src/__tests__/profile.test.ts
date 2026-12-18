import type { DailyCardState } from '@/api/accountTypes';
import { facets, filterReadings, NO_FILTER, topicId } from '@/features/journal/filters';
import { formatAmount, languageToSync, manageWay, planKey } from '@/features/settings/logic';
import { initials } from '@/features/TabHeader';
import { chooseDailyCard, streakOf } from '@/features/today/logic';
import { dailyCardFor } from '@/lib/daily';
import type { JournalReading } from '@/lib/journal';
import { isRealDate, lifePath, reduceSteps, rootNumber } from '@/lib/lifePath';
import { currentNight, daysUntilStart, drawNightCard, parseDrawn, rauhnachtSeason, rauhnaechtePhase, rauhnaechteVisible, seasonLabel } from '@/lib/rauhnaechte';

// TabHeader (initials) pulls in Reanimated through the theme; its mock runs without the native part.
jest.mock('react-native-reanimated', () => ({ __esModule: true, default: {}, useReducedMotion: () => false }));

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

describe('Rauhnaechte season', () => {
  it('names the season by its December and ends it on 6 January', () => {
    expect(rauhnachtSeason(day(2026, 12, 18))).toBe(2026);
    expect(rauhnachtSeason(day(2027, 1, 6))).toBe(2026);
    expect(rauhnachtSeason(day(2027, 1, 7))).toBe(2027);
    expect(seasonLabel(2026)).toBe('2026/27');
    expect(seasonLabel(2099)).toBe('2099/00');
  });

  it('is a teaser the week before, open from 24 December to 6 January, else closed', () => {
    expect(rauhnaechtePhase(day(2026, 12, 16))).toBe('closed');
    expect(rauhnaechtePhase(day(2026, 12, 17))).toBe('teaser');
    expect(rauhnaechtePhase(day(2026, 12, 18))).toBe('teaser');
    expect(rauhnaechtePhase(day(2026, 12, 23))).toBe('teaser');
    expect(rauhnaechtePhase(day(2026, 12, 24))).toBe('open');
    expect(rauhnaechtePhase(day(2026, 12, 25))).toBe('open');
    expect(rauhnaechtePhase(day(2027, 1, 6))).toBe('open');
    expect(rauhnaechtePhase(day(2027, 1, 7))).toBe('closed');
    expect(rauhnaechtePhase(day(2027, 6, 1))).toBe('closed');
  });

  it('is offered in German only', () => {
    expect(rauhnaechteVisible('de', day(2026, 12, 18))).toBe(true);
    expect(rauhnaechteVisible('en', day(2026, 12, 25))).toBe(false);
    expect(rauhnaechteVisible('de', day(2027, 3, 1))).toBe(false);
  });

  it('counts the days to the first evening and finds tonight', () => {
    expect(daysUntilStart(day(2026, 12, 18))).toBe(6);
    expect(daysUntilStart(day(2026, 12, 24))).toBe(0);
    expect(currentNight(day(2026, 12, 18))).toBeNull();
    expect(currentNight(day(2026, 12, 24))).toBe(0);
    expect(currentNight(day(2026, 12, 25))).toBe(1);
    expect(currentNight(day(2026, 12, 31))).toBe(7);
    expect(currentNight(day(2027, 1, 4))).toBe(11);
    expect(currentNight(day(2027, 1, 6))).toBe(11);
  });

  it('draws from one shared deck without repeats', () => {
    const drawn: number[] = [];
    for (let i = 0; i < 78; i++) {
      const id = drawNightCard(drawn);
      expect(id).not.toBeNull();
      expect(drawn).not.toContain(id);
      drawn.push(id!);
    }
    expect(drawNightCard(drawn)).toBeNull();
    expect(drawNightCard([0, 1], () => 0)).toBe(2);
  });

  it('keeps only valid stored draws', () => {
    expect(parseDrawn('{"0":5,"11":77,"12":3,"3":78,"x":1}')).toEqual({ 0: 5, 11: 77 });
    expect(parseDrawn('nope')).toEqual({});
    expect(parseDrawn(null)).toEqual({});
  });
});

describe('life path number', () => {
  const now = new Date(2026, 11, 18);
  it('follows the website example and method', () => {
    const r = lifePath(15, 6, 1990, now)!;
    expect(r.year.steps).toEqual([1990, 19, 10, 1]);
    expect(r.sum).toBe(13);
    expect(r.number).toBe(4);
    expect(r.master).toBe(false);
    // 29 February 1996: the master day 11 stays, 11 + 2 + 7 = 20 → 2
    const leap = lifePath(29, 2, 1996, now)!;
    expect(leap.day.steps).toEqual([29, 11]);
    expect(leap.number).toBe(2);
  });

  it('keeps master numbers and knows their roots', () => {
    const r = lifePath(22, 4, 1996, now)!;
    expect(r.number).toBe(33);
    expect(r.master).toBe(true);
    expect(reduceSteps(1996)).toEqual([1996, 25, 7]);
    expect(rootNumber(11)).toBe(2);
    expect(rootNumber(22)).toBe(4);
    expect(rootNumber(33)).toBe(6);
  });

  it('refuses impossible dates and years outside the range', () => {
    expect(lifePath(31, 2, 2000, now)).toBeNull();
    expect(lifePath(29, 2, 2023, now)).toBeNull();
    expect(lifePath(1, 1, 1899, now)).toBeNull();
    expect(lifePath(1, 1, 2027, now)).toBeNull();
    expect(lifePath(0, 1, 1990, now)).toBeNull();
    expect(isRealDate(29, 2, 2024)).toBe(true);
  });
});

describe('daily card source', () => {
  const server = (today: DailyCardState['today'], dayValue = '2026-12-18'): DailyCardState => ({ streak: { current: 3, best: 5, drawnToday: !!today }, day: dayValue, today });

  it('shows the card drawn on the website when signed in', () => {
    const c = chooseDailyCard({ signedIn: true, userKey: 'u1', today: '2026-12-18', logged: null, server: server({ cardId: 17, reversed: true }) });
    expect(c).toEqual({ card: { day: '2026-12-18', cardId: 17, reversed: true }, revealed: true, source: 'server' });
  });

  it('falls back to the device card face down when nothing was drawn, or the day differs', () => {
    const none = chooseDailyCard({ signedIn: true, userKey: 'u1', today: '2026-12-18', logged: null, server: server(null) });
    expect(none.source).toBe('device');
    expect(none.revealed).toBe(false);
    expect(none.card).toEqual(dailyCardFor('u1', '2026-12-18'));
    const yesterday = chooseDailyCard({ signedIn: true, userKey: 'u1', today: '2026-12-18', logged: null, server: server({ cardId: 3, reversed: false }, '2026-12-17') });
    expect(yesterday.source).toBe('device');
  });

  it('ignores the server when signed out and keeps a card revealed on the device', () => {
    const logged = { day: '2026-12-18', cardId: 40, reversed: false };
    const c = chooseDailyCard({ signedIn: false, userKey: 'install', today: '2026-12-18', logged, server: server({ cardId: 17, reversed: true }) });
    expect(c).toEqual({ card: logged, revealed: true, source: 'device' });
  });

  it('reads the streak only from the server', () => {
    expect(streakOf(server(null))).toEqual({ current: 3, best: 5 });
    expect(streakOf(null)).toBeNull();
  });
});

describe('account helpers', () => {
  it('builds avatar initials', () => {
    expect(initials('Lena Hoffmann', 'x@y.z')).toBe('LH');
    expect(initials(null, 'anna.meier@4mytarot.test')).toBe('AM');
    expect(initials('  ', 'zoe@4mytarot.test')).toBe('ZO');
    expect(initials('ilkay', null)).toBe('IL');
  });

  it('syncs the account language with the app language when they differ', () => {
    expect(languageToSync(false, 'de', 'en')).toBeNull();
    expect(languageToSync(true, 'de', 'de')).toBeNull();
    expect(languageToSync(true, 'tr', 'de')).toBe('tr');
    expect(languageToSync(true, 'fr', null)).toBe('fr');
  });

  it('knows where a subscription is managed', () => {
    const sub = (source: string | null) => ({ tier: 'yearly', status: 'active', active: true, currentPeriodEnd: null, cancelAtPeriodEnd: false, source });
    expect(manageWay(null)).toBeNull();
    expect(manageWay(sub('stripe'))).toBe('website');
    expect(manageWay(sub('app_store'))).toBe('app_store');
    expect(manageWay(sub('play_store'))).toBe('play_store');
    expect(manageWay(sub('manual_grant'))).toBe('granted');
    expect(planKey('dashboard.yearlyPlan')).toBe('yearly');
    expect(planKey('pricesPage.premium.name')).toBe('single');
    expect(formatAmount(7490, 'eur', 'de')).toMatch(/74,90/);
  });
});

describe('journal filters', () => {
  const labels = [
    { id: 'love', label: 'Tarot Liebe online – persönliche Deutungen' },
    { id: 'career', label: 'Tarot Beruf online – Karriere & Finanzen' },
  ];
  const reading = (id: string, topic: string, layout: string, question: string | null = null): JournalReading => ({
    id,
    source: 'account',
    createdAt: '2026-12-01T10:00:00.000Z',
    layout,
    topic,
    question,
    cards: [{ cardId: 0, reversed: false, position: 'p' }],
    note: null,
    mood: null,
    interpretation: null,
  });
  const list = [reading('a', 'love', 'basic', 'Wie geht es weiter?'), reading('b', 'Tarot Liebe online – persönliche Deutungen', 'loveCross'), reading('c', 'Tarot Beruf online – Karriere & Finanzen', 'basic')];
  const ctx = { labels, spreadName: (id: string) => id, cardName: () => 'Der Narr' };

  it('maps website topic labels to topic ids', () => {
    expect(topicId('love', labels)).toBe('love');
    expect(topicId('Tarot Beruf online – Karriere & Finanzen', labels)).toBe('career');
    expect(topicId('Something else', labels)).toBeNull();
  });

  it('filters by topic, spread and text', () => {
    expect(filterReadings(list, NO_FILTER, ctx).map((r) => r.id)).toEqual(['a', 'b', 'c']);
    expect(filterReadings(list, { ...NO_FILTER, topic: 'love' }, ctx).map((r) => r.id)).toEqual(['a', 'b']);
    expect(filterReadings(list, { ...NO_FILTER, layout: 'basic' }, ctx).map((r) => r.id)).toEqual(['a', 'c']);
    expect(filterReadings(list, { ...NO_FILTER, query: 'weiter' }, ctx).map((r) => r.id)).toEqual(['a']);
    expect(filterReadings(list, { ...NO_FILTER, query: 'narr' }, ctx)).toHaveLength(3);
  });

  it('counts facets, most used first', () => {
    expect(facets(['basic', 'loveCross', 'basic'])).toEqual([
      { value: 'basic', count: 2 },
      { value: 'loveCross', count: 1 },
    ]);
  });
});
