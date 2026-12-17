import type { en } from './strings/en';

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

/** Every language table has exactly this shape (English is the reference). */
export type Strings = Widen<typeof en>;

type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

/** "today.eyebrow", "spreads.categories.love", … */
export type StringKey = Leaves<Strings>;

export type Params = Record<string, string | number>;
