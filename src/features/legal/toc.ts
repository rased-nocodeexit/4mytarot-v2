/**
 * Table of contents for long reading pages (legal texts, the about explainer). Works on
 * already sanitised CMS / markdown HTML: gives the section headings an `id` (the only
 * change to the HTML) and returns their texts for a sticky "on this page" list.
 */

export interface TocItem {
  id: string
  title: string
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' }

/** Plain text of an HTML fragment (tags dropped, the common entities decoded). */
export function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
      if (e.startsWith('#x')) return String.fromCodePoint(Number.parseInt(e.slice(2), 16))
      if (e.startsWith('#')) return String.fromCodePoint(Number(e.slice(1)))
      return ENTITIES[e.toLowerCase()] ?? m
    })
    .replace(/\s+/g, ' ')
    .trim()
}

/** URL-safe slug for a heading id ("4. Preise und Zahlung" → "preise-und-zahlung"). */
export function slugify(text: string): string {
  return (
    text
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/ß/g, 'ss')
      .replace(/^[\d.\s§]+/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'section'
  )
}

/**
 * Picks the section level of the text (the first of h2 / h3 that occurs at least
 * `min` times), adds an id to each of those headings and lists them. Fewer than `min`
 * sections: the HTML is returned unchanged with an empty list.
 */
export function withToc(html: string, { min = 3, prefix = '' }: { min?: number; prefix?: string } = {}): { html: string; toc: TocItem[] } {
  const level = (['h2', 'h3'] as const).find((tag) => (html.match(new RegExp(`<${tag}[\\s>]`, 'gi')) ?? []).length >= min)
  if (!level) return { html, toc: [] }
  const toc: TocItem[] = []
  const used = new Set<string>()
  const out = html.replace(new RegExp(`<${level}(\\s[^>]*)?>([\\s\\S]*?)</${level}>`, 'gi'), (whole, attrs: string | undefined, inner: string) => {
    const title = plainText(inner)
    if (!title) return whole
    const existing = attrs?.match(/\sid="([^"]+)"/)?.[1]
    let id = existing ?? `${prefix}${slugify(title)}`
    for (let n = 2; !existing && used.has(id); n++) id = `${prefix}${slugify(title)}-${n}`
    used.add(id)
    toc.push({ id, title })
    return existing ? whole : `<${level}${attrs ?? ''} id="${id}">${inner}</${level}>`
  })
  return { html: out, toc }
}

/** The "Stand: …" line of a legal text (its last paragraph starting with the locale's label). */
export function asOfLine(html: string, label: string): string | null {
  const paragraphs = [...html.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)].map((m) => plainText(m[1]))
  const line = paragraphs.reverse().find((p) => p.toLowerCase().startsWith(label.toLowerCase()) && p.length < 80)
  return line ?? null
}

/** "Stand: Dezember 2026": the as-of line of the legal texts in the code (revised on LEGAL_TEXTS_MODIFIED, 2026-12-13). */
export function codeTextsAsOf(locale: string, label: string): string {
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date('2026-12-13T12:00:00Z'))
  return `${label} ${month}`
}
