/** Small text helpers shared by the lexicon and card-article admin (pure, unit-tested). */

/** Hard limit of metaDescription in the content schemas. */
export const META_MAX = 170
/** What the v1 prompts asked for; longer descriptions get cut in the SERP. */
export const META_RECOMMENDED = 160

/** Trimmed, non-empty strings of an unknown value (AI arrays, form input). */
export function toStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.map((v) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '')).filter(Boolean)
}

/** Textarea "one item per line" → list. */
export function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
}

export const joinLines = (items: readonly string[] | null | undefined) => (items ?? []).join('\n')

/** Meta description within META_MAX, cut at a word boundary with an ellipsis; '' → null. */
export function clampMeta(value: string | null | undefined): string | null {
  const text = (value ?? '').replace(/\s+/g, ' ').trim()
  if (!text) return null
  if (text.length <= META_MAX) return text
  const cut = text.slice(0, META_MAX - 1)
  const space = cut.lastIndexOf(' ')
  return `${(space > META_MAX * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.–-]+$/, '')}…`
}

export function wordCount(text: string | null | undefined): number {
  return (text ?? '').split(/\s+/).filter(Boolean).length
}

/** Deep equality for the plain JSON values stored in content fields. */
export function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if ((a === null || a === undefined) && (b === null || b === undefined)) return true
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => sameValue(v, b[i]))
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a as object)
    const kb = Object.keys(b as object)
    return (
      ka.length === kb.length && ka.every((k) => sameValue((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
    )
  }
  return false
}

/** The fields of `next` whose value differs from `prev` (only keys present in next). */
export function changedFields<T extends Record<string, unknown>>(prev: Record<string, unknown>, next: T): (keyof T)[] {
  return (Object.keys(next) as (keyof T)[]).filter((k) => !sameValue(prev[k as string], next[k]))
}

export interface ModuleFields {
  reflectionQuestions?: unknown[] | null
  notMeanings?: unknown[] | null
  lifeSituations?: unknown[] | null
  cardCombinations?: unknown[] | null
}

/**
 * v1 "missing SEO modules": any of the four module fields empty. (v1 tested
 * card_combinations only for null; v2 stores arrays, so empty counts as missing.)
 */
export function missingModules(doc: ModuleFields): boolean {
  return (
    !doc.reflectionQuestions?.length || !doc.notMeanings?.length || !doc.lifeSituations?.length || !doc.cardCombinations?.length
  )
}

/** a is a later point in time than b (ISO strings or Dates). */
export function isNewer(a: string | Date | null | undefined, b: string | Date | null | undefined): boolean {
  if (!a || !b) return false
  return new Date(a).getTime() > new Date(b).getTime()
}

export type CardGroup = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles'
export const CARD_GROUPS: CardGroup[] = ['major', 'wands', 'cups', 'swords', 'pentacles']

/** v1 AdminLexikon getCardGroup. */
export function cardGroup(cardId: number): CardGroup {
  if (cardId <= 21) return 'major'
  if (cardId <= 35) return 'wands'
  if (cardId <= 49) return 'cups'
  if (cardId <= 63) return 'swords'
  return 'pentacles'
}
