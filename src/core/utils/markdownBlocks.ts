/**
 * The site's long-form markdown subset (see ./markdownHtml.ts: # / ## → h2, ### → h3, "- " and
 * "1. " lists, paragraphs, internal links, bold and italics) as plain structured blocks for the
 * apps: no HTML at all, so nothing can be injected into a native view. Links keep their label
 * (the target is a website path), bold and italic markers are dropped, line breaks inside a
 * paragraph stay as "\n". Same block boundaries as markdownToHtml.
 *
 * Pure module.
 */

export type MarkdownBlock =
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }

const THEMATIC_BREAK = /^([-*_])(?:\s*\1){2,}$/

/** Inline markdown → plain text: "[label](/path)" → "label", "**b**" → "b", "*i*" → "i". */
export function plainInline(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1$2')
    .trim()
}

export function markdownBlocks(markdown: string): MarkdownBlock[] {
  const out: MarkdownBlock[] = []
  let list: { ordered: boolean; items: string[] } | null = null
  let para: string[] = []
  const flushPara = () => {
    if (para.length) out.push({ type: 'paragraph', text: para.map(plainInline).join('\n') })
    para = []
  }
  const flushList = () => {
    if (list) out.push({ type: 'list', ordered: list.ordered, items: list.items.map(plainInline) })
    list = null
  }
  for (const raw of (markdown || '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim()
    const heading = line.match(/^(#{1,6})\s+(.+)$/)
    const item = line.match(/^(?:([-*+])|\d+[.)])\s+(.+)$/)
    if (!line || THEMATIC_BREAK.test(line)) {
      flushPara()
      flushList()
    } else if (heading) {
      flushPara()
      flushList()
      out.push({ type: 'heading', level: heading[1].length >= 3 ? 3 : 2, text: plainInline(heading[2].replace(/\*\*/g, '')) })
    } else if (item) {
      flushPara()
      const ordered = !item[1]
      if (list && list.ordered !== ordered) flushList()
      list ||= { ordered, items: [] }
      list.items.push(item[2])
    } else {
      flushList()
      para.push(line)
    }
  }
  flushPara()
  flushList()
  return out
}
