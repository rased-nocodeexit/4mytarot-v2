/**
 * The "For you" hub: which personal texts exist, how they are grouped, who may open them and
 * what the hub shows of them (pure; tested in personalHub.test.ts). Access follows the
 * website's dashboard gate (src/features/member/dashboard/gate.ts): every text needs premium,
 * the annual reading a yearly subscription.
 */
import { isApiError } from '@/api';
import type { PersonalNew, PersonalRows, PersonalType } from '@/api/personalTypes';
import type { StringKey } from '@/i18n/types';
import type { PremiumState } from '@/features/premium/access';
import type { IconName } from '@/ui/Icon';

export type HubGroup = 'today' | 'week' | 'month' | 'year' | 'journey';

export interface HubItem {
  type: PersonalType;
  group: HubGroup;
  icon: IconName;
  needs: 'premium' | 'yearly';
  title: StringKey;
  subtitle: StringKey;
  /** What it is, for those who cannot open it yet (the website's subscribe prompt). */
  prompt: StringKey;
  generate: StringKey;
}

export const HUB_ITEMS: readonly HubItem[] = [
  {
    type: 'morning-impulse',
    group: 'today',
    icon: 'sunny-outline',
    needs: 'premium',
    title: 'forYou.web.morningImpulse.title',
    subtitle: 'forYou.web.morningImpulse.subtitle',
    prompt: 'forYou.web.morningImpulse.subscribePrompt',
    generate: 'forYou.web.morningImpulse.generate',
  },
  {
    type: 'daily-horoscope',
    group: 'today',
    icon: 'star-outline',
    needs: 'premium',
    title: 'forYou.web.dailyHoroscope.title',
    subtitle: 'forYou.web.dailyHoroscope.subtitle',
    prompt: 'forYou.web.dailyHoroscope.subscribePrompt',
    generate: 'forYou.web.dailyHoroscope.generate',
  },
  {
    type: 'daily-tarot-astro-fusion',
    group: 'today',
    icon: 'planet-outline',
    needs: 'premium',
    title: 'forYou.web.dailyFusion.title',
    subtitle: 'forYou.web.dailyFusion.subtitle',
    prompt: 'forYou.web.dailyFusion.readyDescription',
    generate: 'forYou.web.dailyFusion.generate',
  },
  {
    type: 'life-area-horoscope',
    group: 'today',
    icon: 'compass-outline',
    needs: 'premium',
    title: 'forYou.web.horoscope.lifeAreas.title',
    subtitle: 'forYou.web.horoscope.lifeAreas.teaser',
    prompt: 'forYou.web.horoscope.lifeAreas.teaser',
    generate: 'forYou.web.dailyHoroscope.generate',
  },
  {
    type: 'weekly-horoscope',
    group: 'week',
    icon: 'calendar-outline',
    needs: 'premium',
    title: 'forYou.web.weeklyHoroscope.personalTitle',
    subtitle: 'forYou.web.weeklyHoroscope.subtitle',
    prompt: 'forYou.web.weeklyHoroscope.subtitle',
    generate: 'forYou.web.dailyHoroscope.generate',
  },
  {
    type: 'weekly-energy',
    group: 'week',
    icon: 'pulse-outline',
    needs: 'premium',
    title: 'forYou.web.weeklyEnergy.title',
    subtitle: 'forYou.web.weeklyEnergy.subtitle',
    prompt: 'forYou.web.weeklyEnergy.subscribePrompt',
    generate: 'forYou.web.weeklyEnergy.generate',
  },
  {
    type: 'weekly-impulse',
    group: 'week',
    icon: 'sparkles-outline',
    needs: 'premium',
    title: 'forYou.web.weeklyImpulse.title',
    subtitle: 'forYou.web.weeklyImpulse.subtitle',
    prompt: 'forYou.web.weeklyImpulse.subscribePrompt',
    generate: 'forYou.web.weeklyImpulse.generate',
  },
  {
    type: 'monthly-message',
    group: 'month',
    icon: 'mail-open-outline',
    needs: 'premium',
    title: 'forYou.web.monthlyMessage.title',
    subtitle: 'forYou.web.monthlyMessage.subtitle',
    prompt: 'forYou.web.monthlyMessage.subscribePrompt',
    generate: 'forYou.web.monthlyMessage.generate',
  },
  {
    type: 'monthly-outlook',
    group: 'month',
    icon: 'grid-outline',
    needs: 'premium',
    title: 'forYou.web.monthlyOutlook.title',
    subtitle: 'forYou.web.monthlyOutlook.subtitle',
    prompt: 'forYou.web.monthlyOutlook.subscribePrompt',
    generate: 'forYou.web.monthlyOutlook.generate',
  },
  {
    type: 'annual-reading',
    group: 'year',
    icon: 'infinite-outline',
    needs: 'yearly',
    title: 'forYou.web.annualReading.title',
    subtitle: 'forYou.web.annualReading.generatePrompt',
    prompt: 'forYou.web.annualReading.lockedPrompt',
    generate: 'forYou.web.annualReading.generate',
  },
  {
    type: 'personal-summary',
    group: 'journey',
    icon: 'git-merge-outline',
    needs: 'premium',
    title: 'forYou.web.dashboard.personalSummary.title',
    subtitle: 'forYou.web.dashboard.personalSummary.subtitle',
    prompt: 'forYou.web.dashboard.personalSummary.upgradeHint',
    generate: 'forYou.web.dashboard.personalSummary.generate',
  },
];

export const HUB_GROUPS: readonly HubGroup[] = ['today', 'week', 'month', 'year', 'journey'];

export const hubItem = (type: PersonalType): HubItem => HUB_ITEMS.find((i) => i.type === type) ?? HUB_ITEMS[0];

/** open, or what stands in the way: signing in, premium, or the yearly plan (premium members on a monthly plan). */
export type ItemAccess = 'open' | 'signIn' | 'premium' | 'yearly';

export function itemAccess(item: Pick<HubItem, 'needs'>, state: PremiumState): ItemAccess {
  if (!state.signedIn) return 'signIn';
  if (!state.premium) return 'premium';
  if (item.needs === 'yearly' && !state.yearly) return 'yearly';
  return 'open';
}

/** Which texts carry a "new" badge (GET personal/new knows weekly impulses and monthly messages). */
export function newTypes(flags: PersonalNew | null | undefined): Set<PersonalType> {
  const out = new Set<PersonalType>();
  if (flags?.hasNewWeeklyImpulse) out.add('weekly-impulse');
  if (flags?.hasNewMonthlyMessage) out.add('monthly-message');
  return out;
}

/** The `seen` type to send when a text is opened (only the two the server tracks). */
export function seenTypeFor(type: PersonalType): 'weeklyImpulse' | 'monthlyMessage' | null {
  if (type === 'weekly-impulse') return 'weeklyImpulse';
  if (type === 'monthly-message') return 'monthlyMessage';
  return null;
}

/** The types with an archive (GET personal/archive). */
export const hasArchive = (type: PersonalType): type is 'weekly-impulse' | 'monthly-message' => type === 'weekly-impulse' || type === 'monthly-message';

/** One or two lines of a stored text for its hub card. */
export function previewText<T extends PersonalType>(type: T, row: PersonalRows[T] | null | undefined): string | null {
  if (!row) return null;
  const r = row as unknown as Record<string, unknown>;
  const pick = (k: string) => (typeof r[k] === 'string' && (r[k] as string).trim() ? (r[k] as string).trim() : null);
  switch (type) {
    case 'morning-impulse':
      return pick('message');
    case 'daily-tarot-astro-fusion':
      return pick('fusionNarrative');
    case 'weekly-energy':
    case 'monthly-outlook':
      return pick('overview');
    case 'weekly-impulse':
    case 'monthly-message':
      return pick('message');
    case 'annual-reading':
      return pick('overallTheme');
    case 'personal-summary':
      return pick('narrative');
    default:
      return pick('theme');
  }
}

/** A failed personal request as a text key (the website's AI budget and access answers). */
export function personalErrorKey(error: unknown): StringKey {
  if (!isApiError(error)) return 'forYou.aiError';
  if (error.code === 'offline' || error.code === 'network' || error.code === 'timeout') return `errors.${error.code}`;
  if (error.status === 403) return error.serverCode?.toUpperCase().includes('YEARLY') ? 'forYou.web.annualReading.yearlyRequired' : 'forYou.premiumRequired';
  if (error.status === 429) return 'forYou.aiBusy';
  if (error.status === 402 || error.status === 503) return 'forYou.aiUnavailable';
  if (error.status === 401) return 'errors.unauthorized';
  return 'forYou.aiError';
}

/** Card statistics for the personal summary (the website's cardStatistics over saved readings). */
export function topCards(readings: readonly { cards: readonly { cardId: number }[] }[], limit = 3): { cardId: number; count: number }[] {
  const counts = new Map<number, number>();
  for (const r of readings) for (const c of r.cards) if (Number.isInteger(c.cardId) && c.cardId >= 0 && c.cardId <= 77) counts.set(c.cardId, (counts.get(c.cardId) ?? 0) + 1);
  return [...counts.entries()]
    .map(([cardId, count]) => ({ cardId, count }))
    .sort((a, b) => b.count - a.count || a.cardId - b.cardId)
    .slice(0, limit);
}

/** Suit with the most cards drawn (website dominantSuit), null when nothing was drawn. */
export function dominantSuit(readings: readonly { cards: readonly { cardId: number }[] }[]): string | null {
  const counts: Record<string, number> = { major: 0, wands: 0, cups: 0, swords: 0, pentacles: 0 };
  let any = false;
  for (const r of readings)
    for (const c of r.cards) {
      if (!Number.isInteger(c.cardId) || c.cardId < 0 || c.cardId > 77) continue;
      any = true;
      const suit = c.cardId < 22 ? 'major' : (['wands', 'cups', 'swords', 'pentacles'] as const)[Math.floor((c.cardId - 22) / 14)];
      counts[suit]++;
    }
  if (!any) return null;
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

/** The sections each personal text has (its real structure; nothing is invented). */
export const PREVIEW_SECTIONS: Record<PersonalType, readonly string[]> = {
  'daily-horoscope': ['dailyHoroscope.themeLabel', 'dailyHoroscope.opportunities', 'dailyHoroscope.challenges', 'dailyHoroscope.advice'],
  'weekly-horoscope': ['weeklyHoroscope.themeLabel', 'weeklyHoroscope.opportunities', 'weeklyHoroscope.challenges', 'weeklyHoroscope.luckyDays', 'weeklyHoroscope.focusAreas', 'weeklyHoroscope.advice'],
  'life-area-horoscope': ['horoscope.lifeAreas.love', 'horoscope.lifeAreas.career', 'horoscope.lifeAreas.finance', 'horoscope.lifeAreas.health', 'lifeAreaHoroscope.currentEnergy'],
  'morning-impulse': ['morningImpulse.focusWord', 'morningImpulse.messageLabel', 'morningImpulse.affirmation'],
  'daily-tarot-astro-fusion': ['dailyFusion.cardOfTheDay', 'dailyFusion.astroEnergy', 'dailyFusion.fusionNarrative', 'dailyFusion.elementHarmony', 'dailyFusion.todayAdvice'],
  'weekly-energy': ['weeklyEnergy.energyCurve', 'weeklyEnergy.overview', 'weeklyEnergy.actionDays', 'weeklyEnergy.restDays', 'weeklyEnergy.focusArea', 'weeklyEnergy.focusCard'],
  'weekly-impulse': ['weeklyImpulse.yourCard', 'weeklyImpulse.yourMessage', 'weeklyImpulse.weeklyAdvice', 'weeklyImpulse.archiveTitle'],
  'monthly-message': ['monthlyMessage.focusCard', 'monthlyMessage.challengeCard', 'monthlyMessage.yourMessage', 'monthlyMessage.focusAdvice', 'monthlyMessage.challengeAdvice'],
  'monthly-outlook': ['monthlyOutlook.overviewLabel', 'monthlyOutlook.energyCalendar', 'monthlyOutlook.keyDates', 'monthlyOutlook.opportunities', 'monthlyOutlook.advice'],
  'annual-reading': ['annualReading.cardOverview', 'annualReading.overallTheme', 'annualReading.overallAdvice'],
  'personal-summary': ['dashboard.personalSummary.synthesisTitle', 'dashboard.personalSummary.focusPoints', 'dashboard.personalSummary.astroProfile', 'dashboard.personalSummary.frequentCards'],
};

/**
 * A key date of the monthly outlook in the reader's language. The server asks the model for
 * "5. Dezember" (German month names in every language); with the day number and the month the
 * outlook belongs to, the app writes it as a localized date ("5 décembre"). Anything else is
 * shown as the model wrote it.
 */
export function keyDateLabel(date: string, monthStart: string | null | undefined, lang: string): string {
  const day = /^\s*(\d{1,2})\./.exec(date);
  const month = /^(\d{4})-(\d{2})/.exec(monthStart ?? '');
  if (!day || !month) return date;
  const d = Number(day[1]);
  const at = new Date(Date.UTC(Number(month[1]), Number(month[2]) - 1, d, 12));
  if (d < 1 || at.getUTCDate() !== d) return date;
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(at);
}
