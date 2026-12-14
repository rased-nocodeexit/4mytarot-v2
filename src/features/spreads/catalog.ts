/**
 * Everything the spreads overview lists: the spreads (tool layouts and page spreads) and the
 * single-purpose tarot tools with pages of their own (daily card, yes/no, love tarot,
 * Rauhnächte, birth card, year card), each mapped to one to three categories for the overview's
 * filter. Pure data; covered by catalog.test.ts.
 */
import type { Spread } from '@/routes/calendar'
import { SPREAD_ORDER } from './logic'

export const CATEGORIES = ['love', 'career', 'decision', 'personal', 'spiritual', 'annual'] as const
export type Category = (typeof CATEGORIES)[number]
export const isCategory = (value: unknown): value is Category => typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)

/** Tools with a page of their own (route keys of the registry). Rauhnächte exists in German only. */
export const READING_TOOLS = ['dailyCard', 'yesNo', 'loveTarot', 'rauhnaechte', 'birthCard', 'yearCard'] as const
export type ReadingTool = (typeof READING_TOOLS)[number]

export type CatalogEntry = { kind: 'spread'; id: Spread } | { kind: 'tool'; id: ReadingTool }

export const SPREAD_CATEGORIES: Record<Spread, readonly Category[]> = {
  basic: ['love', 'career', 'decision'],
  loveCross: ['love'],
  celticCross: ['decision', 'personal'],
  celticCross10: ['personal', 'decision', 'career'],
  decisionMirror: ['decision', 'career'],
  newYear: ['annual', 'personal'],
  fourElements: ['personal', 'spiritual'],
  dreamInterpretation: ['spiritual', 'personal'],
  horseshoe: ['decision', 'love', 'career'],
  chakra: ['spiritual', 'personal'],
  shadowWork: ['personal'],
  careerGuidance: ['career', 'decision'],
  treeOfLife: ['spiritual', 'personal'],
  astroHouses: ['annual', 'personal'],
}

export const TOOL_CATEGORIES: Record<ReadingTool, readonly Category[]> = {
  dailyCard: ['personal', 'spiritual'],
  yesNo: ['decision'],
  loveTarot: ['love'],
  rauhnaechte: ['annual', 'spiritual'],
  birthCard: ['personal', 'spiritual'],
  yearCard: ['annual', 'personal'],
}

/** Cards a tool shows (the overview's count column); a range where the visitor chooses. */
export const TOOL_CARDS: Record<ReadingTool, string> = {
  dailyCard: '1',
  yesNo: '1',
  loveTarot: '1–3',
  rauhnaechte: '12',
  birthCard: '2',
  yearCard: '1',
}

export const categoriesOf = (entry: CatalogEntry): readonly Category[] =>
  entry.kind === 'spread' ? SPREAD_CATEGORIES[entry.id] : TOOL_CATEGORIES[entry.id]

/** The overview's order: every spread (tool order, then the New Year spread), then the tools. */
export const CATALOG: readonly CatalogEntry[] = [
  ...SPREAD_ORDER.map((id) => ({ kind: 'spread', id }) as const),
  ...READING_TOOLS.map((id) => ({ kind: 'tool', id }) as const),
]

/** The fragment a filter view uses (`#filter-love`): no new URL, so nothing for search engines to index twice. */
export const filterHash = (category: Category) => `filter-${category}`

export function categoryFromHash(hash: string): Category | null {
  const value = hash.replace(/^#/, '').replace(/^filter-/, '')
  return isCategory(value) ? value : null
}

/**
 * Spreads to suggest next to a tool or a spread: those sharing the most categories with it, the
 * in the overview order on a tie, at most `limit`. The caller
 * drops the ones that are not live in its language.
 */
export function relatedSpreads(entry: CatalogEntry, candidates: readonly Spread[] = SPREAD_ORDER, limit = 4): Spread[] {
  const own = categoriesOf(entry)
  return candidates
    .filter((id) => !(entry.kind === 'spread' && entry.id === id))
    .map((id, i) => ({ id, i, score: SPREAD_CATEGORIES[id].filter((c) => own.includes(c)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.id)
}
