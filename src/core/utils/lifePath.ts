/**
 * Life path number ("Lebenszahl") from a date of birth, by the method most German numerology
 * calculators and books explain step by step:
 *
 *   1. day, month and year are each reduced to their digit sum on their own
 *      (29 → 2 + 9 = 11, 1996 → 1 + 9 + 9 + 6 = 25 → 2 + 5 = 7)
 *   2. the three results are added                              (11 + 2 + 7 = 20)
 *   3. that sum is reduced again                                (2 + 0 = 2)
 *
 * In every reduction the master numbers 11, 22 and 33 are kept and not reduced further.
 *
 * Why this variant: the other common way adds all eight digits of the date at once. Both give
 * the same root number (digit sums keep the remainder modulo 9), so the numbers 1-9 always
 * agree; they only differ in whether a master number shows up on the way. Reducing day, month
 * and year separately is the variant most German calculators show (checked December 2026),
 * it makes the working easy to follow, and a master day (11, 22, 29) or year stays visible.
 */

export const MASTER_NUMBERS = [11, 22, 33] as const
export type MasterNumber = (typeof MASTER_NUMBERS)[number]
/** Every life path number: 1-9 and the master numbers 11, 22, 33. */
export const LIFE_PATH_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33] as const
export type LifePathNumber = (typeof LIFE_PATH_NUMBERS)[number]

/** Earliest birth year the calculator offers. */
export const LIFE_PATH_YEAR_MIN = 1900

export const isMasterNumber = (n: number): n is MasterNumber => (MASTER_NUMBERS as readonly number[]).includes(n)

const digits = (n: number) => String(n).split('').map(Number)

/**
 * Digit sums from `n` down to a single digit or a master number, `n` included:
 * 1996 → [1996, 25, 7], 29 → [29, 11], 7 → [7].
 */
export function reduceSteps(n: number): number[] {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`not a positive integer: ${n}`)
  const steps = [n]
  while (n > 9 && !isMasterNumber(n)) {
    n = digits(n).reduce((sum, d) => sum + d, 0)
    steps.push(n)
  }
  return steps
}

/** The root number 1-9 of a number, ignoring master numbers (11 → 2, 22 → 4, 33 → 6). */
export const rootNumber = (n: number) => ((n - 1) % 9) + 1

export interface LifePathPart {
  /** The day, month or year as entered. */
  value: number
  /** Its digit sums down to a single digit or a master number: [1996, 25, 7]. */
  steps: number[]
  /** The reduced value (last step). */
  reduced: number
}

export interface LifePath {
  day: LifePathPart
  month: LifePathPart
  year: LifePathPart
  /** Sum of the three reduced parts. */
  sum: number
  /** Digit sums from `sum` to the result: [20, 2]. */
  sumSteps: number[]
  /** The life path number: 1-9, 11, 22 or 33. */
  number: LifePathNumber
  master: boolean
}

function isRealDate(day: number, month: number, year: number): boolean {
  const date = new Date(Date.UTC(2000, month - 1, day))
  // setUTCFullYear keeps years below 100 as they are (Date.UTC would read them as 19xx).
  date.setUTCFullYear(year, month - 1, day)
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

const part = (value: number): LifePathPart => {
  const steps = reduceSteps(value)
  return { value, steps, reduced: steps.at(-1)! }
}

/** The life path number of a date of birth. Throws a RangeError for a date that does not exist. */
export function lifePath(day: number, month: number, year: number): LifePath {
  if (![day, month, year].every(Number.isInteger) || year < 1 || !isRealDate(day, month, year))
    throw new RangeError(`not a valid date of birth: ${day}.${month}.${year}`)
  const d = part(day)
  const m = part(month)
  const y = part(year)
  const sum = d.reduced + m.reduced + y.reduced
  const sumSteps = reduceSteps(sum)
  const number = sumSteps.at(-1)! as LifePathNumber
  return { day: d, month: m, year: y, sum, sumSteps, number, master: isMasterNumber(number) }
}

/** Days of a month in a given year (29 February only in leap years). */
export function daysInMonth(month: number, year: number): number {
  const date = new Date(Date.UTC(2000, month, 0))
  date.setUTCFullYear(year, month, 0)
  return date.getUTCDate()
}

/** "1 + 9 + 9 + 6 = 25": one line of a digit sum (from `from` to `to`). */
export const digitSumLine = (from: number, to: number) => `${digits(from).join(' + ')} = ${to}`
