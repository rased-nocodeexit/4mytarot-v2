import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { setApiLocale } from '@/api';
import { isLang, type Lang } from '@/content/types';
import { languageFromLocales, translate } from '@/i18n/translate';
import type { Params, StringKey } from '@/i18n/types';
import { isSign, type Sign } from '@/lib/astro';
import { randomId } from '@/lib/random';

/** Preferences kept on the device. */
export interface Settings {
  /** Chosen language; null follows the device language. */
  lang: Lang | null;
  onboarded: boolean;
  /** Daily reminder "HH:MM", or null when off. */
  reminderTime: string | null;
  /** Random id of this installation (keys the daily card when nobody is signed in). */
  installId: string;
  /** Birth data kept on the device (signed out; signed in it lives in the account). */
  birth: Birth;
  /** Signs chosen by hand on the device (signed out; signed in they are the account's sign overrides). */
  signs: ChosenSigns;
  /** Colour scheme: the website's choices (dark is its default). */
  appearance: Appearance;
  /** 18+ confirmed on this device (the website's age gate before a reading; signed in, the account's flag counts too). */
  ageConfirmed: boolean;
}

export type Appearance = 'system' | 'dark' | 'light';
export const APPEARANCES: readonly Appearance[] = ['system', 'dark', 'light'];

export interface Birth {
  /** YYYY-MM-DD */
  date: string | null;
  /** HH:MM local time at the birth place */
  time: string | null;
  place: string | null;
}

export const EMPTY_BIRTH: Birth = { date: null, time: null, place: null };

/** Sun, moon and rising sign picked by hand (the website's manual mode); null = not chosen. */
export interface ChosenSigns {
  sun: Sign | null;
  moon: Sign | null;
  rising: Sign | null;
}

export const NO_SIGNS: ChosenSigns = { sun: null, moon: null, rising: null };

function parseSigns(value: unknown): ChosenSigns {
  if (!value || typeof value !== 'object') return NO_SIGNS;
  const v = value as Record<string, unknown>;
  return { sun: isSign(v.sun) ? v.sun : null, moon: isSign(v.moon) ? v.moon : null, rising: isSign(v.rising) ? v.rising : null };
}

function parseBirth(value: unknown): Birth {
  if (!value || typeof value !== 'object') return EMPTY_BIRTH;
  const b = value as Partial<Birth>;
  const str = (v: unknown, re?: RegExp) => (typeof v === 'string' && v && (!re || re.test(v)) ? v : null);
  return { date: str(b.date, /^\d{4}-\d{2}-\d{2}$/), time: str(b.time, /^\d{2}:\d{2}$/), place: str(b.place)?.slice(0, 200) ?? null };
}

const KEY = 'settings.v1';

const deviceLanguage = (): Lang => languageFromLocales(getLocales().map((l) => l.languageTag));

function parse(raw: string | null): Settings | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<Settings>;
    if (typeof value.installId !== 'string') return null;
    return {
      lang: isLang(value.lang) ? value.lang : null,
      onboarded: value.onboarded === true,
      reminderTime: typeof value.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(value.reminderTime) ? value.reminderTime : null,
      installId: value.installId,
      birth: parseBirth(value.birth),
      signs: parseSigns(value.signs),
      appearance: value.appearance === 'light' || value.appearance === 'system' ? value.appearance : 'dark',
      ageConfirmed: value.ageConfirmed === true,
    };
  } catch {
    return null;
  }
}

interface SettingsContextValue {
  ready: boolean;
  settings: Settings;
  /** The language the UI shows. */
  lang: Lang;
  update: (patch: Partial<Settings>) => Promise<void>;
  t: (key: StringKey, params?: Params) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(() => ({ lang: null, onboarded: false, reminderTime: null, installId: randomId(), birth: EMPTY_BIRTH, signs: NO_SIGNS, appearance: 'dark', ageConfirmed: false }));
  // The latest settings for update() (state updates are asynchronous).
  const current = useRef(settings);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then(async (raw) => {
        const stored = parse(raw);
        if (!alive) return;
        if (stored) {
          current.current = stored;
          setSettings(stored);
        } else await AsyncStorage.setItem(KEY, JSON.stringify(current.current));
      })
      .catch(() => undefined)
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const update = useCallback(async (patch: Partial<Settings>) => {
    const next = { ...current.current, ...patch };
    current.current = next;
    setSettings(next);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  const lang = settings.lang ?? deviceLanguage();
  useEffect(() => setApiLocale(lang), [lang]);

  const t = useCallback((key: StringKey, params?: Params) => translate(lang, key, params), [lang]);

  const value = useMemo(() => ({ ready, settings, lang, update, t }), [ready, settings, lang, update, t]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error('useSettings outside SettingsProvider');
  return value;
}

/** The UI language, or English outside the provider (shared UI parts). */
export const useLang = (): Lang => useContext(SettingsContext)?.lang ?? 'en';

/** Shorthand for components that only need texts. */
export const useT = () => useSettings().t;

/** The UI language outside React (e.g. while routing an incoming link): stored choice, else the device's. */
export async function storedLanguage(): Promise<Lang> {
  const stored = parse(await AsyncStorage.getItem(KEY).catch(() => null));
  return stored?.lang ?? deviceLanguage();
}
