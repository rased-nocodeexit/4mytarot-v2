import { useMemo } from 'react';

import { bundledContent } from '@/content/bundled';
import type { NewYearSpread, ReadingFlowContent, SpreadsCopy } from '@/content/types';
import { useContent } from '@/state/content';
import { useLang } from '@/state/settings';

/**
 * The milestone-4 parts of the content (reading steps, spread page copy, New Year spread):
 * from the current snapshot, or the bundled one when a stored older copy lacks them.
 */
export function useReadingContent(): { reading: ReadingFlowContent; spreadsCopy: SpreadsCopy; newYear: NewYearSpread } {
  const { content } = useContent();
  const lang = useLang();
  return useMemo(() => {
    const fallback = content.reading && content.spreadsCopy && content.newYearSpread ? null : bundledContent(lang);
    return {
      reading: (content.reading ?? fallback?.reading)!,
      spreadsCopy: (content.spreadsCopy ?? fallback?.spreadsCopy)!,
      newYear: (content.newYearSpread ?? fallback?.newYearSpread)!,
    };
  }, [content, lang]);
}

/** A text of the reading tool's copy ("chooseTheme", "layout.premium" …) with {count} filled. */
export function copyText(copy: Record<string, string>, key: string, params?: Record<string, string | number>): string {
  const text = copy[key] ?? '';
  return params ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m)) : text;
}
