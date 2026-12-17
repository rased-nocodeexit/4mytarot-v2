import type { Lang } from '@/content/types';

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

/**
 * One feature's texts in all six languages: English defines the shape, the others must match it
 * (TypeScript and i18n.test.ts check completeness and placeholders). Each feature has its own
 * file so features can be worked on side by side; they are merged under their namespace
 * (`t('forYou.title')`) in strings/<lang>.ts.
 */
export type FeatureTable<E> = { en: E } & Record<Exclude<Lang, 'en'>, Widen<E>>;

export const defineStrings = <E>(table: FeatureTable<E>): FeatureTable<E> => table;
