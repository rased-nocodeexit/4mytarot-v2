/**
 * How people write the minor arcana with digits: "4 Kelche", "8 of Swords", "7 de Bâtons",
 * "8 di Bastoni", "Kupa 4'lüsü" (Search Console and autocomplete, December 2026). The spelled-out
 * name stays the page's name; these forms go next to it in the title and under the heading.
 *
 * Pure module.
 */
import type { Language } from '../i18n/types'

type MinorSuit = 'wands' | 'cups' | 'swords' | 'pentacles'
const MINOR_SUITS: readonly MinorSuit[] = ['wands', 'cups', 'swords', 'pentacles']

const SUIT: Record<Language, Record<MinorSuit, string>> = {
  de: { wands: 'Stäbe', cups: 'Kelche', swords: 'Schwerter', pentacles: 'Münzen' },
  en: { wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles' },
  es: { wands: 'Bastos', cups: 'Copas', swords: 'Espadas', pentacles: 'Oros' },
  it: { wands: 'Bastoni', cups: 'Coppe', swords: 'Spade', pentacles: 'Denari' },
  fr: { wands: 'Bâtons', cups: 'Coupes', swords: 'Épées', pentacles: 'Deniers' },
  tr: { wands: 'Asa', cups: 'Kupa', swords: 'Kılıç', pentacles: 'Tılsım' },
}

/** Turkish ranks as people say them ("Kupa Dörtlüsü"), and the suffix of the digit ("4'lüsü"). Index = rank. */
const TR_RANK = ['', 'Ası', 'İkilisi', 'Üçlüsü', 'Dörtlüsü', 'Beşlisi', 'Altılısı', 'Yedilisi', 'Sekizlisi', 'Dokuzlusu', 'Onlusu', 'Prensi', 'Şövalyesi', 'Kraliçesi', 'Kralı']
const TR_DIGIT_SUFFIX = ['', '', 'lisi', 'lüsü', 'lüsü', 'lisi', 'lısı', 'lisi', 'lisi', 'lusu', 'lusu']

/** Suit and rank (1 = ace … 10, 11–14 = court) of a minor card, null for the major arcana. */
function minor(cardId: number): { suit: MinorSuit; rank: number } | null {
  const i = cardId - 22
  return i >= 0 && i < 56 ? { suit: MINOR_SUITS[Math.floor(i / 14)], rank: (i % 14) + 1 } : null
}

/** The card's number: 0–21 for the major arcana, 1–10 from ace to ten, null for the court cards. */
export function cardNumber(cardId: number): number | null {
  const m = minor(cardId)
  if (!m) return cardId
  return m.rank <= 10 ? m.rank : null
}

/** Digit form of the cards Two to Ten ("4 Kelche"); null for aces, court cards and the major arcana. */
export function cardNumeral(language: Language, cardId: number): string | null {
  const m = minor(cardId)
  if (!m || m.rank < 2 || m.rank > 10) return null
  const suit = SUIT[language][m.suit]
  switch (language) {
    case 'de':
      return `${m.rank} ${suit}`
    case 'en':
      return `${m.rank} of ${suit}`
    case 'it':
      return `${m.rank} di ${suit}`
    case 'fr':
      return m.suit === 'swords' ? `${m.rank} d'${suit}` : `${m.rank} de ${suit}`
    case 'es':
      return `${m.rank} de ${suit}`
    case 'tr':
      return `${suit} ${m.rank}'${TR_DIGIT_SUFFIX[m.rank]}`
  }
}

/** Every other common way to write the card's name in this language. */
export function cardOtherNames(language: Language, cardId: number): string[] {
  const m = minor(cardId)
  const numeral = cardNumeral(language, cardId)
  if (language === 'tr' && m) {
    // Wands are "Asa" or "Değnek", depending on the deck.
    const suits = m.suit === 'wands' ? ['Asa', 'Değnek'] : [SUIT.tr[m.suit]]
    return [...suits.map((s) => `${s} ${TR_RANK[m.rank]}`), ...(numeral ? [numeral] : [])]
  }
  if (!m || !numeral) return []
  if (language === 'de') return [`${m.rank} der ${SUIT.de[m.suit]}`, numeral]
  if (language === 'it') return [numeral, `${m.rank} ${SUIT.it[m.suit]}`]
  return [numeral]
}

const OR: Record<Language, string> = { de: ' oder ', en: ' or ', es: ' o ', it: ' o ', fr: ' ou ', tr: ' ya da ' }

const OTHER_NAMES_LINE: Record<Language, (names: string) => string> = {
  de: (n) => `Auch ${n} geschrieben`,
  en: (n) => `Also written as ${n}`,
  es: (n) => `También se escribe ${n}`,
  it: (n) => `Si scrive anche ${n}`,
  fr: (n) => `S’écrit aussi ${n}`,
  tr: (n) => `${n} olarak da bilinir`,
}

/**
 * One short sentence under the heading, or null when there is nothing to add. German readers often
 * own an English deck ("king of pentacles tarot bedeutung"), so German pages also name the English card.
 */
export function otherNamesLine(language: Language, cardId: number, englishName?: string): string | null {
  const names = cardOtherNames(language, cardId)
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')}${OR[language]}${names[names.length - 1]}` : names[0]
  const line = list ? OTHER_NAMES_LINE[language](list) : null
  if (language !== 'de' || !englishName) return line ? `${line}.` : null
  return line ? `${line}, auf Englisch ${englishName}.` : `Auf Englisch: ${englishName}.`
}
