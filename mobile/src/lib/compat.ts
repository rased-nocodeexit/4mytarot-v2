/**
 * Compatibility rules of the app (pure, tested): rating bands, pair lookups in the bundle of
 * GET /api/app/v1/compat/{lang}, premium gating of tips and moon details, form checks and the
 * share payload. The scores themselves come from the server (the website's tables).
 */
import type { ChinesePair, CompatBundle, CompatRating, MoonPair, SunPair } from '@/api/compatTypes';
import { shareMessage, type SharePayload } from '@/features/share/share';
import { interpolate } from '@/i18n/translate';

/** The website's rating bands (overall ≥ veryGood → very good, ≥ good → good, else challenging). */
export function ratingFor(overall: number, min: CompatBundle['ratingMin']): CompatRating {
  if (overall >= min.veryGood) return 'veryGood';
  if (overall >= min.good) return 'good';
  return 'challenging';
}

/** The legend's ranges ("ab 80 %", "65–79 %", "unter 65 %") from the bundle's templates. */
export function ratingRanges(bundle: Pick<CompatBundle, 'ratingMin' | 'texts'>): Record<CompatRating, string> {
  const { veryGood, good } = bundle.ratingMin;
  const t = (key: string, params: Record<string, number>) => interpolate(bundle.texts[`zodiacComparison.table.range.${key}`] ?? '', params);
  return {
    veryGood: t('veryGood', { min: veryGood }),
    good: t('good', { min: good, max: veryGood - 1 }),
    challenging: t('challenging', { max: good }),
  };
}

/** Sun-sign pair (the table is symmetric; either order finds it). */
export function findSun(bundle: Pick<CompatBundle, 'sun'>, a: string, b: string): SunPair | null {
  return bundle.sun.find((p) => p.a === a && p.b === b) ?? bundle.sun.find((p) => p.a === b && p.b === a) ?? null;
}

export function findMoon(bundle: Pick<CompatBundle, 'moon'>, a: string, b: string): MoonPair | null {
  return bundle.moon.find((p) => p.a === a && p.b === b) ?? bundle.moon.find((p) => p.a === b && p.b === a) ?? null;
}

/** Chinese pair: ordered (the website's variance depends on the order), person 1 is `a`. */
export function findChinese(bundle: Pick<CompatBundle, 'chineseTable'>, a: string, b: string): ChinesePair | null {
  return bundle.chineseTable.find((p) => p.a === a && p.b === b) ?? null;
}

/** What the sun comparison shows of the relationship tip: the text (premium), a teaser, or nothing. */
export function tipView(pair: SunPair, texts: Record<string, string>, premium: boolean): { kind: 'tip'; text: string } | { kind: 'teaser' } | { kind: 'none' } {
  if (!pair.tip || !texts[pair.tip]) return { kind: 'none' };
  return premium ? { kind: 'tip', text: texts[pair.tip] } : { kind: 'teaser' };
}

/** What the moon comparison shows: always overall + dynamics; sub-scores, element and insight with premium. */
export function moonView(pair: MoonPair, texts: Record<string, string>, premium: boolean, elementOf: (sign: string) => string) {
  const element = elementOf(pair.a);
  return {
    overall: pair.scores.overall,
    dynamics: texts[pair.dynamicsKey] ?? '',
    details: premium
      ? {
          scores: pair.scores,
          elementInfluence: texts[`moonCompatibility.elementInfluence.${element}`] ?? '',
          insight: texts[`moonCompatibility.insight.${pair.dynamics}`] ?? '',
        }
      : null,
  };
}

/** The table's cell label ("Widder und Löwe: sehr gut, 92 %. Vergleich öffnen"). */
export function cellLabel(bundle: Pick<CompatBundle, 'texts'>, first: string, second: string, rating: CompatRating, score: number): string {
  const template = bundle.texts[first === second ? 'zodiacComparison.table.sameSign' : 'zodiacComparison.table.cell'] ?? '{first} – {second}: {score} %';
  return interpolate(template, { first, second, rating: bundle.texts[`zodiacComparison.table.rating.${rating}`] ?? rating, score });
}

/** ISO date from day / month / year fields, or null when impossible (31 February …) or outside 1900 … this year. */
export function isoFromParts(day: string, month: string, year: string, now = new Date()): string | null {
  const d = Number.parseInt(day, 10);
  const m = Number.parseInt(month, 10);
  const y = Number.parseInt(year, 10);
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) return null;
  if (y < 1900 || y > now.getFullYear() || m < 1 || m > 12 || d < 1) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCDate() !== d || date.getUTCMonth() !== m - 1) return null;
  const iso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return iso <= today ? iso : null;
}

/** "14:30" / "9:05" → "14:30" / "09:05"; empty → null; invalid → undefined. */
export function normalizeTime(value: string): string | null | undefined {
  const v = value.trim();
  if (!v) return null;
  const m = /^(\d{1,2})[:.](\d{2})$/.exec(v);
  if (!m) return undefined;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return undefined;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

/** The text and link that go with a shared compatibility picture. */
export function compatSharePayload(input: { title: string; first: string; second: string; score: number; url: string }): SharePayload {
  const line = `${input.title}: ${input.first} & ${input.second} – ${Math.round(input.score)} %`;
  return { title: input.title, message: shareMessage(line, input.url), url: input.url };
}
