/**
 * Geometry and scores of the two pictures ported from the website's dashboard
 * (src/features/member/dashboard/logic.ts, visualizations/AnnualEnergyChart.client.tsx and
 * AstroChartWheel.client.tsx): the annual energy chart of the annual reading and the zodiac
 * wheel of the astro profile. Same numbers as the website; pure, tested in astroPlus.test.ts.
 */
import { suitOf } from './insights';

// ---- Annual energy (v1 AnnualEnergyChart) ---------------------------------------------------

const CHALLENGING_MAJOR = [13, 15, 16];
const MILDLY_CHALLENGING_MAJOR = [12, 18];
const POSITIVE_MAJOR = [0, 1, 3, 6, 10, 17, 19, 21];

/** The energy (0–100) of a month's card, the website's cardEnergyScore. */
export function cardEnergyScore(cardId: number, reversed: boolean): number {
  let base = 65;
  const suit = suitOf(cardId);
  if (suit === 'major') {
    if (POSITIVE_MAJOR.includes(cardId)) base = 85;
    else if (CHALLENGING_MAJOR.includes(cardId)) base = 35;
    else if (MILDLY_CHALLENGING_MAJOR.includes(cardId)) base = 50;
    else base = 70;
  } else if (suit === 'cups') {
    const n = ((cardId - 36) % 14) + 1;
    base = [5, 7, 8].includes(n) ? 45 : [1, 2, 3, 6, 9, 10].includes(n) ? 80 : 65;
  } else if (suit === 'wands') {
    const n = ((cardId - 22) % 14) + 1;
    base = [5, 7, 10].includes(n) ? 50 : [1, 3, 4, 6].includes(n) ? 80 : 68;
  } else if (suit === 'swords') {
    const n = ((cardId - 50) % 14) + 1;
    base = [3, 5, 7, 8, 9, 10].includes(n) ? 35 : [1, 6].includes(n) ? 70 : 55;
  } else if (suit === 'pentacles') {
    const n = ((cardId - 64) % 14) + 1;
    base = [5, 7].includes(n) ? 48 : [1, 3, 6, 9, 10].includes(n) ? 78 : 65;
  }
  if (reversed) base = base > 60 ? Math.max(30, base - 25) : Math.min(55, base + 10);
  return Math.round(base);
}

export type EnergyBand = 'high' | 'balanced' | 'reflective' | 'deep';

/** The website's bands: ≥ 75 high, ≥ 60 balanced, ≥ 45 reflective, else deep. */
export function energyBand(score: number): EnergyBand {
  if (score >= 75) return 'high';
  if (score >= 60) return 'balanced';
  if (score >= 45) return 'reflective';
  return 'deep';
}

/** Short month names of the website's chart (verbatim from v1). */
export const MONTH_SHORT: Record<string, readonly string[]> = {
  de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  fr: ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  it: ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'],
  tr: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
};

export interface AnnualEnergy {
  months: { month: number; name: string; energy: number; band: EnergyBand; current: boolean }[];
  average: number;
  /** Month names with energy ≥ 75 (power months) and < 45 (rest periods). */
  high: string[];
  low: string[];
}

/**
 * The chart's data: one point per month card (sorted by month), the rounded average and the
 * power and rest months. `currentMonth` (1–12) is highlighted, or null outside the reading's year.
 */
export function annualEnergy(cards: readonly { month: number; cardId: number; reversed: boolean }[], lang: string, currentMonth: number | null): AnnualEnergy {
  const names = MONTH_SHORT[lang] ?? MONTH_SHORT.de;
  const months = [...cards]
    .filter((c) => c.month >= 1 && c.month <= 12)
    .sort((a, b) => a.month - b.month)
    .map((c) => {
      const energy = cardEnergyScore(c.cardId, c.reversed);
      return { month: c.month, name: names[c.month - 1], energy, band: energyBand(energy), current: c.month === currentMonth };
    });
  const average = months.length ? Math.round(months.reduce((a, m) => a + m.energy, 0) / months.length) : 0;
  return {
    months,
    average,
    high: months.filter((m) => m.energy >= 75).map((m) => m.name),
    low: months.filter((m) => m.energy < 45).map((m) => m.name),
  };
}

export interface Point {
  x: number;
  y: number;
}

export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Scores (0–100) as points in a width × height box with padding (the website's chartPoints). */
export function chartPoints(scores: readonly number[], width: number, height: number, pad: Padding): Point[] {
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const step = scores.length > 1 ? innerW / (scores.length - 1) : 0;
  return scores.map((s, i) => ({
    x: pad.left + (scores.length > 1 ? i * step : innerW / 2),
    y: pad.top + innerH * (1 - Math.max(0, Math.min(100, s)) / 100),
  }));
}

/** Smooth path through points (Catmull-Rom → cubic Bézier, the website's smoothPath). */
export function smoothPath(points: readonly Point[]): string {
  if (!points.length) return '';
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x.toFixed(2)},${c1.y.toFixed(2)} ${c2.x.toFixed(2)},${c2.y.toFixed(2)} ${p2.x},${p2.y}`;
  }
  return d;
}

/** The line closed down to the baseline, for the area fill. */
export function areaPath(points: readonly Point[], baseline: number): string {
  if (!points.length) return '';
  return `${smoothPath(points)} L${points[points.length - 1].x},${baseline} L${points[0].x},${baseline} Z`;
}

// ---- Zodiac wheel (v1 AstroChartWheel + ChartWheelSegment) -------------------------------------

/** Annular sector of sign `index` (0 = Aries at the top, clockwise), in a box centred on cx, cy. */
export function wheelSegmentPath(index: number, outer: number, inner: number, cx: number, cy: number): string {
  const start = ((index * 30 - 90) * Math.PI) / 180;
  const end = (((index + 1) * 30 - 90) * Math.PI) / 180;
  const p = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(3)} ${(cy + r * Math.sin(a)).toFixed(3)}`;
  return `M ${p(outer, start)} A ${outer} ${outer} 0 0 1 ${p(outer, end)} L ${p(inner, end)} A ${inner} ${inner} 0 0 0 ${p(inner, start)} Z`;
}

/** The middle of sign `index`'s sector at `radius`. */
export function wheelPoint(index: number, radius: number, cx: number, cy: number): Point {
  const mid = ((index * 30 + 15 - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(mid), y: cy + radius * Math.sin(mid) };
}

/** The wheel is drawn in a 300 × 300 box around this centre (the website's viewBox). */
export const WHEEL_CENTER = 150;

/** Index of the sign under a touch at (x, y) on a wheel drawn `size` points wide, or null off the ring of signs. */
export function signAtPoint(x: number, y: number, size: number): number | null {
  const scale = 300 / size;
  const dx = x * scale - WHEEL_CENTER;
  const dy = y * scale - WHEEL_CENTER;
  const r = Math.hypot(dx, dy);
  if (r < 55 || r > 112) return null;
  // 0° at the top, clockwise (Aries starts at the top, as on the website).
  const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
  return Math.floor(deg / 30) % 12;
}
