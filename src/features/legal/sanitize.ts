/**
 * Server-side sanitiser for CMS rich text (pageContents, contentType "richtext").
 * v1 ran DOMPurify in the browser; that needs a DOM, so v2 does an allowlist pass on
 * the server instead: unknown tags are dropped (their text kept), dangerous elements
 * are removed with their content, attributes are rebuilt from an allowlist, URLs are
 * restricted to http(s)/mailto/tel/relative, text outside tags is entity-escaped.
 * `<h1>` becomes `<h2>` because the page already has its one h1.
 */

const ALLOWED_TAGS = new Set([
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'span',
  'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'a', 'div', 'blockquote', 'pre', 'code',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr', 'img', 'figure', 'figcaption',
])
const VOID_TAGS = new Set(['br', 'hr', 'img'])
const DROP_WITH_CONTENT = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'noscript', 'template', 'svg', 'math', 'textarea', 'select', 'button', 'title', 'head']

const ATTRS: Record<string, string[]> = {
  a: ['href', 'target', 'rel', 'title'],
  img: ['src', 'alt', 'width', 'height', 'loading'],
  td: ['colspan', 'rowspan'],
  th: ['colspan', 'rowspan', 'scope'],
}

const SAFE_URL = /^(https?:|mailto:|tel:|\/|#|\.{0,2}\/)/i

function escapeText(text: string): string {
  return text.replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function escapeAttr(value: string): string {
  return value.replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, h: string) => String.fromCodePoint(Number.parseInt(h, 16)))
    .replace(/&#(\d+);?/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&colon;/gi, ':')
    .replace(/&tab;|&newline;/gi, '')
}

function rebuildAttrs(tag: string, raw: string): string {
  const allowed = ATTRS[tag]
  if (!allowed) return ''
  const out: string[] = []
  let target: string | null = null
  for (const m of raw.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g)) {
    const name = m[1].toLowerCase()
    if (!allowed.includes(name) || name === 'rel') continue
    let value = (m[2] ?? '').replace(/^["']|["']$/g, '')
    if (name === 'href' || name === 'src') {
      const probe = decodeEntities(value).replace(/[\u0000- ]/g, '')
      if (!SAFE_URL.test(probe)) continue
      value = probe
    }
    if (name === 'target') {
      if (value !== '_blank') continue
      target = value
    }
    out.push(`${name}="${escapeAttr(value)}"`)
  }
  if (tag === 'a' && target) out.push('rel="noopener noreferrer"')
  return out.length ? ` ${out.join(' ')}` : ''
}

export function sanitizeCmsHtml(input: string): string {
  let html = input.replace(/<!--[\s\S]*?(-->|$)/g, '')
  // Remove dangerous elements with their content until nothing changes (nested tricks).
  for (let previous = ''; previous !== html; ) {
    previous = html
    for (const tag of DROP_WITH_CONTENT) {
      html = html.replace(new RegExp(`<${tag}\\b[\\s\\S]*?(<\\/${tag}\\s*>|$)`, 'gi'), '')
    }
  }

  const out: string[] = []
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g
  let last = 0
  for (const m of html.matchAll(tagRe)) {
    out.push(escapeText(html.slice(last, m.index)))
    last = m.index + m[0].length
    const closing = m[1] === '/'
    let tag = m[2].toLowerCase()
    if (tag === 'h1') tag = 'h2'
    if (!ALLOWED_TAGS.has(tag)) continue
    if (closing) {
      if (!VOID_TAGS.has(tag)) out.push(`</${tag}>`)
    } else {
      out.push(`<${tag}${rebuildAttrs(tag, m[3])}>`)
    }
  }
  out.push(escapeText(html.slice(last)))
  return out.join('').trim()
}
