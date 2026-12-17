import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';

import { api } from '@/api';
import type { ToolsBundle } from '@/api/astroTypes';
import { useSettings } from '@/state/settings';

import { DECK_SIZE, type Lang } from './types';

/**
 * Texts of the card tools (yes/no, love tarot, birth card, year card): the snapshot shipped
 * with the app (assets/content/tools-<lang>.json, `npm run app:tools` in the repository root),
 * so every tool works offline; a newer copy from GET /api/app/v1/tools/<lang> replaces it in the
 * background, with the same rules as the card content (src/content/store.ts).
 */
const BUNDLED: Record<Lang, () => ToolsBundle> = {
  de: () => require('@/assets/content/tools-de.json') as ToolsBundle,
  en: () => require('@/assets/content/tools-en.json') as ToolsBundle,
  es: () => require('@/assets/content/tools-es.json') as ToolsBundle,
  fr: () => require('@/assets/content/tools-fr.json') as ToolsBundle,
  it: () => require('@/assets/content/tools-it.json') as ToolsBundle,
  tr: () => require('@/assets/content/tools-tr.json') as ToolsBundle,
};

export const TOOLS_SCHEMA = 1;
const MAJORS = 22;
const key = (lang: Lang) => `tools.v1.${lang}`;

/** A usable tools bundle for this language, or null. */
export function validateTools(raw: unknown, lang: Lang): ToolsBundle | null {
  if (!raw || typeof raw !== 'object') return null;
  const t = raw as Partial<ToolsBundle>;
  if (typeof t.version !== 'string' || t.lang !== lang || t.schema !== TOOLS_SCHEMA) return null;
  if (!Array.isArray(t.names) || t.names.length !== DECK_SIZE) return null;
  if (!t.yesNo || !Array.isArray(t.yesNo.cards) || t.yesNo.cards.length !== DECK_SIZE) return null;
  if (!t.love || !Array.isArray(t.love.cards) || t.love.cards.length !== DECK_SIZE) return null;
  if (!t.birthCard || !Array.isArray(t.birthCard.cards) || t.birthCard.cards.length !== MAJORS) return null;
  if (!t.yearCard || !Array.isArray(t.yearCard.cards) || t.yearCard.cards.length !== MAJORS) return null;
  const byId = <T extends { id: number }>(list: T[]) => [...list].sort((a, b) => a.id - b.id);
  return {
    ...(t as ToolsBundle),
    yesNo: { ...t.yesNo, cards: byId(t.yesNo.cards) },
    love: { ...t.love, cards: byId(t.love.cards) },
    birthCard: { ...t.birthCard, cards: byId(t.birthCard.cards) },
    yearCard: { ...t.yearCard, cards: byId(t.yearCard.cards) },
  };
}

export function bundledTools(lang: Lang): ToolsBundle {
  const tools = validateTools(BUNDLED[lang](), lang);
  if (!tools) throw new Error(`bundled tools for ${lang} are invalid`);
  return tools;
}

/** The tools bundle in the UI language: the bundled one at once, a newer download when there is one. */
export function useTools(): ToolsBundle {
  const { lang } = useSettings();
  const bundled = useMemo(() => bundledTools(lang), [lang]);
  const [loaded, setLoaded] = useState<ToolsBundle | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(key(lang));
        const stored = raw ? (JSON.parse(raw) as { base: string; tools: unknown }) : null;
        const copy = stored && stored.base === bundled.version ? validateTools(stored.tools, lang) : null;
        if (copy && alive) setLoaded(copy);
        const remote = validateTools(await api.tools(lang), lang);
        if (!remote || !alive) return;
        if (remote.version === bundled.version) {
          await AsyncStorage.removeItem(key(lang));
          setLoaded(null);
        } else {
          await AsyncStorage.setItem(key(lang), JSON.stringify({ base: bundled.version, tools: remote }));
          setLoaded(remote);
        }
      } catch {
        // Offline: the bundled (or stored) texts stay.
      }
    })();
    return () => {
      alive = false;
    };
  }, [lang, bundled]);

  return loaded && loaded.lang === lang ? loaded : bundled;
}
