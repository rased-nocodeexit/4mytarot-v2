/**
 * Contextual in-text links for card articles: the first mention of another card in the
 * article body becomes a link to that card's article in the same life area (or to its
 * lexicon entry). Google weighs links inside the text, with the card name as anchor, far
 * more than a related-links block, and they connect the 1,872 articles with each other.
 *
 * Works on the stored markdown, before rendering. Shared by scripts/prerender-db-pages.ts
 * and src/pages/CardMeaningArticle.tsx so the snapshot and the page carry the same links.
 *
 * Pure module.
 */

export interface LinkifyOptions {
  /** The article's own card. */
  cardId: number
  /** Where a mention of the article's own card links (its lexicon entry); omitted = no link. */
  selfPath?: string | null
  /** Card names in the article's language, indexed by card id (0–77). */
  cardNames: readonly string[]
  /** Path for a card mentioned in the text, or null when there is no page to link. */
  pathFor: (cardId: number) => string | null
  /** At most this many links per article. */
  max?: number
}

const MAJOR_ARCANA_LAST_ID = 21
const QUOTES_OPEN = '„“”"«»‚‘’\''
const QUOTES_CLOSE = '“”"«»‘’\''

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Suit names have common alternatives the generated texts use ("As de Varas" for the
 * table's "As de Bastos", "Huit de Pentacles" for "Huit de Deniers"). Spanish and French
 * texts are normalised to Bastos/Deniers when read (suitNames.ts); the pairs stay for raw text.
 */
const SUIT_SYNONYMS: string[][] = [
  ['Varas', 'Bastos'],
  ['Oros', 'Pentáculos'],
  ['Copas', 'Vasos'],
  ['Denari', 'Pentacoli'],
  ['Pentacles', 'Deniers'],
  ['Münzen', 'Pentakel'],
  ['Tılsımların', 'Pentakılların'],
  // Not a suit, but the same kind of spelling variant: "L'Ermite" / "L'Hermite".
  ['Hermite', 'Ermite'],
]

/**
 * Regex source matching a card name as written in running text: either apostrophe
 * (' or ’ — "Huit d’Épées" vs the table's "Huit d'Épées"), any run of spaces, and the
 * common alternative suit names.
 */
export function cardNameRegExpSource(name: string): string {
  let src = escapeRegExp(name).replace(/['’]/g, "['’]").replace(/ +/g, '\\s+')
  for (const group of SUIT_SYNONYMS)
    for (const word of group)
      if (src.includes(word)) src = src.replace(word, `(?:${group.map(escapeRegExp).join('|')})`)
  return src
}

/**
 * A Major Arcana name is also an everyday phrase ("Die Sonne geht auf", "The Sun",
 * "La Luna"), so it is only linked where the text marks it as the card: in quotes or bold.
 * Minor Arcana names ("Drei der Kelche") are unambiguous and match anywhere.
 */
function namePattern(name: string, major: boolean): RegExp {
  const n = cardNameRegExpSource(name)
  const bounded = `(?<![\\p{L}\\p{N}])${n}(?![\\p{L}\\p{N}])`
  if (!major) return new RegExp(bounded, 'u')
  return new RegExp(
    `(?<=\\*\\*|[${escapeRegExp(QUOTES_OPEN)}])${n}(?=\\*\\*|[${escapeRegExp(QUOTES_CLOSE)}])`,
    'u'
  )
}

/** Split a line into [text, link, text, link, …] so existing links are never touched. */
const LINK = /\[[^\]]*\]\([^)]*\)/g

function linkFirst(line: string, pattern: RegExp, path: string): string | null {
  let last = 0
  for (const m of [...line.matchAll(LINK), null]) {
    const end = m ? m.index! : line.length
    const segment = line.slice(last, end)
    const hit = segment.match(pattern)
    if (hit && hit.index !== undefined) {
      const at = last + hit.index
      return `${line.slice(0, at)}[${hit[0]}](${path})${line.slice(at + hit[0].length)}`
    }
    if (!m) break
    last = end + m[0].length
  }
  return null
}

export function linkifyArticleMarkdown(markdown: string, opts: LinkifyOptions): string {
  const max = opts.max ?? 6
  const candidates = opts.cardNames
    .map((name, id) => ({ id, name: (name || '').trim() }))
    .filter((c) => (c.id !== opts.cardId || !!opts.selfPath) && c.name.length >= 4)
    // Longest first, so "König der Kelche" wins over a shorter name inside it.
    .sort((a, b) => b.name.length - a.name.length)
    // In its own article the card's name means the card, quoted or not.
    .map((c) => ({
      ...c,
      pattern: namePattern(c.name, c.id <= MAJOR_ARCANA_LAST_ID && c.id !== opts.cardId),
    }))

  const lines = markdown.split('\n')
  const linked = new Set<number>()
  for (let i = 0; i < lines.length && linked.size < max; i++) {
    // Never inside headings, tables or code.
    if (/^\s*(#|\||```)/.test(lines[i])) continue
    for (const c of candidates) {
      if (linked.size >= max) break
      if (linked.has(c.id)) continue
      const path = c.id === opts.cardId ? opts.selfPath! : opts.pathFor(c.id)
      if (!path) continue
      const next = linkFirst(lines[i], c.pattern, path)
      if (next) {
        lines[i] = next
        linked.add(c.id)
      }
    }
  }
  return lines.join('\n')
}

/** Number of in-text links linkifyArticleMarkdown would add (for audits). */
export function countMarkdownLinks(markdown: string): number {
  return (markdown.match(LINK) || []).length
}
