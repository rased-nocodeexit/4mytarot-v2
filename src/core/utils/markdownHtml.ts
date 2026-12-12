/**
 * The small markdown subset the site's long-form texts use, as HTML: #/## → h2 (the page
 * has its own h1), ### → h3, "- " and "1. " lists, paragraphs, internal links, bold and
 * italics. Text is escaped first, so the output is safe to inject.
 *
 * Shared by scripts/prerender-db-pages.ts (snapshots without classes) and
 * src/components/content/LongformContent.tsx (the site's existing typography classes).
 *
 * Pure module.
 */

export interface MarkdownClasses {
  h2?: string
  h3?: string
  p?: string
  ul?: string
  ol?: string
  li?: string
  a?: string
  strong?: string
}

export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const attr = (cls?: string) => (cls ? ` class="${cls}"` : '')

/** Escaped text with internal links, bold and italics. */
export function inlineMarkdown(text: string, cls: MarkdownClasses = {}): string {
  return escapeHtml(text)
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, `<a href="$2"${attr(cls.a)}>$1</a>`)
    .replace(/\*\*(.+?)\*\*/g, `<strong${attr(cls.strong)}>$1</strong>`)
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>')
}

const THEMATIC_BREAK = /^([-*_])(?:\s*\1){2,}$/

/**
 * Markdown without a leading top-level "# " heading: card articles from the generator open with
 * their own title, which repeated the page's h1 as the first h2 and contents entry.
 */
export function withoutLeadingTitle(markdown: string): string {
  return (markdown || '').replace(/^\s*#[ \t]+[^\n]*(?:\n|$)/, '')
}

export function markdownToHtml(markdown: string, cls: MarkdownClasses = {}): string {
  const out: string[] = []
  let list: { tag: 'ul' | 'ol'; items: string[] } | null = null
  let para: string[] = []
  const flushPara = () => {
    if (para.length) out.push(`<p${attr(cls.p)}>${para.map((l) => inlineMarkdown(l, cls)).join('<br />')}</p>`)
    para = []
  }
  const flushList = () => {
    if (list)
      out.push(
        `<${list.tag}${attr(cls[list.tag])}>${list.items
          .map((i) => `<li${attr(cls.li)}>${inlineMarkdown(i, cls)}</li>`)
          .join('')}</${list.tag}>`
      )
    list = null
  }
  for (const raw of (markdown || '').split('\n')) {
    const line = raw.trim()
    const heading = line.match(/^(#{1,6})\s+(.+)$/)
    const item = line.match(/^(?:([-*+])|\d+[.)])\s+(.+)$/)
    if (!line || THEMATIC_BREAK.test(line)) {
      // A horizontal rule ("---") is no part of the subset: it only separates, like a blank line.
      flushPara()
      flushList()
    } else if (heading) {
      flushPara()
      flushList()
      const tag = heading[1].length >= 3 ? 'h3' : 'h2'
      out.push(`<${tag}${attr(cls[tag])}>${inlineMarkdown(heading[2].replace(/\*\*/g, ''), cls)}</${tag}>`)
    } else if (item) {
      flushPara()
      const tag = item[1] ? 'ul' : 'ol'
      if (list && list.tag !== tag) flushList()
      list ||= { tag, items: [] }
      list.items.push(item[2])
    } else {
      flushList()
      para.push(line)
    }
  }
  flushPara()
  flushList()
  return out.join('\n')
}
