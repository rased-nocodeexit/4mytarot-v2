/**
 * Life path number from a date of birth: the website's method (src/core/utils/lifePath.ts):
 * day, month and year are each reduced by digit sums to one digit, keeping the master numbers
 * 11, 22 and 33 at every step; the three results are added and the sum is reduced the same way.
 * Pure; covered by profile.test.ts.
 */
export const MASTER_NUMBERS = [11, 22, 33] as const;
export const LIFE_PATH_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33] as const;
export const LIFE_PATH_YEAR_MIN = 1900;

export const isMasterNumber = (n: number) => (MASTER_NUMBERS as readonly number[]).includes(n);

/** The root 1–9 of a number (11 → 2, 22 → 4, 33 → 6). */
export const rootNumber = (n: number) => ((n - 1) % 9) + 1;

const digitSum = (n: number) =>
  String(n)
    .split('')
    .reduce((sum, d) => sum + Number(d), 0);

/** Digit sums from n down to one digit or a master number, n included: 1996 → [1996, 25, 7]. */
export function reduceSteps(n: number): number[] {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`not a positive integer: ${n}`);
  const steps = [n];
  while (n > 9 && !isMasterNumber(n)) {
    n = digitSum(n);
    steps.push(n);
  }
  return steps;
}

export interface LifePathPart {
  value: number;
  steps: number[];
  reduced: number;
}

export interface LifePathResult {
  day: LifePathPart;
  month: LifePathPart;
  year: LifePathPart;
  sum: number;
  sumSteps: number[];
  number: number;
  master: boolean;
}

export function isRealDate(day: number, month: number, year: number): boolean {
  if (![day, month, year].every(Number.isInteger) || year < 1 || month < 1 || month > 12 || day < 1) return false;
  const date = new Date(Date.UTC(2000, month - 1, day));
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

const part = (value: number): LifePathPart => {
  const steps = reduceSteps(value);
  return { value, steps, reduced: steps[steps.length - 1] };
};

/**
 * The life path of a date of birth, or null for an impossible date or a year outside
 * `yearMin` … the current year (the website's form range).
 */
export function lifePath(day: number, month: number, year: number, now: Date = new Date(), yearMin = LIFE_PATH_YEAR_MIN): LifePathResult | null {
  if (!isRealDate(day, month, year) || year < yearMin || year > now.getFullYear()) return null;
  const d = part(day);
  const m = part(month);
  const y = part(year);
  const sum = d.reduced + m.reduced + y.reduced;
  const sumSteps = reduceSteps(sum);
  const number = sumSteps[sumSteps.length - 1];
  return { day: d, month: m, year: y, sum, sumSteps, number, master: isMasterNumber(number) };
}

/** "1996 → 25 → 7" */
export const stepsText = (steps: readonly number[]) => steps.join(' → ');
