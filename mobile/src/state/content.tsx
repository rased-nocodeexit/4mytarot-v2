import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api } from '@/api';
import { initialContent, loadContent } from '@/content/store';
import type { AppContent, ContentCard, ContentSpread } from '@/content/types';

import { useSettings } from './settings';

interface ContentContextValue {
  content: AppContent;
  card: (id: number) => ContentCard | undefined;
  spread: (id: string) => ContentSpread | undefined;
}

const ContentContext = createContext<ContentContextValue | null>(null);

/**
 * Card and spread texts in the UI language: the bundled snapshot at once (offline first),
 * then the stored or freshly downloaded snapshot when it is newer.
 */
export function ContentProvider({ children }: { children: ReactNode }) {
  const { lang } = useSettings();
  const [loaded, setLoaded] = useState<AppContent | null>(null);
  const bundled = useMemo(() => initialContent(lang), [lang]);

  useEffect(() => {
    let alive = true;
    loadContent(lang, () => api.content(lang)).then((next) => {
      if (alive) setLoaded(next);
    });
    return () => {
      alive = false;
    };
  }, [lang]);

  const content = loaded && loaded.lang === lang ? loaded : bundled;

  const value = useMemo<ContentContextValue>(() => {
    const spreads = new Map(content.spreads.map((s) => [s.id, s]));
    return {
      content,
      card: (id) => content.cards[id],
      spread: (id) => spreads.get(id),
    };
  }, [content]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentContextValue {
  const value = useContext(ContentContext);
  if (!value) throw new Error('useContent outside ContentProvider');
  return value;
}
