/**
 * Gives every <h2> of a rendered article an id (when it has none) and returns the list of
 * headings, so the page can link to its own sections (jump chips, table of contents).
 * The headings' text is unchanged; only an `id` attribute is added.
 */
const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' }

function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m)
    .trim()
}

export function withHeadingIds(html: string, prefix = 'section'): { html: string; headings: { id: string; label: string }[] } {
  const headings: { id: string; label: string }[] = []
  let n = 0
  const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (match, attrs: string | undefined, inner: string) => {
    const label = plainText(inner)
    const existing = attrs?.match(/\sid="([^"]+)"/)?.[1]
    if (existing) {
      headings.push({ id: existing, label })
      return match
    }
    n += 1
    const id = `${prefix}-${n}`
    headings.push({ id, label })
    return `<h2 id="${id}"${attrs ?? ''}>${inner}</h2>`
  })
  return { html: out, headings: headings.filter((h) => h.label) }
}

/**
 * Turns every question <h3> (its text ends with "?") and the content up to the next h2/h3 into
 * a native <details> row: the h3 stays an h3 (inside the <summary>), the answer stays in the
 * HTML, only collapsed. Used for the FAQ blocks of long-form articles.
 */
export function faqDetails(html: string): string {
  return html.replace(/<h3(\s[^>]*)?>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h[23][\s>]|$)/g, (match, attrs: string | undefined, inner: string, body: string) => {
    if (!/[?？]$/.test(plainText(inner))) return match
    return `<details class="kd-faq"><summary><h3${attrs ?? ''}>${inner}</h3></summary><div>${body.trim()}</div></details>`
  })
}

/** The same question rows as plain text, for FAQPage data next to the visible questions. */
export function faqItems(html: string): { question: string; answer: string }[] {
  return [...html.matchAll(/<h3(?:\s[^>]*)?>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h[23][\s>]|$)/g)]
    .map((m) => ({ question: plainText(m[1]), answer: plainText(m[2].replace(/<\/(?:p|li)>/g, ' ')).replace(/\s+/g, ' ') }))
    .filter((i) => /[?？]$/.test(i.question) && i.answer)
}
