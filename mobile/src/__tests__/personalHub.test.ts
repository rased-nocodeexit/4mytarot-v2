import { ApiError } from '@/api/client';
import type { Entitlements } from '@/api/types';
import { astroSharePayload, DYNAMIC_SCORE, elementDistribution, profileSigns, sortedElements, sunMoonDynamic } from '@/features/astroProfile/calc';
import { dominantSuit, HUB_ITEMS, hubItem, itemAccess, keyDateLabel, newTypes, personalErrorKey, PREVIEW_SECTIONS, previewText, seenTypeFor, topCards } from '@/features/personal/hub';
import { buildSummaryData, hasSummaryInput } from '@/features/personal/summary';
import { premiumState, unlockPath } from '@/features/premium/access';
import { STRINGS } from '@/i18n/strings';
import { lookup } from '@/i18n/translate';



// share.ts pulls in native modules (jest-expo hoists these mocks above the imports).
jest.mock('expo-print', () => ({ printAsync: jest.fn(), printToFileAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(async () => true), shareAsync: jest.fn() }));
jest.mock('react-native-view-shot', () => ({ captureRef: jest.fn() }));

const ent = (over: Partial<Entitlements> = {}): Entitlements => ({
  subscription: false,
  subscriptionType: null,
  singleReadings: 0,
  premiumReadings: 0,
  premium: false,
  ...over,
});

const ANON = premiumState(false, null);
const FREE = premiumState(true, ent());
const MONTHLY = premiumState(true, ent({ subscription: true, subscriptionType: 'monthly', premium: true }));
const YEARLY = premiumState(true, ent({ subscription: true, subscriptionType: 'yearly', premium: true }));
const CREDIT = premiumState(true, ent({ premiumReadings: 1, premium: true }));

describe('For you hub gating (website dashboard gate)', () => {
  const annual = hubItem('annual-reading');
  const daily = hubItem('daily-horoscope');

  it('asks anonymous users to sign in, free members to go premium', () => {
    for (const item of HUB_ITEMS) {
      expect(itemAccess(item, ANON)).toBe('signIn');
      expect(itemAccess(item, FREE)).toBe('premium');
    }
    expect(unlockPath(ANON, true)).toBe('signIn');
    expect(unlockPath(FREE, true)).toBe('paywall');
    expect(unlockPath(FREE, false)).toBe('comingSoon');
  });

  it('opens everything but the annual reading for monthly premium', () => {
    for (const item of HUB_ITEMS) expect(itemAccess(item, MONTHLY)).toBe(item.type === 'annual-reading' ? 'yearly' : 'open');
    expect(unlockPath(MONTHLY, true, true)).toBe('paywall');
  });

  it('opens everything, the annual reading included, for yearly subscribers', () => {
    for (const item of HUB_ITEMS) expect(itemAccess(item, YEARLY)).toBe('open');
    expect(unlockPath(YEARLY, true, true)).toBe('open');
  });

  it('treats a premium credit as premium but never as yearly', () => {
    expect(CREDIT.yearly).toBe(false);
    expect(itemAccess(daily, CREDIT)).toBe('open');
    expect(itemAccess(annual, CREDIT)).toBe('yearly');
  });

  it('covers every personal type once, each with an honest preview structure and existing texts', () => {
    const types = HUB_ITEMS.map((i) => i.type);
    expect(new Set(types).size).toBe(11);
    for (const item of HUB_ITEMS) {
      for (const key of [item.title, item.subtitle, item.prompt, item.generate]) expect(lookup(STRINGS.de, key)).toBeTruthy();
      for (const section of PREVIEW_SECTIONS[item.type]) expect(lookup(STRINGS.tr, `forYou.web.${section}`)).toBeTruthy();
    }
  });
});

describe('new badges and seen', () => {
  it('maps the server flags to the two tracked types', () => {
    expect([...newTypes({ hasNewWeeklyImpulse: true, hasNewMonthlyMessage: false, hasAnyNew: true })]).toEqual(['weekly-impulse']);
    expect([...newTypes({ hasNewWeeklyImpulse: true, hasNewMonthlyMessage: true, hasAnyNew: true })].sort()).toEqual(['monthly-message', 'weekly-impulse']);
    expect(newTypes(null).size).toBe(0);
    expect(seenTypeFor('weekly-impulse')).toBe('weeklyImpulse');
    expect(seenTypeFor('monthly-message')).toBe('monthlyMessage');
    expect(seenTypeFor('daily-horoscope')).toBeNull();
  });
});

describe('hub previews and errors', () => {
  it('shows the opening field of each stored text', () => {
    expect(previewText('morning-impulse', { message: ' Guten Morgen ' } as never)).toBe('Guten Morgen');
    expect(previewText('daily-horoscope', { theme: 'Mut' } as never)).toBe('Mut');
    expect(previewText('annual-reading', { overallTheme: 'Jahr' } as never)).toBe('Jahr');
    expect(previewText('weekly-energy', null)).toBeNull();
  });

  it('turns the AI budget and access answers into friendly texts', () => {
    expect(personalErrorKey(new ApiError('rate_limited', 429, 'RATE_LIMITED'))).toBe('forYou.aiBusy');
    expect(personalErrorKey(new ApiError('unknown', 402, 'AI_PAYMENT_REQUIRED'))).toBe('forYou.aiUnavailable');
    expect(personalErrorKey(new ApiError('server_error', 503))).toBe('forYou.aiUnavailable');
    expect(personalErrorKey(new ApiError('server_error', 502))).toBe('forYou.aiError');
    expect(personalErrorKey(new ApiError('forbidden', 403, 'Yearly subscription required'))).toBe('forYou.web.annualReading.yearlyRequired');
    expect(personalErrorKey(new ApiError('forbidden', 403, 'Subscription required'))).toBe('forYou.premiumRequired');
    expect(personalErrorKey(new ApiError('offline'))).toBe('errors.offline');
  });
});

describe('personal summary input (website summaryInputSchema)', () => {
  const readings = [{ cards: [{ cardId: 16 }, { cardId: 40 }] }, { cards: [{ cardId: 16 }, { cardId: 70 }] }];
  it('counts cards and the dominant suit like the website', () => {
    expect(topCards(readings)).toEqual([
      { cardId: 16, count: 2 },
      { cardId: 40, count: 1 },
      { cardId: 70, count: 1 },
    ]);
    expect(dominantSuit(readings)).toBe('major');
    expect(dominantSuit([])).toBeNull();
  });

  it('builds the body within the schema limits', () => {
    const data = buildSummaryData({
      signs: { sun: 'aries', moon: 'pisces' },
      readings,
      cardName: (id) => `Card ${id}`,
      personalityAnalysis: 'x'.repeat(25000),
      strengths: ['Mut'],
      morningMessage: null,
      dailyTheme: 'Heute',
      weeklyOverview: null,
      monthlyOverview: null,
      annualTheme: null,
    });
    expect(data.personalityAnalysis).toHaveLength(20000);
    expect(data.recentCards[0]).toEqual({ cardId: 16, name: 'Card 16', count: 2 });
    expect(data.totalReadings).toBe(2);
    expect(hasSummaryInput(data)).toBe(true);
    expect(hasSummaryInput({ totalReadings: 0, sunSign: null, morningMessage: null })).toBe(false);
  });
});

describe('astro profile', () => {
  it('weights the elements like the website (sun 50, moon 35, rising 15)', () => {
    expect(elementDistribution('aries', 'pisces', 'libra')).toEqual({ fire: 50, earth: 0, air: 15, water: 35 });
    expect(elementDistribution('aries', 'leo', null)).toEqual({ fire: 100, earth: 0, air: 0, water: 0 });
    expect(elementDistribution('taurus', 'gemini')).toEqual({ fire: 0, earth: 59, air: 41, water: 0 });
    expect(sortedElements(elementDistribution('aries', 'pisces', 'libra'))[0]).toEqual(['fire', 50]);
  });

  it('derives the sun–moon dynamic and harmony index from the element pair', () => {
    expect(sunMoonDynamic('aries', 'leo')).toBe('harmonious');
    expect(sunMoonDynamic('aries', 'pisces')).toBe('challenging');
    expect(sunMoonDynamic('taurus', 'cancer')).toBe('complementary');
    expect(sunMoonDynamic('aries', 'taurus')).toBe('creative_tension');
    expect(DYNAMIC_SCORE.harmonious.score).toBe(95);
  });

  it('prefers the account signs, else calculates on the device', () => {
    expect(profileSigns({ sun: 'aries', moon: 'pisces', rising: 'libra' }, { date: null, time: null })).toMatchObject({ sun: 'aries', moon: 'pisces', rising: 'libra', source: 'account' });
    const device = profileSigns(null, { date: '1991-04-12', time: null });
    expect(device).toMatchObject({ sun: 'aries', rising: null, source: 'device', moonApprox: true });
    expect(device.moon).not.toBeNull();
    expect(profileSigns(null, { date: null, time: null }).sun).toBeNull();
  });

  it('shares the signs with the website link', () => {
    const p = astroSharePayload({ title: 'Mein Astro-Profil', line: 'Sonne in Widder, Mond in Fische', rising: 'Aszendent Waage', url: 'https://4mytarot.com/de/astro-profil/' });
    expect(p.message).toBe('Mein Astro-Profil: Sonne in Widder, Mond in Fische, Aszendent Waage\nhttps://4mytarot.com/de/astro-profil/');
    expect(p.url).toBe('https://4mytarot.com/de/astro-profil/');
  });
});

describe('monthly outlook key dates', () => {
  it('writes the model\'s German day label as a localized date of the outlook month', () => {
    expect(keyDateLabel('5. Dezember', '2026-12-01', 'fr')).toBe('5 décembre');
    expect(keyDateLabel('21. Januar', '2027-01-01', 'en')).toBe('January 21');
    expect(keyDateLabel('13. Dezember', '2026-12-01', 'de')).toBe('13. Dezember');
  });
  it('keeps anything it cannot read', () => {
    expect(keyDateLabel('Mitte des Monats', '2026-12-01', 'fr')).toBe('Mitte des Monats');
    expect(keyDateLabel('31. Februar', '2027-02-01', 'it')).toBe('31. Februar');
    expect(keyDateLabel('5. Dezember', null, 'tr')).toBe('5. Dezember');
  });
});
