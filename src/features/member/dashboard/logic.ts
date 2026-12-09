/**
 * Pure logic of the dashboard cards and charts (ported from the v1 components and
 * useCardStatistics), kept out of the components so it can be unit-tested.
 */
import { getSuitFromId } from '@core/utils/cardEnergyAnalysis'

export type Suit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles'

/** Challenging Major Arcana: Hanged Man, Death, Devil, Tower, Moon (v1 Weekly/Monthly cards). */
export const CHALLENGING_MAJOR_ARCANA = [12, 13, 15, 16, 18]

/** v1 getWeekDisplay: "1.12. - 7.12.2026" (local date parts of the ISO week start). */
export function weekDisplay(weekStart: string): string {
  const [y, m, d] = weekStart.slice(0, 10).split('-').map(Number)
  const start = new Date(y, m - 1, d)
  const end = new Date(y, m - 1, d + 6)
  const fmt = (x: Date) => `${x.getDate()}.${x.getMonth() + 1}.`
  return `${fmt(start)} - ${fmt(end)}${end.getFullYear()}`
}

/** Parses YYYY-MM-DD as a local date (new Date('2026-12-01') would be UTC midnight). */
export function localDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

// ---- Weekly impulse / monthly message card energy -------------------------------------

/** v1 WeeklyImpulseCard: challenging when reversed or a challenging Major Arcana. */
export function singleCardEnergy(cardId: number, reversed: boolean): 'positive' | 'challenging' {
  return reversed || CHALLENGING_MAJOR_ARCANA.includes(cardId) ? 'challenging' : 'positive'
}

/** v1 MonthlyMessageCard: score 1 per reversed card and per challenging Major; ≥2 = challenging. */
export function twoCardEnergy(cards: { id: number; reversed: boolean }[]): 'positive' | 'challenging' {
  let score = 0
  for (const c of cards) {
    if (c.reversed) score += 1
    if (CHALLENGING_MAJOR_ARCANA.includes(c.id)) score += 1
  }
  return score >= 2 ? 'challenging' : 'positive'
}

/** Picks a text from a variant list with v1's seed (card id or sum of ids). */
export function pickVariant(texts: unknown, seed: number): string {
  const list = Array.isArray(texts) ? (texts as string[]) : typeof texts === 'string' ? [texts] : []
  if (!list.length) return ''
  return list[seed % list.length] || list[0] || ''
}

// ---- Card statistics (v1 useCardStatistics) -----------------------------------------------

export interface CardStatistic {
  cardId: number
  suit: Suit
  totalCount: number
  readingsCount: number
  impulsesCount: number
  reversedCount: number
}

export interface CardStatisticsResult {
  topCards: CardStatistic[]
  totalReadings: number
  totalImpulses: number
  totalCardsDrawn: number
  suitBreakdown: Record<Suit, number>
}

const validCard = (id: number) => Number.isInteger(id) && id >= 0 && id <= 77

export function cardStatistics(
  readings: { cards: { cardId: number; reversed: boolean }[] }[],
  impulses: { card_id: number; card_reversed: boolean }[],
  limit = 5,
): CardStatisticsResult {
  const counts = new Map<number, { total: number; readings: number; impulses: number; reversed: number }>()
  const suitBreakdown: Record<Suit, number> = { major: 0, wands: 0, cups: 0, swords: 0, pentacles: 0 }
  const bump = (id: number, reversed: boolean, source: 'readings' | 'impulses') => {
    const c = counts.get(id) ?? { total: 0, readings: 0, impulses: 0, reversed: 0 }
    c.total++
    c[source]++
    if (reversed) c.reversed++
    counts.set(id, c)
    const suit = validCard(id) ? getSuitFromId(id) : null
    if (suit) suitBreakdown[suit]++
  }
  let fromReadings = 0
  for (const r of readings) {
    for (const card of r.cards) {
      fromReadings++
      bump(card.cardId, card.reversed, 'readings')
    }
  }
  for (const i of impulses) bump(i.card_id, i.card_reversed, 'impulses')

  const sorted = [...counts.entries()]
    .filter(([id]) => validCard(id))
    .map(([cardId, c]) => ({
      cardId,
      suit: getSuitFromId(cardId) as Suit,
      totalCount: c.total,
      readingsCount: c.readings,
      impulsesCount: c.impulses,
      reversedCount: c.reversed,
    }))
    .sort((a, b) => b.totalCount - a.totalCount)

  return {
    topCards: sorted.slice(0, limit),
    totalReadings: readings.length,
    totalImpulses: impulses.length,
    totalCardsDrawn: fromReadings + impulses.length,
    suitBreakdown,
  }
}

/** v1 usePersonalSummary: suit with the highest count (null when nothing was drawn). */
export function dominantSuit(breakdown: Record<string, number>): string | null {
  const entries = Object.entries(breakdown)
  if (!entries.length) return null
  return [...entries].sort((a, b) => b[1] - a[1])[0][0]
}

// ---- Annual energy (v1 AnnualEnergyChart) -------------------------------------------------

const CHALLENGING_MAJOR = [13, 15, 16]
const MILDLY_CHALLENGING_MAJOR = [12, 18]
const POSITIVE_MAJOR = [0, 1, 3, 6, 10, 17, 19, 21]

export function cardEnergyScore(cardId: number, isReversed: boolean): number {
  let base = 65
  const suit = getSuitFromId(cardId)
  if (suit === 'major') {
    if (POSITIVE_MAJOR.includes(cardId)) base = 85
    else if (CHALLENGING_MAJOR.includes(cardId)) base = 35
    else if (MILDLY_CHALLENGING_MAJOR.includes(cardId)) base = 50
    else base = 70
  } else if (suit === 'cups') {
    const n = ((cardId - 36) % 14) + 1
    base = [5, 7, 8].includes(n) ? 45 : [1, 2, 3, 6, 9, 10].includes(n) ? 80 : 65
  } else if (suit === 'wands') {
    const n = ((cardId - 22) % 14) + 1
    base = [5, 7, 10].includes(n) ? 50 : [1, 3, 4, 6].includes(n) ? 80 : 68
  } else if (suit === 'swords') {
    const n = ((cardId - 50) % 14) + 1
    base = [3, 5, 7, 8, 9, 10].includes(n) ? 35 : [1, 6].includes(n) ? 70 : 55
  } else if (suit === 'pentacles') {
    const n = ((cardId - 64) % 14) + 1
    base = [5, 7].includes(n) ? 48 : [1, 3, 6, 9, 10].includes(n) ? 78 : 65
  }
  if (isReversed) base = base > 60 ? Math.max(30, base - 25) : Math.min(55, base + 10)
  return Math.round(base)
}

export type EnergyBand = 'high' | 'balanced' | 'reflective' | 'deep'
/** v1 getEnergyColor bands: ≥75 gold, ≥60 emerald, ≥45 violet, else deep purple. */
export function energyBand(score: number): EnergyBand {
  if (score >= 75) return 'high'
  if (score >= 60) return 'balanced'
  if (score >= 45) return 'reflective'
  return 'deep'
}

// ---- Chart geometry ---------------------------------------------------------------------

export interface Point {
  x: number
  y: number
}

/** Maps scores (0–100) to points in a width × height box with padding. */
export function chartPoints(scores: number[], width: number, height: number, pad = { top: 10, right: 10, bottom: 24, left: 30 }): Point[] {
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const step = scores.length > 1 ? innerW / (scores.length - 1) : 0
  return scores.map((s, i) => ({
    x: pad.left + (scores.length > 1 ? i * step : innerW / 2),
    y: pad.top + innerH * (1 - Math.max(0, Math.min(100, s)) / 100),
  }))
}

/** Smooth path through points (monotone-ish Catmull-Rom → cubic Bézier, like recharts' monotone). */
export function smoothPath(points: Point[]): string {
  if (!points.length) return ''
  if (points.length === 1) return `M${points[0].x},${points[0].y}`
  let d = `M${points[0].x},${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }
    d += ` C${c1.x.toFixed(2)},${c1.y.toFixed(2)} ${c2.x.toFixed(2)},${c2.y.toFixed(2)} ${p2.x},${p2.y}`
  }
  return d
}

/** Closes a line path down to the baseline for an area fill. */
export function areaPath(points: Point[], baseline: number): string {
  if (!points.length) return ''
  return `${smoothPath(points)} L${points[points.length - 1].x},${baseline} L${points[0].x},${baseline} Z`
}

/** Annular sector of the astro wheel (v1 ChartWheelSegment geometry, 300×300 viewBox). */
export function wheelSegmentPath(index: number, outer = 100, inner = 60, cx = 150, cy = 150): string {
  const start = ((index * 30 - 90) * Math.PI) / 180
  const end = (((index + 1) * 30 - 90) * Math.PI) / 180
  const p = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(3)} ${(cy + r * Math.sin(a)).toFixed(3)}`
  return `M ${p(outer, start)} A ${outer} ${outer} 0 0 1 ${p(outer, end)} L ${p(inner, end)} A ${inner} ${inner} 0 0 0 ${p(inner, start)} Z`
}

export function wheelPoint(index: number, radius: number, cx = 150, cy = 150): Point {
  const mid = ((index * 30 + 15 - 90) * Math.PI) / 180
  return { x: cx + radius * Math.cos(mid), y: cy + radius * Math.sin(mid) }
}

// ---- Monthly heatmap (v1 MonthlyHeatmap) ---------------------------------------------------

export interface HeatmapDay {
  date: string
  day: number
  score: number
  symbol?: 'sun' | 'moon' | 'star' | 'sparkle' | null
  label?: string
}

/**
 * Monday-based month grid (null = padding cell). Days without a score get v1's
 * "50 ± 15" fallback, made deterministic per day (v1 used Math.random()).
 */
export function heatmapGrid(
  monthStart: string,
  energies: { date: string; score: number; symbol?: HeatmapDay['symbol']; label?: string }[],
): { cells: (HeatmapDay | null)[]; year: number; month: number } {
  const start = localDate(monthStart)
  const year = start.getFullYear()
  const month = start.getMonth()
  const firstDow = new Date(year, month, 1).getDay()
  const offset = firstDow === 0 ? 6 : firstDow - 1
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const byDay = new Map<number, (typeof energies)[number]>()
  for (const e of energies) {
    const d = localDate(e.date)
    if (d.getFullYear() === year && d.getMonth() === month) byDay.set(d.getDate(), e)
  }
  const pad = (n: number) => String(n).padStart(2, '0')
  const cells: (HeatmapDay | null)[] = Array.from({ length: offset }, () => null)
  for (let day = 1; day <= daysInMonth; day++) {
    const e = byDay.get(day)
    cells.push({
      date: `${year}-${pad(month + 1)}-${pad(day)}`,
      day,
      score: e?.score ?? 50 + ((day * 37) % 30) - 15,
      symbol: e?.symbol ?? null,
      label: e?.label ?? '',
    })
  }
  while (cells.length % 7) cells.push(null)
  return { cells, year, month }
}

/** v1 getEnergyColor of the heatmap: 6 steps from violet (calm) to gold (powerful). */
export function heatmapLevel(score: number): 0 | 1 | 2 | 3 | 4 | 5 {
  if (score <= 30) return 0
  if (score <= 45) return 1
  if (score <= 55) return 2
  if (score <= 65) return 3
  if (score <= 80) return 4
  return 5
}

/** v1 LOCALE_MAP for Intl date formatting. */
export const INTL_LOCALE: Record<string, string> = {
  de: 'de-DE',
  en: 'en-US',
  es: 'es-ES',
  it: 'it-IT',
  fr: 'fr-FR',
  tr: 'tr-TR',
}

/** "Dezember 2026" (v1 format(date, 'MMMM yyyy')). */
export function monthDisplay(monthStart: string, locale: string): string {
  return localDate(monthStart).toLocaleDateString(INTL_LOCALE[locale] ?? 'de-DE', { month: 'long', year: 'numeric' })
}
