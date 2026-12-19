import NetInfo from '@react-native-community/netinfo';

import { API_BASE } from '@/config';
import type { Lang } from '@/content/types';
import type { ResolvedWebLink } from '@/lib/webLinks';

import type { AscendantResult, Horoscope, InsightsResponse, LexiconEntry, MoonMonth, Period, SignsBundle, ToolsBundle } from './astroTypes';
import type { AccountSettings, DailyCardRecord, DailyCardState, PaymentsResponse, ProfilePatch } from './accountTypes';
import { createApiClient } from './client';
import type { CompatAnalysis, CompatAnalysisBody, CompatBundle, SavedCompatAnalysis } from './compatTypes';
import type { MoonYear, SignEssay } from './cosmosTypes';
import type { AppPageDoc, AppPageId, Article, ArticleKind, ArticleList, Combinations, ContactBody, LegalDoc, LegalPageId, NewsletterBody } from './libraryTypes';
import type { PartnerRegisterBody, PartnerResponse } from './partnerTypes';
import type { AstroChartAnalysis, LifeArea, PersonalArchive, PersonalNew, PersonalResponse, PersonalType } from './personalTypes';
import type { ReadingInterpretationBody, ReadingResult, ReadingResultBody } from './readingTypes';
import type { SharedAstro, SharedCompatibility, SharedKind, ShareLinkRequest } from './shareTypes';
import { getToken, setToken } from './token';
import type {
  ApiUser,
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
  // The reset mail's token (universal link to the reset page): only ever in this body, never a URL; no bearer.
  resetPassword: (token: string, password: string) =>
    client.request<AuthResponse>('/api/app/v1/auth/reset', { method: 'POST', body: { token, password }, auth: false }),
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
  // area (period day only): the sign's life-area horoscope.
  horoscope: (lang: Lang, sign: string, period: Period, area?: LifeArea | null) =>
    client.request<Horoscope>(`/api/app/v1/horoscope/${lang}/${encodeURIComponent(sign)}?period=${period}${area ? `&area=${area}` : ''}`, { auth: false }),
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

  // ---- Milestone 4 (docs/app/API.md "Milestone 4") ----
  // Reading: the result of a drawn reading (bearer optional: signed in, the unlock decides) and the AI interpretation.
  readingResult: (body: ReadingResultBody) => json<ReadingResult>('/api/app/v1/reading/result', 'POST', body, 30_000),
  readingInterpretation: (body: ReadingInterpretationBody) => json<InterpretationResponse>('/api/app/v1/reading/interpretation', 'POST', body, 55_000),
  // Signs: long essays per sign (western or Chinese animal).
  signEssay: (lang: Lang, sign: string) => client.request<SignEssay>(`/api/app/v1/signs/${lang}/${encodeURIComponent(sign)}`, { auth: false }),
  // Compatibility (no AI).
  compat: (lang: Lang) => client.request<CompatBundle>(`/api/app/v1/compat/${lang}`, { auth: false }),
  compatAnalysis: (body: CompatAnalysisBody) => json<CompatAnalysis>('/api/app/v1/compat/analysis', 'POST', body),
  compatSaved: () => client.request<{ analyses: SavedCompatAnalysis[] }>('/api/compatibility-analyses'),
  compatSave: (save: unknown) => json<{ id: string }>('/api/compatibility-analyses', 'POST', save),
  compatDelete: (id: string) => json<{ ok: true }>(`/api/compatibility-analyses/${encodeURIComponent(id)}`, 'DELETE'),
  // Public share links (website endpoint with the bearer token) and the shared analyses (public).
  shareLink: (body: ShareLinkRequest) => json<{ url: string }>('/api/share', 'POST', body),
  unshareLink: (body: ShareLinkRequest) => json<{ ok: true }>('/api/share', 'DELETE', body),
  shared: <K extends SharedKind>(kind: K, shareId: string, lang: Lang) =>
    client.request<K extends 'astro' ? SharedAstro : SharedCompatibility>(`/api/app/v1/share/${kind}/${encodeURIComponent(shareId)}?lang=${lang}`, { auth: false }),
  // Moon year: next full moons, eclipses, retrogrades.
  moonYear: (lang: Lang, year?: number) => client.request<MoonYear>(`/api/app/v1/moon/${lang}/year${year ? `?year=${year}` : ''}`, { auth: false }),
  // Library.
  combinations: (lang: Lang) => client.request<Combinations>(`/api/app/v1/combinations/${lang}`, { auth: false }),
  articles: (lang: Lang) => client.request<ArticleList>(`/api/app/v1/articles/${lang}`, { auth: false }),
  article: (lang: Lang, kind: ArticleKind, slug: string) =>
    client.request<Article>(`/api/app/v1/articles/${lang}/${kind}/${encodeURIComponent(slug)}`, { auth: false }),
  legal: (lang: Lang, page: LegalPageId) => client.request<LegalDoc>(`/api/app/v1/legal/${lang}/${page}`, { auth: false }),
  /** About, FAQ, "Why 4mytarot" (Milestone 5). */
  page: (lang: Lang, page: AppPageId) => client.request<AppPageDoc>(`/api/app/v1/pages/${lang}/${page}`, { auth: false }),
  /** The app screen of a website page (universal links below a claimed folder, src/lib/webLinks.ts). */
  resolveLink: (url: string) => client.request<ResolvedWebLink>(`/api/app/v1/link?url=${encodeURIComponent(url)}`, { auth: false, timeoutMs: 4000 }),
  contact: (body: ContactBody) => client.request<{ ok: boolean; error?: string; fields?: string[] }>('/api/app/v1/contact', { method: 'POST', body, auth: false }),
  newsletter: (body: NewsletterBody) => client.request<{ ok: boolean }>('/api/app/v1/newsletter', { method: 'POST', body, auth: false }),
  resendVerification: (email: string, locale: Lang) => client.request<{ ok: true }>('/api/app/v1/auth/resend-verification', { method: 'POST', body: { email, locale }, auth: false }),
  // Daily card shared with the website (bearer): today's card and the streak.
  dailyCard: () => client.request<DailyCardState>('/api/journal/daily-card'),
  recordDaily: (cardId: number, reversed: boolean) => json<DailyCardRecord>('/api/journal/daily-card', 'POST', { cardId, reversed }),
  // Personal premium content (bearer). generate=false only reads a stored text.
  personal: (type: PersonalType, q: { lang: Lang; area?: LifeArea; generate?: boolean }) =>
    client.request<PersonalResponse>(
      `/api/app/v1/personal/${type}?${new URLSearchParams({ lang: q.lang, ...(q.area ? { area: q.area } : {}), ...(q.generate === false ? { generate: '0' } : {}) }).toString()}`,
      { timeoutMs: 60_000 },
    ),
  personalPost: (type: PersonalType, body: Record<string, unknown>) => json<PersonalResponse>(`/api/app/v1/personal/${type}`, 'POST', body, 60_000),
  personalArchive: (type: 'weekly-impulse' | 'monthly-message', lang: Lang, page = 0) =>
    client.request<PersonalArchive>(`/api/app/v1/personal/archive?type=${type}&lang=${lang}&page=${page}`),
  personalNew: () => client.request<PersonalNew>('/api/app/v1/personal/new'),
  personalSeen: (types: ('weeklyImpulse' | 'monthlyMessage')[]) => json<{ ok: true }>('/api/app/v1/personal/seen', 'POST', { types }),
  astroChart: (q: { sun: string; moon: string; rising?: string | null; lang: Lang }) =>
    client.request<{ analysis: AstroChartAnalysis | null }>(
      `/api/personal/astro-chart?${new URLSearchParams({ sun: q.sun, moon: q.moon, lang: q.lang, ...(q.rising ? { rising: q.rising } : {}) }).toString()}`,
    ),
  astroChartGenerate: (body: { sunSign: string; moonSign: string; risingSign?: string | null; language: Lang }) =>
    json<AstroChartAnalysis>('/api/personal/astro-chart', 'POST', body, 60_000),
  // Account settings (bearer).
  accountSettings: () => client.request<AccountSettings>('/api/app/v1/account/settings'),
  updateProfile: (patch: ProfilePatch) => json<{ ok: true; user: ApiUser }>('/api/me/profile', 'PATCH', patch),
  updateAstro: (body: { birth?: { date: string | null; time: string | null; place: string | null }; signs?: { sun?: string | null; moon?: string | null; rising?: string | null } }) =>
    json<{ ok: true }>('/api/me/astro', 'PATCH', body),
  changePassword: (currentPassword: string, newPassword: string) => json<{ ok: true }>('/api/me/password', 'POST', { currentPassword, newPassword }),
  payments: () => client.request<PaymentsResponse>('/api/me/payments'),
  ageVerified: () => json<{ ok: true }>('/api/me/age-verified', 'POST', {}),

  // Partner area (bearer; docs/app/API.md "Partner area"). The application needs no account.
  partner: (lang: Lang) => client.request<PartnerResponse>(`/api/app/v1/partner?lang=${lang}`),
  partnerRegister: (body: PartnerRegisterBody) =>
    client.request<{ success: true }>('/api/app/v1/partner/register', { method: 'POST', body, auth: false }),

  // Push (bearer required). Sign-out: unregister first, then logout.
  registerPush: (body: PushRegistrationBody) => json<{ ok: true }>('/api/app/v1/push', 'POST', body),
  unregisterPush: (expoPushToken: string) => json<{ ok: true }>('/api/app/v1/push', 'DELETE', { expoPushToken }),
};

export { getToken, setToken };
