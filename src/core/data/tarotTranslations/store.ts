import { TarotCardTranslation, TarotTranslations } from './types';
import type { Language } from '../../i18n/types';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from '../../i18n/types';

/**
 * Loading and reading the per-language card tables.
 *
 * Split out from ./index so that ./utils can reach getCardTranslation without importing the
 * barrel. When utils imported from ./index — which re-exports utils in turn — Rollup put the
 * two halves of that cycle in different chunks and warned that the resulting execution order
 * was likely to break at runtime. Nothing here imports ./index or ./utils, so the cycle is
 * gone; ./index is now a plain barrel over this module, ./utils and ./types.
 */

// ~300 KB of card meanings per language. All six used to sit in the entry chunk, so every
// visitor downloaded five decks they could not read.
const LOADERS: Record<Language, () => Promise<TarotTranslations>> = {
  de: () => import('./de').then((m) => m.tarotDE),
  en: () => import('./en').then((m) => m.tarotEN),
  es: () => import('./es').then((m) => m.tarotES),
  it: () => import('./it').then((m) => m.tarotIT),
  fr: () => import('./fr').then((m) => m.frTarotTranslations),
  tr: () => import('./tr').then((m) => m.trTarotTranslations),
};

// Read synchronously by getCardTranslation() during render; populated by loadTarotTranslations().
const translationsByLanguage = {} as Record<Language, TarotTranslations>;

const inFlight = new Map<Language, Promise<void>>();

/**
 * Does this language actually cover the whole deck?
 *
 * Every table covers the whole deck today (Italian was missing cards 40-42 until Nov 2026, and
 * served German for them on Italian pages). getCardTranslation still falls back to German for a
 * missing card as a last resort, which only works if German is in memory, so an incomplete
 * language drags German in with it. tarotTranslations.test.ts fails on any such gap.
 *
 * The deck is imported dynamically on purpose. LanguageProvider imports this module just to
 * get at loadTarotTranslations, so a static import here would drag all 78 cards of deck
 * metadata (~17 KB gzipped) into the entry chunk for every visitor — including the homepage,
 * which never shows a card.
 */
async function coversWholeDeck(table: TarotTranslations): Promise<boolean> {
  const { tarotDeck } = await import('../tarotDeck');
  return tarotDeck.every((card) => table[card.id] !== undefined);
}

/**
 * A card that could not be resolved because the tables were never loaded.
 *
 * This should be unreachable: every route that reads card data loads the tables first (see
 * lazyTarotPage in App.tsx). It exists so that a route which somehow slips through degrades
 * into visibly-empty card text — loudly, in the console — instead of throwing on
 * `translation.name` and blanking the whole page.
 */
const UNRESOLVED_CARD: TarotCardTranslation = Object.freeze({
  name: '',
  keywords: [],
  upright: '',
  reversed: '',
  advice: '',
  loveContext: '',
  careerContext: '',
  spiritualContext: '',
});

/** Are any card tables in memory? Tells us whether the current page reads card data at all. */
export function hasAnyTarotTranslationsLoaded(): boolean {
  return Object.keys(translationsByLanguage).length > 0;
}

function fetchLanguage(lang: Language): Promise<void> {
  if (translationsByLanguage[lang]) return Promise.resolve();

  const existing = inFlight.get(lang);
  if (existing) return existing;

  const pending = LOADERS[lang]()
    .then((table) => {
      translationsByLanguage[lang] = table;
    })
    .finally(() => {
      inFlight.delete(lang);
    });

  inFlight.set(lang, pending);
  return pending;
}

/**
 * Fetch one language's card meanings, plus German if that language has holes in the deck.
 */
export async function loadTarotTranslations(lang: Language): Promise<void> {
  await fetchLanguage(lang);

  if (lang !== DEFAULT_LANGUAGE && !(await coversWholeDeck(translationsByLanguage[lang]))) {
    await fetchLanguage(DEFAULT_LANGUAGE);
  }
}

/**
 * Pull every language's card meanings — ~1.9 MB. Admin variant reporting only; see the note
 * on loadAllTranslations in @/i18n/translations.
 */
export async function loadAllTarotTranslations(): Promise<void> {
  await Promise.all(SUPPORTED_LANGUAGES.map(fetchLanguage));
}

/**
 * Get the translation for a specific tarot card in the given language.
 * Falls back to German if the translation is not available.
 */
export function getCardTranslation(
  cardId: number,
  language: Language
): TarotCardTranslation {
  const translations = translationsByLanguage[language] || translationsByLanguage[DEFAULT_LANGUAGE];
  const card = translations?.[cardId] ?? translationsByLanguage[DEFAULT_LANGUAGE]?.[cardId];
  if (card) return card;

  // Reaching here means a route rendered card data without loading the tables — i.e. it needs
  // lazyTarotPage in App.tsx and isn't using it. Say so plainly rather than throwing: the page
  // survives with blank card text, which is recoverable, where a crash on `.name` is not.
  console.error(
    `[tarotTranslations] No card ${cardId} for "${language}" — tables were never loaded. ` +
      `The route rendering this card must be registered with lazyTarotPage() in App.tsx.`
  );
  return UNRESOLVED_CARD;
}

/**
 * Get all translations for a specific language.
 */
export function getAllTranslations(language: Language): TarotTranslations {
  return translationsByLanguage[language] || translationsByLanguage[DEFAULT_LANGUAGE];
}

/**
 * Check if translations exist for a given language.
 */
export function hasTranslations(language: Language): boolean {
  return translationsByLanguage[language] !== undefined;
}
