/**
 * <title> / meta description templates for the astrology profile pages. The visible page
 * text is unchanged; these only replace the old "Affe – Profil" titles and 40-character
 * descriptions with the wording people search for ("Sternzeichen Widder Eigenschaften",
 * "chinesisches Sternzeichen Affe Jahre").
 *
 * Pure module.
 */
import type { Language } from '@core/i18n/types'

export const ZODIAC_PROFILE_META: Record<
  Language,
  { title: (sign: string) => string; tail: string }
> = {
  de: {
    title: (s) => `Sternzeichen ${s}: Eigenschaften, Datum & Partner`,
    tail: 'Eigenschaften, Stärken, Schwächen, Liebe, Beruf und Kompatibilität.',
  },
  en: {
    title: (s) => `${s} Zodiac Sign: Traits, Love & Career | 4mytarot`,
    tail: 'Personality traits, strengths, weaknesses, love, career and compatibility.',
  },
  es: {
    title: (s) => `Signo ${s}: personalidad, amor y trabajo | 4mytarot`,
    tail: 'Personalidad, fortalezas, debilidades, amor, trabajo y compatibilidad.',
  },
  it: {
    title: (s) => `Segno ${s}: caratteristiche, amore e lavoro | 4mytarot`,
    tail: 'Caratteristiche, punti di forza e punti deboli, amore, lavoro e compatibilità.',
  },
  fr: {
    title: (s) => `Signe ${s} : caractère, amour et travail | 4mytarot`,
    tail: 'Caractère, forces, faiblesses, amour, travail et compatibilité.',
  },
  tr: {
    title: (s) => `${s} Burcu: Özellikleri, Aşk ve Kariyer | 4mytarot`,
    tail: 'Kişilik özellikleri, güçlü ve zayıf yönler, aşk, kariyer ve uyum.',
  },
}

/**
 * H1 of the western sign profile: the search term of each market ("koç burcu özellikleri",
 * "aries traits", "características de aries", "caractéristiques bélier", "caratteristiche
 * ariete"). German keeps "Sternzeichen Widder". The per-sign <title> and meta description of
 * en/es/fr/it/tr come from the profile's Markdown front matter (content/pages/<lang>/zodiac-<sign>.md).
 */
export const ZODIAC_PROFILE_H1: Record<Language, (sign: string) => string> = {
  de: (s) => `Sternzeichen ${s}`,
  en: (s) => `${s}: Traits, Love & Compatibility`,
  es: (s) => `${s}: características, amor y compatibilidad`,
  fr: (s) => `${s} : caractéristiques, amour et compatibilité`,
  it: (s) => `${s}: caratteristiche, amore e affinità`,
  tr: (s) => `${s} Burcu Özellikleri: Kadını, Erkeği ve Uyumu`,
}

export const CHINESE_SIGN_META: Record<
  Language,
  { title: (animal: string) => string; description: (animal: string, years: string) => string }
> = {
  de: {
    title: (a) => `Chinesisches Sternzeichen ${a} ${YEAR}: Eigenschaften & Liebe`,
    description: (a, y) =>
      `Chinesisches Sternzeichen ${a}: Geburtsjahre ${y}, Element, Charakter, Stärken, Schwächen und welche Tierzeichen in der Liebe passen.`,
  },
  en: {
    title: (a) => `Chinese Zodiac ${a} ${YEAR}: Personality, Love & Years`,
    description: (a, y) =>
      `Chinese zodiac ${a}: birth years ${y}, element, personality, strengths, weaknesses and which animal signs are compatible in love.`,
  },
  es: {
    title: (a) => `Signo chino ${a} ${YEAR}: personalidad, amor y años`,
    description: (a, y) =>
      `Signo del zodiaco chino ${a}: años ${y}, elemento, personalidad, fortalezas, debilidades y compatibilidad en el amor.`,
  },
  it: {
    title: (a) => `Segno cinese ${a} ${YEAR}: carattere, amore e anni`,
    description: (a, y) =>
      `Segno zodiacale cinese ${a}: anni ${y}, elemento, carattere, punti di forza e punti deboli, compatibilità in amore.`,
  },
  fr: {
    title: (a) => `Signe chinois ${a} ${YEAR} : caractère, amour et années`,
    description: (a, y) =>
      `Signe chinois ${a} : années de naissance ${y}, élément, caractère, forces, faiblesses et compatibilité amoureuse avec les autres signes.`,
  },
  tr: {
    title: (a) => `Çin Burcu ${a} ${YEAR}: Kişilik, Aşk ve Yıllar`,
    description: (a, y) =>
      `Çin burcu ${a}: doğum yılları ${y}; elementi, kişiliği, güçlü ve zayıf yönleri ile aşk uyumu.`,
  },
}

// The year people search for ("chinesisches horoskop 2026"); from November the coming
// year is what they look up, so the title moves ahead then.
const YEAR = new Date().getMonth() >= 10 ? new Date().getFullYear() + 1 : new Date().getFullYear()

export const CHINESE_HOROSCOPE_META: Record<Language, { title: string; description: string }> = {
  de: {
    title: YEAR === 2027 ? 'Chinesisches Horoskop 2027: Jahr der Feuer-Ziege & Rechner' : `Chinesisches Horoskop ${YEAR}: Tierzeichen berechnen & Jahre`,
    description:
      YEAR === 2027
        ? 'Chinesisches Horoskop 2027: Am 6. Februar beginnt das Jahr der Feuer-Ziege. Tierzeichen nach Geburtsjahr berechnen, mit Element, Charakter und Partnern.'
        : 'Chinesisches Horoskop: Finde dein Tierzeichen nach Geburtsjahr und entdecke Element, Charakter und Partnerschaft der 12 chinesischen Sternzeichen.',
  },
  en: {
    title: `Chinese Horoscope ${YEAR}: Find Your Animal Sign by Year`,
    description:
      'Chinese horoscope: find your animal sign by birth year and discover the element, personality and compatibility of all 12 Chinese zodiac signs.',
  },
  es: {
    title: `Horóscopo chino ${YEAR}: calcula tu signo por año`,
    description:
      'Horóscopo chino: descubre tu signo animal según tu año de nacimiento, su elemento, su personalidad y su compatibilidad con los 12 signos.',
  },
  it: {
    title: `Oroscopo cinese ${YEAR}: calcola il tuo segno per anno`,
    description:
      "Oroscopo cinese: trova il tuo segno in base all'anno di nascita e scopri elemento, carattere e compatibilità dei 12 segni dello zodiaco cinese.",
  },
  fr: {
    title: `Horoscope chinois ${YEAR} : calcule ton signe chinois`,
    description:
      "Horoscope chinois : trouve ton signe selon ton année de naissance et découvre l'élément, la personnalité et la compatibilité des 12 signes chinois.",
  },
  tr: {
    title: `Çin Burçları ${YEAR}: Doğum Yılına Göre Burç Hesaplama`,
    description:
      'Çin burçları: doğum yılına göre burcunu bul; 12 Çin burcunun elementini, kişiliğini ve aşk uyumunu keşfet.',
  },
}

/**
 * Daily horoscope <title>, led by the phrase people type ("horoskop heute widder",
 * "aries horoscope today", "horóscopo hoy aries", "oroscopo oggi ariete", "horoscope du
 * jour bélier", "günlük burç yorumları koç"). It names what really changes every day, the
 * Moon and the card of the day, instead of the date: the sign's message repeats across
 * days, so a dated title claimed more freshness than the page has, and a stalled rebuild
 * left a two-week-old date in search results. The date stays in the page and description.
 */
export const DAILY_HOROSCOPE_TITLE: Record<Language, (sign: string) => string> = {
  de: (s) => `Horoskop heute ${s}: Tageshoroskop, Mond & Tageskarte`,
  en: (s) => `${s} Horoscope Today: Moon & Tarot Card of the Day`,
  es: (s) => `Horóscopo hoy ${s}: Luna y carta del tarot del día`,
  it: (s) => `Oroscopo oggi ${s}: Luna e carta dei tarocchi del giorno`,
  fr: (s) => `Horoscope du jour ${s} : Lune et carte de tarot du jour`,
  tr: (s) => `${s} Burcu Günlük Yorumu: Ay ve Günün Tarot Kartı`,
}

/** Western sign overview (hub) — "sternzeichen monate", "zodiac signs dates". */
export const ZODIAC_OVERVIEW_META: Record<Language, { title: string; description: string }> = {
  de: {
    title: 'Sternzeichen Monate & Daten: alle 12 Tierkreiszeichen',
    description:
      'Sternzeichen nach Monaten und Daten: alle 12 Tierkreiszeichen mit Zeitraum, Element, Planet und Eigenschaften. Dazu, welche Sternzeichen zusammenpassen.',
  },
  en: {
    title: 'Zodiac Signs: All 12 Signs with Dates & Traits',
    description:
      'All 12 zodiac signs with their dates, element, ruling planet and personality traits – plus love, career and which signs are compatible.',
  },
  es: {
    title: 'Signos del zodiaco: los 12 signos, fechas y características',
    description:
      'Los 12 signos del zodiaco con sus fechas, elemento, planeta regente y personalidad, además de amor, trabajo y compatibilidad entre signos.',
  },
  it: {
    title: 'Segni zodiacali: i 12 segni, date e caratteristiche',
    description:
      'I 12 segni zodiacali con date, elemento, pianeta dominante e caratteristiche, oltre ad amore, lavoro e compatibilità tra i segni.',
  },
  fr: {
    title: 'Signes astrologiques : dates et caractère des 12 signes',
    description:
      'Les 12 signes du zodiaque avec leurs dates, leur élément, leur planète et leur caractère, ainsi que l’amour, le travail et la compatibilité entre signes.',
  },
  tr: {
    title: 'Burçlar: 12 Burcun Tarihleri ve Özellikleri',
    description:
      '12 burcun tarihleri, elementi, yönetici gezegeni ve kişilik özellikleri; ayrıca aşk, kariyer ve burç uyumu.',
  },
}
