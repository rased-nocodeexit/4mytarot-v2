/**
 * Sign and life-area slugs for the astrology routes, plus every legacy spelling
 * that ever shipped (each one 301s to today's slug).
 *
 * Ported from v1 src/utils/legacySlugs.ts. Signs are addressed by their LOCALISED
 * name (/de/sternzeichen/loewe/); the English key and older translated spellings
 * redirect there.
 */
import { LOCALES, type Locale } from './locales'

export const WESTERN_SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
] as const
export type WesternSign = (typeof WESTERN_SIGNS)[number]

export const CHINESE_SIGNS = [
  'rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake',
  'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig',
] as const
export type ChineseSign = (typeof CHINESE_SIGNS)[number]

export const LIFE_AREAS = ['love', 'career', 'finance', 'health'] as const
export type LifeArea = (typeof LIFE_AREAS)[number]

export const WESTERN_SIGN_NAMES: Record<Locale, Record<WesternSign, string>> = {
  de: { aries: 'Widder', taurus: 'Stier', gemini: 'Zwillinge', cancer: 'Krebs', leo: 'Löwe', virgo: 'Jungfrau', libra: 'Waage', scorpio: 'Skorpion', sagittarius: 'Schütze', capricorn: 'Steinbock', aquarius: 'Wassermann', pisces: 'Fische' },
  en: { aries: 'Aries', taurus: 'Taurus', gemini: 'Gemini', cancer: 'Cancer', leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Scorpio', sagittarius: 'Sagittarius', capricorn: 'Capricorn', aquarius: 'Aquarius', pisces: 'Pisces' },
  es: { aries: 'Aries', taurus: 'Tauro', gemini: 'Géminis', cancer: 'Cáncer', leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Escorpio', sagittarius: 'Sagitario', capricorn: 'Capricornio', aquarius: 'Acuario', pisces: 'Piscis' },
  it: { aries: 'Ariete', taurus: 'Toro', gemini: 'Gemelli', cancer: 'Cancro', leo: 'Leone', virgo: 'Vergine', libra: 'Bilancia', scorpio: 'Scorpione', sagittarius: 'Sagittario', capricorn: 'Capricorno', aquarius: 'Acquario', pisces: 'Pesci' },
  fr: { aries: 'Bélier', taurus: 'Taureau', gemini: 'Gémeaux', cancer: 'Cancer', leo: 'Lion', virgo: 'Vierge', libra: 'Balance', scorpio: 'Scorpion', sagittarius: 'Sagittaire', capricorn: 'Capricorne', aquarius: 'Verseau', pisces: 'Poissons' },
  tr: { aries: 'Koç', taurus: 'Boğa', gemini: 'İkizler', cancer: 'Yengeç', leo: 'Aslan', virgo: 'Başak', libra: 'Terazi', scorpio: 'Akrep', sagittarius: 'Yay', capricorn: 'Oğlak', aquarius: 'Kova', pisces: 'Balık' },
}

export const CHINESE_SIGN_NAMES: Record<Locale, Record<ChineseSign, string>> = {
  de: { rat: 'Ratte', ox: 'Büffel', tiger: 'Tiger', rabbit: 'Hase', dragon: 'Drache', snake: 'Schlange', horse: 'Pferd', goat: 'Ziege', monkey: 'Affe', rooster: 'Hahn', dog: 'Hund', pig: 'Schwein' },
  en: { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', goat: 'Goat', monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', pig: 'Pig' },
  es: { rat: 'Rata', ox: 'Buey', tiger: 'Tigre', rabbit: 'Conejo', dragon: 'Dragón', snake: 'Serpiente', horse: 'Caballo', goat: 'Cabra', monkey: 'Mono', rooster: 'Gallo', dog: 'Perro', pig: 'Cerdo' },
  it: { rat: 'Topo', ox: 'Bue', tiger: 'Tigre', rabbit: 'Coniglio', dragon: 'Drago', snake: 'Serpente', horse: 'Cavallo', goat: 'Capra', monkey: 'Scimmia', rooster: 'Gallo', dog: 'Cane', pig: 'Maiale' },
  fr: { rat: 'Rat', ox: 'Buffle', tiger: 'Tigre', rabbit: 'Lapin', dragon: 'Dragon', snake: 'Serpent', horse: 'Cheval', goat: 'Chèvre', monkey: 'Singe', rooster: 'Coq', dog: 'Chien', pig: 'Cochon' },
  tr: { rat: 'Fare', ox: 'Öküz', tiger: 'Kaplan', rabbit: 'Tavşan', dragon: 'Ejderha', snake: 'Yılan', horse: 'At', goat: 'Keçi', monkey: 'Maymun', rooster: 'Horoz', dog: 'Köpek', pig: 'Domuz' },
}

export const LIFE_AREA_SLUGS: Record<Locale, Record<LifeArea, string>> = {
  de: { love: 'liebe', career: 'karriere', finance: 'finanzen', health: 'gesundheit' },
  en: { love: 'love', career: 'career', finance: 'finance', health: 'health' },
  es: { love: 'amor', career: 'carrera', finance: 'finanzas', health: 'salud' },
  it: { love: 'amore', career: 'carriera', finance: 'finanze', health: 'salute' },
  fr: { love: 'amour', career: 'carriere', finance: 'finances', health: 'sante' },
  tr: { love: 'ask', career: 'kariyer', finance: 'finans', health: 'saglik' },
}

/** Life-area slugs that shipped in an earlier release. */
const LIFE_AREA_ALIASES: Record<Locale, Record<string, LifeArea>> = {
  de: { arbeit: 'career', beruf: 'career', geld: 'finance' },
  en: { work: 'career', money: 'finance', job: 'career' },
  es: { trabajo: 'career', dinero: 'finance', profesion: 'career' },
  it: { lavoro: 'career', denaro: 'finance', soldi: 'finance' },
  fr: { travail: 'career', argent: 'finance', metier: 'career' },
  tr: { is: 'career', para: 'finance', meslek: 'career' },
}

/** Same transliteration v1 used everywhere ("Löwe" → "loewe", "Koç" → "koc"). */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[éèêë]/g, 'e').replace(/[àâá]/g, 'a').replace(/[ôòó]/g, 'o')
    .replace(/[ùûú]/g, 'u').replace(/[îï]/g, 'i').replace(/ç/g, 'c').replace(/ñ/g, 'n')
    .replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ı/g, 'i').replace(/̇/g, '')
    .replace(/['’ʼ`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function westernSignSlug(locale: Locale, sign: WesternSign): string {
  return slugify(WESTERN_SIGN_NAMES[locale][sign]) || sign
}

export function chineseSignSlug(locale: Locale, sign: ChineseSign): string {
  return slugify(CHINESE_SIGN_NAMES[locale][sign]) || sign
}

type SlugTable<K extends string> = Record<Locale, Map<string, K>>

/** slug → key for today's slug, the English key, and every legacy spelling. */
function buildLookup<K extends string>(
  keys: readonly K[],
  slugOf: (locale: Locale, key: K) => string,
  extra: Partial<Record<Locale, Record<string, K>>> = {},
): SlugTable<K> {
  const out = {} as SlugTable<K>
  for (const locale of LOCALES) {
    const map = new Map<string, K>()
    for (const key of keys) {
      map.set(key, key)
      map.set(slugOf(locale, key), key)
    }
    for (const [slug, key] of Object.entries(extra[locale] ?? {})) map.set(slug, key as K)
    out[locale] = map
  }
  return out
}

const WESTERN_LOOKUP = buildLookup(WESTERN_SIGNS, westernSignSlug)

// Every spelling of the ox that was ever live, or those URLs stay broken.
const CHINESE_LOOKUP = buildLookup(CHINESE_SIGNS, chineseSignSlug, {
  it: { bufalo: 'ox', bue: 'ox', toro: 'ox' },
  es: { bufalo: 'ox', buey: 'ox' },
  fr: { buffle: 'ox', boeuf: 'ox' },
  de: { bueffel: 'ox', ochse: 'ox' },
})

const AREA_LOOKUP = buildLookup(LIFE_AREAS, (locale, area) => LIFE_AREA_SLUGS[locale][area], LIFE_AREA_ALIASES)

export const resolveWesternSign = (locale: Locale, slug: string) => WESTERN_LOOKUP[locale].get(slug) ?? null
export const resolveChineseSign = (locale: Locale, slug: string) => CHINESE_LOOKUP[locale].get(slug) ?? null
export const resolveLifeArea = (locale: Locale, slug: string) => AREA_LOOKUP[locale].get(slug) ?? null
