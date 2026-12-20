/**
 * Birth card and year card, offline. Same method and results as the website's calculators
 * (src/core/utils/birthCard.ts and yearCard.ts of the website; the texts come with the tools
 * bundle, assets/content/tools-<lang>.json):
 *
 * - Birth cards (personality and soul card, after Angeles Arrien / Mary K. Greer): day + month +
 *   year of birth, digit sum until ≤ 22 (22 = The Fool, 0) → personality card; its digit sum
 *   → soul card (1–9 are both at once; 19 passes 10 on its way to 1).
 * - Year card: day + month of birth + the year in question, digit sum until ≤ 22.
 */

const MAJOR_ARCANA = 22;

const digitSum = (n: number) =>
  String(n)
    .split('')
    .reduce((sum, digit) => sum + Number(digit), 0);

function isRealDate(day: number, month: number, year: number): boolean {
  const date = new Date(Date.UTC(2000, month - 1, day));
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Days of a month in a year (29 February only in leap years). */
export function daysInMonth(month: number, year: number): number {
  const date = new Date(Date.UTC(2000, month, 0));
  date.setUTCFullYear(year, month, 0);
  return date.getUTCDate();
}

export interface BirthCards {
  /** day + month + year. */
  total: number;
  /** The personality number, 1–22. */
  number: number;
  /** Card id (0–21) of the personality card; 22 → 0, The Fool. */
  personality: number;
  /** Card id (1–9) of the soul card; equal to `personality` for 1–9. */
  soul: number;
  /** Only for 19: The Wheel of Fortune (10) between The Sun and The Magician. */
  middle: number | null;
  /** Every number from `total` down to the soul card: [1990, 19, 10, 1]. */
  steps: number[];
}

/** Personality and soul card for a date of birth; null for a date that does not exist. */
export function birthCards(day: number, month: number, year: number): BirthCards | null {
  if (![day, month, year].every(Number.isInteger) || year < 1 || !isRealDate(day, month, year)) return null;
  const total = day + month + year;
  const steps = [total];
  let n = total;
  while (n > MAJOR_ARCANA) {
    n = digitSum(n);
    steps.push(n);
  }
  const number = n;
  const path = [number];
  while (n > 9) {
    n = digitSum(n);
    path.push(n);
  }
  return {
    total,
    number,
    personality: number === MAJOR_ARCANA ? 0 : number,
    soul: n,
    middle: path.length === 3 ? path[1] : null,
    steps: [...steps, ...path.slice(1)],
  };
}

/** Card id (0–21) of the year card for a birthday in `year`; null for an impossible birthday. 29 February works for every year. */
export function yearCard(day: number, month: number, year: number): number | null {
  if (![day, month, year].every(Number.isInteger) || year < 1 || !isRealDate(day, month, 2000)) return null;
  let n = day + month + year;
  while (n > MAJOR_ARCANA) n = digitSum(n);
  return n === MAJOR_ARCANA ? 0 : n;
}

/** The calculation written out: "14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10". */
export function yearCardSteps(day: number, month: number, year: number): string {
  let n = day + month + year;
  const steps = [`${day} + ${month} + ${year} = ${n}`];
  while (n > MAJOR_ARCANA) {
    const next = digitSum(n);
    steps.push(`${String(n).split('').join(' + ')} = ${next}`);
    n = next;
  }
  return steps.join(' → ');
}

/** Roman numerals of the 22 Major Arcana, Rider-Waite-Smith order (Strength VIII, Justice XI; The Fool 0). */
export const MAJOR_NUMERALS = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'] as const;

/** The path from birthday to card, as the website's result shows it: "… = 10 → Wheel of Fortune (X)"; '' for an impossible birthday. */
export function yearCardPath(day: number, month: number, year: number, name: string): string {
  const id = yearCard(day, month, year);
  return id === null ? '' : `${yearCardSteps(day, month, year)} → ${name} (${MAJOR_NUMERALS[id]})`;
}

/** The birth-card sum written out: "14 + 3 + 1985 = 2002 → 2 + 0 + 0 + 2 = 4". */
export function birthCardSteps(day: number, month: number, year: number): string {
  const cards = birthCards(day, month, year);
  if (!cards) return '';
  const parts = [`${day} + ${month} + ${year} = ${cards.total}`];
  for (let i = 1; i < cards.steps.length; i++) parts.push(`${String(cards.steps[i - 1]).split('').join(' + ')} = ${cards.steps[i]}`);
  return parts.join(' → ');
}

/** The year card of a year as a whole (digit sum of the year), e.g. 2027 → 11. */
export function universalYearCard(year: number): number {
  let n = year;
  while (n > MAJOR_ARCANA) n = digitSum(n);
  return n === MAJOR_ARCANA ? 0 : n;
}

/** The year people ask about: the coming one from October on, else the current one. */
export const defaultYearCardYear = (today: Date) => (today.getMonth() >= 9 ? today.getFullYear() + 1 : today.getFullYear());

/**
 * The year cards that can come up in `year`, with the sums of day and month (2–43) that lead to
 * each (day and month only move the total by 41, so a year never uses all 22 cards). As on the
 * website's year-card page.
 */
export function possibleYearCards(year: number): Map<number, number[]> {
  const cards = new Map<number, number[]>();
  for (let sum = 2; sum <= 43; sum++) {
    // Any real birthday with this sum stands for all of them (1st–31st of January, then December).
    const id = (sum <= 32 ? yearCard(sum - 1, 1, year) : yearCard(sum - 12, 12, year)) ?? 0;
    cards.set(id, [...(cards.get(id) ?? []), sum]);
  }
  return cards;
}

/** "A, B and C" / "A, B or C" in the language; a plain comma list where Intl.ListFormat is missing. */
export function formatList(items: readonly string[], lang: string, type: 'conjunction' | 'disjunction'): string {
  const ListFormat = (Intl as unknown as { ListFormat?: new (l: string, o: { type: string }) => { format: (items: readonly string[]) => string } }).ListFormat;
  if (ListFormat) {
    try {
      return new ListFormat(lang, { type }).format(items);
    } catch {
      // Fall through to the plain list.
    }
  }
  return items.join(', ');
}

/**
 * The facts of a year the year-card texts use (website: the year-card page): the worked example
 * (birthday on 14 March), how many and which cards the year can give, the range of the sums.
 */
export function yearCardFacts(year: number, names: readonly string[], lang: string): Record<string, string | number> {
  const possible = possibleYearCards(year);
  return {
    year,
    steps: yearCardSteps(14, 3, year),
    card: names[yearCard(14, 3, year) ?? 0] ?? '',
    count: possible.size,
    cards: formatList([...possible.keys()].sort((a, b) => a - b).map((id) => names[id] ?? ''), lang, 'conjunction'),
    min: year + 2,
    max: year + 43,
  };
}

/** Replaces {placeholders}; an unknown one stays as it is. */
export const fillTemplate = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
