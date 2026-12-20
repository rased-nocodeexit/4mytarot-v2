/**
 * Shapes of the 4mytarot API as the app uses them. Website endpoints: src/app/api/** in the
 * repository root (me, readings, journal); app endpoints: /api/app/v1/** (feature/app-api).
 */
import type { Lang } from '@/content/types';
import type { Mood } from '@/lib/journal';

export interface ApiUser {
  id: string;
  email: string;
  displayName: string | null;
  preferredLanguage?: string | null;
  /** Website roles ('partner' opens the partner area, 'admin'). */
  roles?: string[];
  emailVerified?: boolean;
  /** 18+ confirmed for the account (website age gate; POST /api/me/age-verified). */
  ageVerified?: boolean;
  /** False for Google/Apple-only accounts: deleting the account needs no password then. */
  hasPassword?: boolean;
  /** Birth data of the astro profile (website and app share it). */
  birth?: { date: string | null; time: string | null; place: string | null };
  /** Signs the website keeps (manual overrides or computed); null when unknown. */
  signs?: { sun: string | null; moon: string | null; rising: string | null };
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
  /** Apple only: lets the server revoke the Apple tokens when the account is deleted. */
  authorizationCode?: string;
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
  /** Upload of a reading kept on the device: its note, mood and the time it was drawn. */
  note?: string | null;
  mood?: Mood | null;
  createdAt?: string | null;
  /** The reading's signs (reading/result save body). */
  sunSign?: string | null;
  moonSign?: string | null;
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
  /** Journal: the same note and mood as on the website (null when unset; absent on old servers). */
  note?: string | null;
  reflection?: string | null;
  mood?: Mood | null;
  noteUpdatedAt?: string | null;
}

export interface ReadingNoteDto {
  note: string | null;
  reflection: string | null;
  mood?: Mood | null;
  noteUpdatedAt: string | null;
}

/** PATCH /api/readings/[id]: any of the journal fields. */
export interface JournalPatch {
  note?: string | null;
  /** "How did it turn out?" (the website's reflection, same field). */
  reflection?: string | null;
  mood?: Mood | null;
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

/** POST /api/readings/unlock (UnlockBody in src/features/reading/unlockRules.ts): uses a single-reading credit once per key. */
export interface UnlockBody {
  key: string;
  locale: Lang;
  layout: string;
  cards: { id: number; reversed: boolean; position: string }[];
  sun: null;
  perspective: 'current';
  seed: number;
}

export interface UnlockResponse {
  access: { premiumLayout: boolean; extendedFeatures: boolean; astroAnalysis: boolean; subscriptionOnly: boolean };
  /** True when this reading's paid part is open (the app opens the premium spread then). */
  unlocked: boolean;
}
