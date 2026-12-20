/**
 * Tarot year card ("Jahreskarte"): day + month of birth + the year in question, then the
 * digit sum until the number is 22 or less; 22 stands for The Fool (0). The result is always
 * one of the 22 Major Arcana (card ids 0-21).
 */

const MAJOR_ARCANA = 22

const digitSum = (n: number) =>
  String(n)
    .split('')
    .reduce((sum, digit) => sum + Number(digit), 0)

function isRealDate(day: number, month: number, year: number): boolean {
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

/**
 * Card id (0-21) of the year card for a birthday (day, month) in `year`. The birthday is checked
 * against a leap year, so 29 February works for every year.
 */
export function yearCard(day: number, month: number, year: number): number {
  if (![day, month, year].every(Number.isInteger) || year < 1 || !isRealDate(day, month, 2000))
    throw new RangeError(`not a valid birthday/year: ${day}.${month}. ${year}`)
  let n = day + month + year
  while (n > MAJOR_ARCANA) n = digitSum(n)
  return n === MAJOR_ARCANA ? 0 : n
}

/** The calculation written out: "14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10". */
export function yearCardSteps(day: number, month: number, year: number): string {
  let n = day + month + year
  const steps = [`${day} + ${month} + ${year} = ${n}`]
  while (n > MAJOR_ARCANA) {
    const next = digitSum(n)
    steps.push(`${String(n).split('').join(' + ')} = ${next}`)
    n = next
  }
  return steps.join(' → ')
}

/**
 * The year cards that can come up in `year`, with the sums of day and month (2–43) that lead to
 * each: day and month only move the total by 41, so a year never uses all 22 cards.
 */
export function possibleYearCards(year: number): Map<number, number[]> {
  const cards = new Map<number, number[]>()
  for (let sum = 2; sum <= 43; sum++) {
    // Any real birthday with this sum stands for all of them (the 1st–31st of January, then December).
    const id = sum <= 32 ? yearCard(sum - 1, 1, year) : yearCard(sum - 12, 12, year)
    cards.set(id, [...(cards.get(id) ?? []), sum])
  }
  return cards
}

/** The year card of a year as a whole (digit sum of the year), e.g. 2027 → 11 Justice. */
export function universalYearCard(year: number): number {
  if (!Number.isInteger(year) || year < 1) throw new RangeError(`not a valid year: ${year}`)
  let n = year
  while (n > MAJOR_ARCANA) n = digitSum(n)
  return n === MAJOR_ARCANA ? 0 : n
}

/**
 * The year a visitor most likely asks about: the coming year from October on (year cards are
 * looked up ahead of New Year), otherwise the current one.
 */
export function defaultYearCardYear(today: Date): number {
  return today.getMonth() >= 9 ? today.getFullYear() + 1 : today.getFullYear()
}

/** Roman numerals of the 22 Major Arcana in Rider-Waite-Smith order (index = card id; The Fool is 0). */
export const MAJOR_NUMERALS = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'] as const

/**
 * The full path from birthday to card, as the result shows it:
 * "14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10 → Rad des Schicksals (X)". A total of 22 ends on
 * "→ Der Narr (0)". `name` = the card's name in the page language.
 */
export function yearCardPath(day: number, month: number, year: number, name: string): string {
  return `${yearCardSteps(day, month, year)} → ${name} (${MAJOR_NUMERALS[yearCard(day, month, year)]})`
}
