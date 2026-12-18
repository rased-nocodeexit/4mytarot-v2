/**
 * Account settings parity and the shared daily card (docs/app/API.md "Account settings",
 * "Daily card").
 */
import type { ApiUser } from './types';

export interface EmailOptIns {
  weeklyImpulse: boolean;
  monthlyMessage: boolean;
  lunarEvents: boolean;
  annualReading: boolean;
  dailyHoroscope: boolean;
}

export type WeeklyImpulseTheme = 'general' | 'love' | 'career' | 'spirituality';

export interface AccountSettings {
  user: ApiUser;
  emailOptIns: EmailOptIns;
  weeklyImpulseTheme: WeeklyImpulseTheme | null;
  effectiveSigns: { sun: string | null; moon: string | null; rising: string | null };
}

export interface ProfilePatch {
  displayName?: string | null;
  preferredLanguage?: string | null;
  emailOptIns?: Partial<EmailOptIns>;
  weeklyImpulseTheme?: WeeklyImpulseTheme | null;
  birth?: { date?: string | null; time?: string | null; place?: string | null };
  signs?: { sun?: string | null; moon?: string | null; rising?: string | null };
}

export interface PaymentsResponse {
  payments: { id: string; amount: number; currency: string; status: string; created_at: string; used_at: string | null; productKey: string | null }[];
  unusedPurchases: { id: string; type: 'single' | 'premium'; createdAt: string }[];
  subscription: { tier: string; status: string; active: boolean; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean; source: string | null } | null;
}

export interface DailyCardState {
  streak: { current: number; best: number; drawnToday: boolean };
  day: string;
  today: { cardId: number; reversed: boolean } | null;
}

export interface DailyCardRecord {
  recorded: boolean;
  day: string;
  card: { cardId: number; reversed: boolean };
  streak: { current: number; best: number; drawnToday: boolean };
}
