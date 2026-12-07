/**
 * Tarot birth cards ("Geburtskarten": personality card and soul card), the method made popular
 * by Angeles Arrien and Mary K. Greer:
 *
 *   1. day + month + year of birth, added as whole numbers  (14 + 3 + 1985 = 2002)
 *   2. digit sum, repeated until the number is 22 or less   (2 + 0 + 0 + 2 = 4)
 *      → the personality card; 22 stands for The Fool (card 0)
 *   3. digit sum of that number once more                   → the soul card
 *      A single-digit number is both cards at once. 19 passes through 10 on its way to 1,
 *      so The Sun comes with The Wheel of Fortune and The Magician (three cards).
 *
 * Same first step as the year card (./yearCard.ts), with the birth year instead of the year
 * in question. The result is always among the 22 Major Arcana (card ids 0-21).
 */

const MAJOR_ARCANA = 22

const digitSum = (n: number) =>
  String(n)
    .split('')
    .reduce((sum, digit) => sum + Number(digit), 0)

function isRealDate(day: number, month: number, year: number): boolean {
  const date = new Date(Date.UTC(2000, month - 1, day))
  // setUTCFullYear keeps years below 100 as they are (Date.UTC would read them as 19xx).
  date.setUTCFullYear(year, month - 1, day)
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export interface BirthCardPair {
  /** The number the personality card stands for, 1-22. */
  number: number
  /** Card id (0-21) of the personality card; 22 → 0, The Fool. */
  personality: number
  /** Card id (1-9) of the soul card. Equal to `personality` for the numbers 1-9. */
  soul: number
  /** Only for 19: The Wheel of Fortune (10), the step between The Sun and The Magician. */
  middle: number | null
  /** The digit sums from `number` down to the soul card: [19, 10, 1], [16, 7], [4]. */
  path: number[]
}

/** The cards that belong to a personality number (1-22). */
export function birthCardPair(number: number): BirthCardPair {
  if (!Number.isInteger(number) || number < 1 || number > MAJOR_ARCANA) throw new RangeError(`not a birth card number: ${number}`)
  const path = [number]
  let n = number
  while (n > 9) {
    n = digitSum(n)
    path.push(n)
  }
  return {
    number,
    personality: number === MAJOR_ARCANA ? 0 : number,
    soul: n,
    middle: path.length === 3 ? path[1] : null,
    path,
  }
}

export interface BirthCards extends BirthCardPair {
  /** day + month + year. */
  total: number
  /** Every number of the calculation, from `total` down to the soul card: [1990, 19, 10, 1]. */
  steps: number[]
}

/** Personality and soul card for a date of birth. Throws a RangeError for a date that does not exist. */
export function birthCards(day: number, month: number, year: number): BirthCards {
  if (![day, month, year].every(Number.isInteger) || year < 1 || !isRealDate(day, month, year))
    throw new RangeError(`not a valid date of birth: ${day}.${month}.${year}`)
  const total = day + month + year
  const steps = [total]
  let n = total
  while (n > MAJOR_ARCANA) {
    n = digitSum(n)
    steps.push(n)
  }
  const pair = birthCardPair(n)
  return { ...pair, total, steps: [...steps, ...pair.path.slice(1)] }
}

/** Days of a month in a given year (29 February only in leap years). */
export function daysInMonth(month: number, year: number): number {
  const date = new Date(Date.UTC(2000, month, 0))
  date.setUTCFullYear(year, month, 0)
  return date.getUTCDate()
}

/** Earliest birth year the calculator offers. */
export const BIRTH_YEAR_MIN = 1900
