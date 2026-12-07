import type { DETranslations } from './de';
import type { Language } from '../types';
import { SUPPORTED_LANGUAGES } from '../types';

export type TranslationKey = keyof DETranslations;

// Translation values can be strings or string arrays (for variants)
export type TranslationValue = string | readonly string[];

export type TranslationTable = Record<TranslationKey, TranslationValue>;

// Each table is ~450-500 KB of text. Importing all six eagerly put ~2.9 MB into the entry
// chunk, of which a visitor can use exactly one language. They are fetched per language
// instead — see loadTranslations.
//
// `import type` above is erased at build time, so the DETranslations type costs nothing;
// only these dynamic imports pull actual translation text.
const LOADERS: Record<Language, () => Promise<TranslationTable>> = {
  de: () => import('./de').then((m) => m.de as TranslationTable),
  en: () => import('./en').then((m) => m.en as TranslationTable),
  es: () => import('./es').then((m) => m.es as TranslationTable),
  it: () => import('./it').then((m) => m.it as TranslationTable),
  fr: () => import('./fr').then((m) => m.fr as TranslationTable),
  tr: () => import('./tr').then((m) => m.tr as TranslationTable),
};

// Read synchronously by t()/tRaw() during render, so a language MUST be loaded before
// anything renders in it — main.tsx does that for the initial language and LanguageProvider
// does it for a switch. A language that has not been loaded is simply absent: the type is
// the same lie the old eager version told (it also cast), which keeps every consumer
// compiling unchanged, but callers must tolerate `undefined` at runtime.
export const translations = {} as Record<Language, TranslationTable>;

const inFlight = new Map<Language, Promise<void>>();

export function isTranslationLoaded(lang: Language): boolean {
  return translations[lang] !== undefined;
}

/**
 * Fetch one language's table into `translations`. Idempotent, and concurrent callers for
 * the same language share a single request.
 */
export function loadTranslations(lang: Language): Promise<void> {
  if (translations[lang]) return Promise.resolve();

  const existing = inFlight.get(lang);
  if (existing) return existing;

  const pending = LOADERS[lang]()
    .then((table) => {
      translations[lang] = table;
    })
    .finally(() => {
      inFlight.delete(lang);
    });

  inFlight.set(lang, pending);
  return pending;
}

/**
 * Pull every language at once — ~2.9 MB.
 *
 * Only the admin variant reporting needs this: it compares all six languages side by side
 * and reads `translations[lang]` for each. Those readers fall back to `{}` on a missing
 * language, so without this they would silently report zeroes rather than fail. Never call
 * it from a public page.
 */
export async function loadAllTranslations(): Promise<void> {
  await Promise.all(SUPPORTED_LANGUAGES.map(loadTranslations));
}
