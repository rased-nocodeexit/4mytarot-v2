/**
 * Resolves URL slugs from earlier releases to the ones the routes use today.
 *
 * An older version of the site addressed the astrology pages by their TRANSLATED
 * sign name (/it/segni-zodiacali/sagittario, /de/horoskope/liebe/loewe) and used
 * different life-area slugs (/es/horoscopos/trabajo/…, /fr/horoscopes/travail/…).
 * Those URLs are still in Google's index and still linked from other sites, and the
 * current routes use the English sign key, so they resolve to nothing.
 *
 * The prerender edge function already 301s them — but ONLY for crawlers, because
 * that is the only traffic nginx sends it. A real visitor following the same link
 * got the SPA, which matched the route (`:area/:sign` matches anything), failed to
 * recognise the parameters, and rendered "not found". This module gives the app the
 * same knowledge so it can redirect instead.
 *
 * Keep the tables in sync with supabase/functions/prerender/index.ts — the edge
 * function is Deno and cannot import from src/, so the data is deliberately
 * duplicated rather than shared.
 */

import { Language } from '@core/i18n/types';

export type LifeArea = 'love' | 'career' | 'finance' | 'health';

const WESTERN_SIGN_NAMES: Record<Language, Record<string, string>> = {
  de: { aries: 'Widder', taurus: 'Stier', gemini: 'Zwillinge', cancer: 'Krebs', leo: 'Löwe', virgo: 'Jungfrau', libra: 'Waage', scorpio: 'Skorpion', sagittarius: 'Schütze', capricorn: 'Steinbock', aquarius: 'Wassermann', pisces: 'Fische' },
  en: { aries: 'Aries', taurus: 'Taurus', gemini: 'Gemini', cancer: 'Cancer', leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Scorpio', sagittarius: 'Sagittarius', capricorn: 'Capricorn', aquarius: 'Aquarius', pisces: 'Pisces' },
  es: { aries: 'Aries', taurus: 'Tauro', gemini: 'Géminis', cancer: 'Cáncer', leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Escorpio', sagittarius: 'Sagitario', capricorn: 'Capricornio', aquarius: 'Acuario', pisces: 'Piscis' },
  it: { aries: 'Ariete', taurus: 'Toro', gemini: 'Gemelli', cancer: 'Cancro', leo: 'Leone', virgo: 'Vergine', libra: 'Bilancia', scorpio: 'Scorpione', sagittarius: 'Sagittario', capricorn: 'Capricorno', aquarius: 'Acquario', pisces: 'Pesci' },
  fr: { aries: 'Bélier', taurus: 'Taureau', gemini: 'Gémeaux', cancer: 'Cancer', leo: 'Lion', virgo: 'Vierge', libra: 'Balance', scorpio: 'Scorpion', sagittarius: 'Sagittaire', capricorn: 'Capricorne', aquarius: 'Verseau', pisces: 'Poissons' },
  tr: { aries: 'Koç', taurus: 'Boğa', gemini: 'İkizler', cancer: 'Yengeç', leo: 'Aslan', virgo: 'Başak', libra: 'Terazi', scorpio: 'Akrep', sagittarius: 'Yay', capricorn: 'Oğlak', aquarius: 'Kova', pisces: 'Balık' },
};

const CHINESE_SIGN_NAMES: Record<Language, Record<string, string>> = {
  de: { rat: 'Ratte', ox: 'Büffel', tiger: 'Tiger', rabbit: 'Hase', dragon: 'Drache', snake: 'Schlange', horse: 'Pferd', goat: 'Ziege', monkey: 'Affe', rooster: 'Hahn', dog: 'Hund', pig: 'Schwein' },
  en: { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', goat: 'Goat', monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', pig: 'Pig' },
  es: { rat: 'Rata', ox: 'Buey', tiger: 'Tigre', rabbit: 'Conejo', dragon: 'Dragón', snake: 'Serpiente', horse: 'Caballo', goat: 'Cabra', monkey: 'Mono', rooster: 'Gallo', dog: 'Perro', pig: 'Cerdo' },
  it: { rat: 'Topo', ox: 'Bue', tiger: 'Tigre', rabbit: 'Coniglio', dragon: 'Drago', snake: 'Serpente', horse: 'Cavallo', goat: 'Capra', monkey: 'Scimmia', rooster: 'Gallo', dog: 'Cane', pig: 'Maiale' },
  fr: { rat: 'Rat', ox: 'Buffle', tiger: 'Tigre', rabbit: 'Lapin', dragon: 'Dragon', snake: 'Serpent', horse: 'Cheval', goat: 'Chèvre', monkey: 'Singe', rooster: 'Coq', dog: 'Chien', pig: 'Cochon' },
  tr: { rat: 'Fare', ox: 'Öküz', tiger: 'Kaplan', rabbit: 'Tavşan', dragon: 'Ejderha', snake: 'Yılan', horse: 'At', goat: 'Keçi', monkey: 'Maymun', rooster: 'Horoz', dog: 'Köpek', pig: 'Domuz' },
};

/** Matches createSlug() in the sitemap/prerender functions: "Löwe" → "loewe". */
function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[éèêë]/g, 'e').replace(/[àâá]/g, 'a').replace(/[ôòó]/g, 'o')
    .replace(/[ùûú]/g, 'u').replace(/[îï]/g, 'i').replace(/ç/g, 'c').replace(/ñ/g, 'n')
    .replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ı/g, 'i').replace(/̇/g, '')
    .replace(/[''ʼ']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const LANGUAGES: Language[] = ['de', 'en', 'es', 'it', 'fr', 'tr'];

function buildAliases(
  names: Record<Language, Record<string, string>>,
  extra: Partial<Record<Language, Record<string, string>>> = {}
): Record<Language, Record<string, string>> {
  const out = {} as Record<Language, Record<string, string>>;
  for (const lang of LANGUAGES) {
    const table: Record<string, string> = {};
    for (const [key, name] of Object.entries(names[lang])) {
      const slug = slugifyName(name);
      if (slug && slug !== key) table[slug] = key;
    }
    Object.assign(table, extra[lang] || {});
    out[lang] = table;
  }
  return out;
}

const WESTERN_SIGN_ALIASES = buildAliases(WESTERN_SIGN_NAMES);

// "Bue"/"Bufalo" and "Buey"/"Buffle" have all shipped for the ox — keep every
// spelling that was ever live, or those URLs stay broken.
const CHINESE_SIGN_ALIASES = buildAliases(CHINESE_SIGN_NAMES, {
  it: { bufalo: 'ox', bue: 'ox', toro: 'ox' },
  es: { bufalo: 'ox', buey: 'ox' },
  fr: { buffle: 'ox', boeuf: 'ox' },
  de: { bueffel: 'ox', ochse: 'ox' },
});

/** Life-area slugs that shipped in an earlier release. */
const LIFE_AREA_ALIASES: Record<Language, Record<string, LifeArea>> = {
  de: { arbeit: 'career', beruf: 'career', geld: 'finance' },
  en: { work: 'career', money: 'finance', job: 'career' },
  es: { trabajo: 'career', dinero: 'finance', profesion: 'career' },
  it: { lavoro: 'career', denaro: 'finance', soldi: 'finance' },
  fr: { travail: 'career', argent: 'finance', metier: 'career' },
  tr: { is: 'career', para: 'finance', meslek: 'career' },
};

const WESTERN_KEYS = Object.keys(WESTERN_SIGN_NAMES.en);
const CHINESE_KEYS = Object.keys(CHINESE_SIGN_NAMES.en);

/**
 * Canonical English sign key for a slug, or null when it is neither the current
 * key nor a spelling we ever shipped. Returning null keeps the caller's existing
 * "not found" behaviour for genuinely bogus URLs.
 */
export function resolveWesternSign(language: Language, slug?: string): string | null {
  if (!slug) return null;
  const s = slug.toLowerCase();
  if (WESTERN_KEYS.includes(s)) return s;
  return WESTERN_SIGN_ALIASES[language]?.[s] || null;
}

export function resolveChineseSign(language: Language, slug?: string): string | null {
  if (!slug) return null;
  const s = slug.toLowerCase();
  if (CHINESE_KEYS.includes(s)) return s;
  return CHINESE_SIGN_ALIASES[language]?.[s] || null;
}

/** Canonical life-area key for a legacy slug ("trabajo" → "career"), else null. */
export function resolveLegacyLifeArea(language: Language, slug?: string): LifeArea | null {
  if (!slug) return null;
  return LIFE_AREA_ALIASES[language]?.[slug.toLowerCase()] || null;
}

export const LIFE_AREA_KEYS: LifeArea[] = ['love', 'career', 'finance', 'health'];

/**
 * The slug a life area is addressed by today — the counterpart to the legacy spellings
 * LIFE_AREA_ALIASES above repairs.
 *
 * This lives here, next to the sign slugs, rather than in the page that renders it,
 * because the page is no longer the only caller: scripts/prerender.ts has to enumerate
 * every /:area/:sign pair to snapshot it, and it cannot import a .tsx page to get the
 * table. Keeping one copy is the point — a second one is how /:area/:sign URLs drift
 * apart from the sitemap that advertises them.
 */
export const LIFE_AREA_SLUGS: Record<Language, Record<LifeArea, string>> = {
  de: { love: 'liebe', career: 'karriere', finance: 'finanzen', health: 'gesundheit' },
  en: { love: 'love', career: 'career', finance: 'finance', health: 'health' },
  es: { love: 'amor', career: 'carrera', finance: 'finanzas', health: 'salud' },
  it: { love: 'amore', career: 'carriera', finance: 'finanze', health: 'salute' },
  fr: { love: 'amour', career: 'carriere', finance: 'finances', health: 'sante' },
  tr: { love: 'ask', career: 'kariyer', finance: 'finans', health: 'saglik' },
};

/** The 12 western sign keys, in zodiac order. */
export const WESTERN_SIGN_KEYS: string[] = [...WESTERN_KEYS];

/** The 12 chinese sign keys. */
export const CHINESE_SIGN_KEYS: string[] = [...CHINESE_KEYS];

/**
 * The slug a sign is addressed by in a given language: its localized name, put
 * through the same transliteration createSlug() uses in the sitemap and prerender
 * functions. This is the exact inverse of resolveWesternSign/resolveChineseSign.
 *
 * Western and Chinese key sets are disjoint (aries…pisces vs rat…pig), so one
 * lookup serves both, and the two live on different path segments anyway.
 *
 * English is a no-op ("Aries" → "aries" === the key), so /en/ URLs never move.
 *
 * The pair is what makes the migration safe: links, sitemap, canonical and
 * hreflang all emit the localized form, while every spelling that was ever live —
 * including the English key this replaces — still resolves and 301s here.
 */
export function localizedSignSlug(language: Language, signKey: string): string {
  const name =
    WESTERN_SIGN_NAMES[language]?.[signKey] ?? CHINESE_SIGN_NAMES[language]?.[signKey];
  if (!name) return signKey;
  return slugifyName(name) || signKey;
}
