import type { CHINESE_SIGNS } from '@/routes/astro'

type ChineseSign = (typeof CHINESE_SIGNS)[number]

/**
 * Grammar of the Chinese zodiac animals per language. The shared translations "Jahr des/der",
 * "Año del/de la", "Anno del/della", "Année du/de la" + name produced "Año del/de la Caballo"
 * and "Yılı At" on the pages; these tables give each animal its own article (gender), so the
 * headings read as a person would write them.
 *
 * Pure module.
 */

/** German genitive with its article ("des Pferdes", "der Ziege"). */
const GENITIVE_DE: Record<ChineseSign, string> = {
  rat: 'der Ratte',
  ox: 'des Büffels',
  tiger: 'des Tigers',
  rabbit: 'des Hasen',
  dragon: 'des Drachen',
  snake: 'der Schlange',
  horse: 'des Pferdes',
  goat: 'der Ziege',
  monkey: 'des Affen',
  rooster: 'des Hahns',
  dog: 'des Hundes',
  pig: 'des Schweins',
}

/** Grammatical gender of the site's animal names in es / fr / it (m = masculine, f = feminine). */
const GENDER: Record<'es' | 'fr' | 'it', Record<ChineseSign, 'm' | 'f'>> = {
  // Rata, Buey, Tigre, Conejo, Dragón, Serpiente, Caballo, Cabra, Mono, Gallo, Perro, Cerdo
  es: { rat: 'f', ox: 'm', tiger: 'm', rabbit: 'm', dragon: 'm', snake: 'f', horse: 'm', goat: 'f', monkey: 'm', rooster: 'm', dog: 'm', pig: 'm' },
  // Rat, Buffle, Tigre, Lapin, Dragon, Serpent, Cheval, Chèvre, Singe, Coq, Chien, Cochon
  fr: { rat: 'm', ox: 'm', tiger: 'm', rabbit: 'm', dragon: 'm', snake: 'm', horse: 'm', goat: 'f', monkey: 'm', rooster: 'm', dog: 'm', pig: 'm' },
  // Topo, Bue, Tigre, Coniglio, Drago, Serpente, Cavallo, Capra, Scimmia, Gallo, Cane, Maiale
  it: { rat: 'm', ox: 'm', tiger: 'f', rabbit: 'm', dragon: 'm', snake: 'm', horse: 'm', goat: 'f', monkey: 'f', rooster: 'm', dog: 'm', pig: 'm' },
}

const startsWithVowel = (name: string) => /^[aeiouàâäéèêëîïôöùûüh]/i.test(name)

/**
 * The animal with its definite article: "the Goat", "la Cabra", "el Buey", "le Rat",
 * "la Chèvre", "il Topo", "la Tigre"; German and Turkish give the name alone.
 */
export function signWithArticle(locale: string, sign: ChineseSign, name: string): string {
  switch (locale) {
    case 'en':
      return `the ${name}`
    case 'es':
      return `${GENDER.es[sign] === 'f' ? 'la' : 'el'} ${name}`
    case 'fr':
      return startsWithVowel(name) ? `l'${name}` : `${GENDER.fr[sign] === 'f' ? 'la' : 'le'} ${name}`
    case 'it':
      if (startsWithVowel(name)) return `l'${name}`
      if (GENDER.it[sign] === 'f') return `la ${name}`
      return /^(s[^aeiou]|z|gn|ps|x|y)/i.test(name) ? `lo ${name}` : `il ${name}`
    default:
      return name
  }
}

/** First letter upper case ("la Cabra" → "La Cabra"). */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "of the" with the contracted article: es "del Buey" / "de la Cabra", fr "du Rat" / "de la Chèvre", it "del Topo" / "della Capra". */
export function ofSign(locale: 'es' | 'fr' | 'it', sign: ChineseSign, name: string): string {
  const withArticle = signWithArticle(locale, sign, name)
  if (locale === 'es') return withArticle.startsWith('el ') ? `del ${name}` : `de ${withArticle}`
  if (locale === 'fr') return withArticle.startsWith('le ') ? `du ${name}` : `de ${withArticle}`
  // Italian: di + il = del, di + lo = dello, di + la = della, di + l' = dell'
  if (withArticle.startsWith('il ')) return `del ${name}`
  if (withArticle.startsWith('lo ')) return `dello ${name}`
  if (withArticle.startsWith('la ')) return `della ${name}`
  return `dell'${name}`
}

/**
 * "Year of the Goat" / "Years of the Goat" in every language: "Jahr der Ziege", "Año de la
 * Cabra", "Años del Buey", "Année du Cheval", "Anno della Tigre", "At Yılı", "Keçi Yılları".
 */
export function yearOfSign(locale: string, sign: ChineseSign, name: string, plural = false): string {
  switch (locale) {
    case 'de':
      return `${plural ? 'Jahre' : 'Jahr'} ${GENITIVE_DE[sign]}`
    case 'es':
      return `${plural ? 'Años' : 'Año'} ${ofSign('es', sign, name)}`
    case 'fr':
      return `${plural ? 'Années' : 'Année'} ${ofSign('fr', sign, name)}`
    case 'it':
      return `${plural ? 'Anni' : 'Anno'} ${ofSign('it', sign, name)}`
    case 'tr':
      return `${name} ${plural ? 'Yılları' : 'Yılı'}`
    default:
      return `${plural ? 'Years' : 'Year'} of the ${name}`
  }
}

/**
 * H1 of an animal page when no 2027 heading applies: the phrase people search for, never the
 * bare name ("Goat"). The 2027 heading comes from @core/data/chineseHoroscope2027 (animalH1).
 */
export function chineseSignH1(locale: string, name: string): string {
  switch (locale) {
    case 'de':
      return `Chinesisches Sternzeichen ${name}`
    case 'es':
      return `${name}: signo del horóscopo chino y personalidad`
    case 'fr':
      return `${name} : signe chinois et personnalité`
    case 'it':
      return `${name}: segno zodiacale cinese e carattere`
    case 'tr':
      return `${name}: Çin Burcu Özellikleri`
    default:
      return `${name}: Chinese Zodiac Sign & Personality`
  }
}
