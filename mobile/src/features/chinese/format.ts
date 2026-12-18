import type { SignsBundle } from '@/api/astroTypes';

/** "2027-02-06" → "6. Februar 2027" in the UI language (dates are calendar days, no time zone shift). */
export function formatDay(iso: string, lang: string): string {
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
}

/** Element and yin/yang names of the language, collected from the twelve animals (all five elements occur). */
export function chineseNames(bundle: Pick<SignsBundle, 'chinese'>) {
  const elements: Record<string, string> = {};
  const yinYang: Record<string, string> = {};
  const animals: Record<string, string> = {};
  for (const s of bundle.chinese ?? []) {
    elements[s.element.key] = s.element.name;
    yinYang[s.yinYang.key] = s.yinYang.name;
    animals[s.key] = s.name;
  }
  return { elements, yinYang, animals };
}
