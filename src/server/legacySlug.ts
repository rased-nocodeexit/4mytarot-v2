/**
 * Old slugs Google still remembers from early v1 (before the slugs were cleaned up):
 * umlauts and accents kept or dropped ("könig-der-stäbe", "sept-de-b-tons", "ba-rahibe"),
 * cards renamed since ("page-der-muenzen" → "bube-der-muenzen", "il-papa" → "il-ierofante",
 * "tres-de-varas" → "tres-de-bastos"). Each is mapped to the one current slug it clearly
 * means, so the proxy can answer 301 instead of 404. Pure, no I/O: see legacySlug.test.ts.
 */
import type { Locale } from '@/routes/locales'

/** Whole-word renames per language (old → current), applied after transliteration. */
const RENAMES: Partial<Record<Locale, Record<string, string>>> = {
  de: { page: 'bube' },
  es: { varas: 'bastos' },
  it: { papa: 'ierofante' },
}

const GERMAN: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }
const TURKISH: Record<string, string> = { ı: 'i', ş: 's', ğ: 'g', ç: 'c', ö: 'o', ü: 'u' }

function decode(slug: string): string {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

/** Lower case, language-aware transliteration, only [a-z0-9-], single hyphens. */
export function transliterate(locale: Locale, slug: string): string {
  let s = decode(slug).toLowerCase()
  const map = locale === 'de' ? GERMAN : locale === 'tr' ? TURKISH : null
  if (map) s = s.replace(/[äöüßışğç]/g, (c) => map[c] ?? c)
  s = s.normalize('NFD').replace(/[̀-ͯ]/g, '')
  return s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function rename(locale: Locale, slug: string): string {
  const words = RENAMES[locale]
  if (!words) return slug
  return slug
    .split('-')
    .map((w) => words[w] ?? w)
    .join('-')
}

/** Levenshtein distance, stopping early once it exceeds `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, cur[j])
    }
    if (best > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

const compact = (s: string) => s.replace(/-/g, '')

/**
 * The current slug an old one stands for, or null. `suffix` is the ending current slugs may
 * carry that old ones lacked ("-tarot-lexikon"). A near match (one character off, after
 * transliteration and renames) only counts when it is the single closest slug.
 */
export function matchLegacySlug(locale: Locale, slug: string, current: ReadonlySet<string>, suffix = ''): string | null {
  const base = rename(locale, transliterate(locale, slug))
  if (!base) return null
  for (const candidate of [base, `${base}${suffix}`]) if (candidate !== slug && current.has(candidate)) return candidate

  const want = compact(base.endsWith(suffix) && suffix ? base.slice(0, -suffix.length) : base)
  if (want.length < 3) return null
  let found: string | null = null
  let ambiguous = false
  for (const candidate of current) {
    const stem = suffix && candidate.endsWith(suffix) ? candidate.slice(0, -suffix.length) : candidate
    if (distance(want, compact(stem), 1) <= 1) {
      if (found) ambiguous = true
      found = candidate
    }
  }
  return found && !ambiguous && found !== slug ? found : null
}
