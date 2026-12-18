/**
 * Offline astrology for the app: the sun sign of a birth date (the website's calculateSunSign,
 * src/core/utils/moonCalculator.ts) and an approximate Moon (phase, illumination, sign) for any
 * moment, so Today can show the Moon without a connection. The moon calendar month itself
 * comes from the server (astronomy-engine, exact times); this is the fallback.
 */

export const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'] as const;
export type Sign = (typeof SIGNS)[number];
export const isSign = (value: unknown): value is Sign => typeof value === 'string' && (SIGNS as readonly string[]).includes(value);

export const PHASES = ['newMoon', 'waxingCrescent', 'firstQuarter', 'waxingGibbous', 'fullMoon', 'waningGibbous', 'lastQuarter', 'waningCrescent'] as const;
export type Phase = (typeof PHASES)[number];

export type Element = 'fire' | 'earth' | 'air' | 'water';
export const signElement = (sign: Sign): Element => (['fire', 'earth', 'air', 'water'] as const)[SIGNS.indexOf(sign) % 4];

/** Unicode glyphs (text presentation) of the signs. */
export const SIGN_GLYPHS: Record<Sign, string> = {
  aries: '♈︎',
  taurus: '♉︎',
  gemini: '♊︎',
  cancer: '♋︎',
  leo: '♌︎',
  virgo: '♍︎',
  libra: '♎︎',
  scorpio: '♏︎',
  sagittarius: '♐︎',
  capricorn: '♑︎',
  aquarius: '♒︎',
  pisces: '♓︎',
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const norm360 = (deg: number) => ((deg % 360) + 360) % 360;

/** Julian day of a calendar date and decimal hour (UT). */
export function julianDay(year: number, month: number, day: number, hour = 12): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const jd = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  return jd + (hour - 12) / 24;
}

const julianDayOf = (date: Date) => date.getTime() / 86_400_000 + 2440587.5;

const signOfLongitude = (longitude: number): Sign => SIGNS[Math.floor(norm360(longitude) / 30) % 12];

function sunLongitude(jd: number): number {
  const d = jd - 2451545.0;
  const L = 280.46 + 0.9856474 * d;
  const g = rad(357.528 + 0.9856003 * d);
  return norm360(L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g));
}

/** The website's Moon longitude (main periodic terms; good to a fraction of a degree). */
function moonLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  const L0 = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + (T * T * T) / 538841 - (T * T * T * T) / 65194000;
  const M = rad(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + (T * T * T) / 69699 - (T * T * T * T) / 14712000);
  const Ms = rad(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + (T * T * T) / 24490000);
  const D = rad(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + (T * T * T) / 545868 - (T * T * T * T) / 113065000);
  const F = rad(93.272095 + 483202.0175233 * T - 0.0036539 * T * T - (T * T * T) / 3526000 + (T * T * T * T) / 863310000);
  return norm360(
    L0 +
      6.288774 * Math.sin(M) +
      1.274027 * Math.sin(2 * D - M) +
      0.658314 * Math.sin(2 * D) +
      0.213618 * Math.sin(2 * M) -
      0.185116 * Math.sin(Ms) -
      0.114332 * Math.sin(2 * F) +
      0.058793 * Math.sin(2 * (D - M)) +
      0.057066 * Math.sin(2 * D - Ms - M) +
      0.053322 * Math.sin(2 * D + M) +
      0.045758 * Math.sin(2 * D - Ms) -
      0.040923 * Math.sin(Ms - M) -
      0.03472 * Math.sin(D) -
      0.030383 * Math.sin(Ms + M) +
      0.015327 * Math.sin(2 * (D - F)) -
      0.012528 * Math.sin(M + 2 * F) +
      0.01098 * Math.sin(M - 2 * F) +
      0.010674 * Math.sin(4 * D - M) +
      0.010034 * Math.sin(3 * M) +
      0.008548 * Math.sin(4 * D - 2 * M) -
      0.00791 * Math.sin(Ms - M + 2 * D) -
      0.006783 * Math.sin(2 * D + Ms),
  );
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parses "YYYY-MM-DD" (a real date) into its parts. */
export function parseDate(value: string | null | undefined): { year: number; month: number; day: number } | null {
  const m = value ? DATE_RE.exec(value) : null;
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(2000, month - 1, day));
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return { year, month, day };
}

/** Sun sign of a birth date "YYYY-MM-DD" (Sun's longitude at noon, as on the website). */
export function sunSign(birthDate: string | null | undefined): Sign | null {
  const d = parseDate(birthDate);
  if (!d) return null;
  return signOfLongitude(sunLongitude(julianDay(d.year, d.month, d.day, 12)));
}

export interface MoonNow {
  phase: Phase;
  /** Lit share of the disc, whole percent. */
  illumination: number;
  /** Moon–Sun elongation in degrees (0 new, 180 full). */
  elongation: number;
  sign: Sign;
}

/** Phase from the elongation: a main phase within about half a day of its exact moment. */
export function phaseOf(elongation: number): Phase {
  const e = norm360(elongation);
  const near = (target: number) => Math.min(Math.abs(e - target), 360 - Math.abs(e - target)) < 6.5;
  if (near(0)) return 'newMoon';
  if (near(90)) return 'firstQuarter';
  if (near(180)) return 'fullMoon';
  if (near(270)) return 'lastQuarter';
  if (e < 90) return 'waxingCrescent';
  if (e < 180) return 'waxingGibbous';
  if (e < 270) return 'waningGibbous';
  return 'waningCrescent';
}

/** The Moon at a moment (approximate, offline). */
export function moonAt(date: Date): MoonNow {
  const jd = julianDayOf(date);
  const moon = moonLongitude(jd);
  const elongation = norm360(moon - sunLongitude(jd));
  return {
    phase: phaseOf(elongation),
    illumination: Math.round(((1 - Math.cos(rad(elongation))) / 2) * 100),
    elongation: Math.round(elongation * 10) / 10,
    sign: signOfLongitude(moon),
  };
}

/**
 * Moon sign of a birth (approximate, on the device): the Moon's longitude at the birth time
 * (local time read as Central European time when no zone is known), else at noon. The Moon
 * moves about 13° a day, so without a time the sign may be off near a boundary: `exact` says
 * whether a time was given.
 */
export function moonSignOf(birthDate: string | null | undefined, birthTime?: string | null): { sign: Sign; exact: boolean } | null {
  const d = parseDate(birthDate);
  if (!d) return null;
  const m = birthTime ? /^(\d{2}):(\d{2})$/.exec(birthTime) : null;
  const hour = m ? Number(m[1]) + Number(m[2]) / 60 - 1 : 12;
  return { sign: signOfLongitude(moonLongitude(julianDay(d.year, d.month, d.day, hour))), exact: !!m };
}
