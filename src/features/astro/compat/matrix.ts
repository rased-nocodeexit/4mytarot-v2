/**
 * The 12 × 12 zodiac compatibility table under the comparison tool. It does not have rules of
 * its own: every cell is the tool's overall score (getCompatibilityDetail, which documents the
 * element / modality / aspect rule set) cut into three bands, so the table and the tool can
 * never disagree. The bands are the tool's own colour cuts (scoreTone: 80 and 65).
 */
import { getCompatibilityDetail } from '@core/data/zodiacCompatibility'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'

export type CompatRating = 'veryGood' | 'good' | 'challenging'

export const RATINGS: CompatRating[] = ['veryGood', 'good', 'challenging']

/** Lowest overall score of each band ("challenging" is everything below "good"). */
export const RATING_MIN = { veryGood: 80, good: 65 } as const

export function ratingFor(score: number): CompatRating {
  if (score >= RATING_MIN.veryGood) return 'veryGood'
  if (score >= RATING_MIN.good) return 'good'
  return 'challenging'
}

export interface MatrixCell {
  score: number
  rating: CompatRating
}

/** Row sign → column sign → cell, for all 144 ordered pairs (the diagonal is the same sign twice). */
export function compatibilityMatrix(): Record<string, Record<string, MatrixCell>> {
  return Object.fromEntries(
    ZODIAC_SIGNS.map((row) => [
      row.key,
      Object.fromEntries(
        ZODIAC_SIGNS.map((col) => {
          const score = getCompatibilityDetail(row.key, col.key)!.scores.overall
          return [col.key, { score, rating: ratingFor(score) }]
        }),
      ),
    ]),
  )
}
