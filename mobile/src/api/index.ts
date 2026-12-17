import NetInfo from '@react-native-community/netinfo';

import { API_BASE } from '@/config';
import type { Lang } from '@/content/types';

import type { AscendantResult, Horoscope, InsightsResponse, LexiconEntry, MoonMonth, Period, SignsBundle, ToolsBundle } from './astroTypes';
import { createApiClient } from './client';
import { getToken, setToken } from './token';
import type {
  AuthResponse,
  InterpretationBody,
  InterpretationResponse,
  JournalPatch,
  MeResponse,
  NativeAuthBody,
  PushRegistrationBody,
  ReadingNoteDto,
  RegisterBody,
  SaveReadingBody,
  SavedReadingDto,
  UnlockBody,
  UnlockResponse,
} from './types';

export { ApiError, isApiError, type ApiErrorCode } from './client';

let unauthorizedListener: (() => void) | null = null;
let currentLocale: Lang = 'de';

/** The auth state subscribes here: a 401 on a signed-in request signs the app out. */
export function onUnauthorized(listener: (() => void) | null) {
  unauthorizedListener = listener;
}

export function setApiLocale(lang: Lang) {
  currentLocale = lang;
}

const client = createApiClient({
  baseUrl: API_BASE,
  fetch: (...args) => fetch(...args),
  getToken,
  isOnline: async () => {
    const state = await NetInfo.fetch();
    // null = unknown (e.g. still probing): try the request.
    return state.isConnected !== false && state.isInternetReachable !== false;
  },
  onUnauthorized: () => {
    void setToken(null);
    unauthorizedListener?.();
  },
  getLocale: () => currentLocale,
});

const json = <T>(path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown, timeoutMs?: number) =>
  client.request<T>(path, { method, body, timeoutMs });

export const api = {
  // Content
  content: (lang: Lang) => client.request<unknown>(`/api/app/v1/content/${lang}`, { auth: false }),

  // Auth (app endpoints)
  login: (email: string, password: string) => json<AuthResponse>('/api/app/v1/auth/login', 'POST', { email, password }),
  register: (body: RegisterBody) => json<{ ok: true; verification: 'code'; signupToken?: string }>('/api/app/v1/auth/register', 'POST', body),
  // Without the signupToken of the register answer the account ends up without a password.
  verifyCode: (email: string, code: string, signupToken: string | null) =>
    json<AuthResponse>('/api/app/v1/auth/verify-code', 'POST', signupToken ? { email, code, signupToken } : { email, code }),
  forgot: (email: string, locale: Lang) => json<{ ok: true }>('/api/app/v1/auth/forgot', 'POST', { email, locale }),
  native: (body: NativeAuthBody) => json<AuthResponse & { created: boolean }>('/api/app/v1/auth/native', 'POST', body),
  logout: () => json<{ ok: true }>('/api/app/v1/auth/logout', 'POST', {}),

  // Account (website endpoints with the bearer token)
  me: () => client.request<MeResponse>('/api/me'),
  deleteAccount: (password?: string) =>
    json<{ ok: true; storeSubscription?: 'app_store' | 'play_store' | null }>('/api/me', 'DELETE', password ? { password } : {}),

  // Readings and journal
  readings: () => client.request<{ readings: SavedReadingDto[] }>('/api/readings'),
  saveReading: (body: SaveReadingBody) => json<{ id: string }>('/api/readings', 'POST', body),
  deleteReading: (id: string) => json<{ ok: true }>(`/api/readings/${encodeURIComponent(id)}`, 'DELETE'),
  updateJournal: (id: string, patch: JournalPatch) => json<ReadingNoteDto>(`/api/readings/${encodeURIComponent(id)}`, 'PATCH', patch),
  // The server may take up to 45 s for a large spread (timeoutFor in interpretationRules.ts).
  interpretation: (body: InterpretationBody) => json<InterpretationResponse>('/api/readings/interpretation', 'POST', body, 55_000),
  // A premium spread opened with a single-reading credit (the server uses the credit up once per key).
  unlockReading: (body: UnlockBody) => json<UnlockResponse>('/api/readings/unlock', 'POST', body),
  recordDailyCard: (cardId: number, reversed: boolean) => json<unknown>('/api/journal/daily-card', 'POST', { cardId, reversed }),

  // Profile: birth data (website endpoint; null clears a field).
  updateBirth: (birth: { date: string | null; time: string | null; place: string | null }) => json<{ ok: true }>('/api/me/astro', 'PATCH', { birth }),

  // Astrology, moon, tools, lexicon, insights (milestone 3; public unless noted).
  horoscope: (lang: Lang, sign: string, period: Period) =>
    client.request<Horoscope>(`/api/app/v1/horoscope/${lang}/${encodeURIComponent(sign)}?period=${period}`, { auth: false }),
  signs: (lang: Lang) => client.request<SignsBundle>(`/api/app/v1/signs/${lang}`, { auth: false }),
  ascendant: (q: { date: string; time: string; tz: string; lat: number; lon: number; lang: Lang }) =>
    client.request<AscendantResult>(
      `/api/app/v1/astro/ascendant?${new URLSearchParams({ date: q.date, time: q.time, tz: q.tz, lat: String(q.lat), lon: String(q.lon), lang: q.lang }).toString()}`,
      { auth: false },
    ),
  moon: (lang: Lang, year: number, month: number) => client.request<MoonMonth>(`/api/app/v1/moon/${lang}?year=${year}&month=${month}`, { auth: false }),
  tools: (lang: Lang) => client.request<ToolsBundle>(`/api/app/v1/tools/${lang}`, { auth: false }),
  lexicon: (lang: Lang, cardId: number) => client.request<LexiconEntry>(`/api/app/v1/lexicon/${lang}/${cardId}`, { auth: false }),
  // Bearer required.
  insights: (month: string, lang: Lang) => client.request<InsightsResponse>(`/api/app/v1/insights?month=${month}&lang=${lang}`),

  // Push (bearer required). Sign-out: unregister first, then logout.
  registerPush: (body: PushRegistrationBody) => json<{ ok: true }>('/api/app/v1/push', 'POST', body),
  unregisterPush: (expoPushToken: string) => json<{ ok: true }>('/api/app/v1/push', 'DELETE', { expoPushToken }),
};

export { getToken, setToken };
