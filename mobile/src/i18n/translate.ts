/** Lookup and interpolation (pure; used by the React provider and the tests). */
import { isLang, type Lang } from '@/content/types';

import { STRINGS } from './strings';
import type { Params, StringKey, Strings } from './types';

export function lookup(table: Strings, key: string): string | undefined {
  let node: unknown = table;
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object') return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : undefined;
}

export function interpolate(text: string, params?: Params): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}

export function translate(lang: Lang, key: StringKey, params?: Params): string {
  // A count of exactly 1 takes the key's singular form ("…One") when it has one: "1 reading", not "1 readings".
  const singular = params?.count === 1 ? (lookup(STRINGS[lang], `${key}One`) ?? lookup(STRINGS.en, `${key}One`)) : undefined;
  const text = singular ?? lookup(STRINGS[lang], key) ?? lookup(STRINGS.en, key) ?? key;
  return interpolate(text, params);
}

/** The app language for a list of device locales ("de-CH", "tr", …): the first supported one, else English. */
export function languageFromLocales(tags: readonly (string | null | undefined)[]): Lang {
  for (const tag of tags) {
    const code = tag?.toLowerCase().split(/[-_]/)[0];
    if (isLang(code)) return code;
  }
  return 'en';
}

export const LANGUAGE_NAMES: Record<Lang, string> = {
  de: 'Deutsch',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  it: 'Italiano',
  tr: 'Türkçe',
};
