/**
 * Shapes of the 4mytarot API as the app uses them. Website endpoints: src/app/api/** in the
 * repository root (me, readings, journal); app endpoints: /api/app/v1/** (feature/app-api).
 */
import type { Lang } from '@/content/types';

export interface ApiUser {
  id: string;
  email: string;
  displayName: string | null;
  preferredLanguage?: string | null;
  emailVerified?: boolean;
  /** False for Google/Apple-only accounts: deleting the account needs no password then. */
  hasPassword?: boolean;
}

export interface Entitlements {
  subscription: boolean;
  subscriptionType: string | null;
  singleReadings: number;
  premiumReadings: number;
  premium: boolean;
}

export type MeResponse =
  | { status: 'authenticated'; user: ApiUser; entitlements: Entitlements }
  | { status: 'anonymous'; user: null; entitlements: Entitlements };

export interface AuthResponse {
  token: string;
  user: ApiUser;
}

export interface NativeAuthBody {
  provider: 'google' | 'apple';
  idToken: string;
  nonce?: string;
  fullName?: { given?: string; family?: string };
  locale: Lang;
}

export interface RegisterBody {
  email: string;
  password: string;
  name?: string;
  locale: Lang;
  /** The app's own 18+ confirmation (optional for the API, required by our form). */
  ageVerified?: boolean;
}

export interface DrawnCardBody {
  cardId: number;
  reversed: boolean;
  position: string;
}

/** POST /api/readings (SaveReadingBody in src/features/member/readings.ts). */
export interface SaveReadingBody {
  topic: string;
  subtopic?: string | null;
  question?: string | null;
  layout: string;
  cards: DrawnCardBody[];
  interpretationId?: string | null;
}

export interface PersonalInterpretationDto {
  cards: { position: string; text: string; reflection: string }[];
  synthesis: string;
  closing: string;
  notice: string | null;
  lang: string;
  createdAt: string;
}

/** GET /api/readings → { readings: SavedReadingDto[] } (readingDto in src/features/member/readings.ts). */
export interface SavedReadingDto {
  id: string;
  topic: string;
  subtopic: string | null;
  question: string | null;
  layout: string;
  cards: DrawnCardBody[];
  sunSign: string | null;
  moonSign: string | null;
  createdAt: string;
  interpretation: PersonalInterpretationDto | null;
  /** Journal note; returned by PATCH /api/readings/[id] (and by GET once the API adds it). */
  note?: string | null;
}

export interface ReadingNoteDto {
  note: string | null;
  reflection: string | null;
  noteUpdatedAt: string | null;
}

/** POST /api/readings/interpretation (InterpretationBody in src/features/reading/interpretationRules.ts). */
export interface InterpretationBody {
  locale: Lang;
  topic: TopicId;
  subtopic?: string | null;
  question?: string | null;
  layout: string;
  cards: { id: number; reversed: boolean; position: string }[];
}

export type InterpretationResponse =
  | { status: 'ok'; id: string; interpretation: PersonalInterpretationDto }
  | { status: 'safety'; notice: 'selfHarm' }
  | { status: 'fallback'; reason: string; notice: string | null };

/** Topics of the reading tool (TOPICS in src/features/reading/logic.ts). */
export const TOPIC_IDS = ['general', 'love', 'career', 'decision', 'personal', 'family', 'spiritual'] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

export interface PushRegistrationBody {
  expoPushToken: string;
  platform: 'ios' | 'android';
  locale: Lang;
  timeZone: string;
  /** "HH:MM" or null (no daily reminder). */
  dailyCardTime: string | null;
}
