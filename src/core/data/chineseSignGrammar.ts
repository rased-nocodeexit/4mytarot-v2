import type { CHINESE_SIGNS } from '@/routes/astro'

type ChineseSign = (typeof CHINESE_SIGNS)[number]

/**
 * German genitive of each Chinese zodiac animal with its article ("des Pferdes", "der
 * Ziege"). The shared translation "Jahr des/der" + name produced "Jahr des/der Pferd"
 * on the German pages; these read as a person would write them.
 */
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

/** "Jahr des Pferdes" / "Jahre der Ziege" in German; elsewhere the label and the name as before. */
export function yearOfSign(locale: string, sign: ChineseSign, label: string, name: string, plural = false): string {
  if (locale === 'de') return `${plural ? 'Jahre' : 'Jahr'} ${GENITIVE_DE[sign]}`
  return `${label} ${name}`
}
