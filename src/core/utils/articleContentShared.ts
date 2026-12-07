/**
 * Some card_seo_articles rows (80 of 1,872 in Oct 2026) store the generator's raw JSON
 * response in `content` instead of the article — `{ "title": …, "metaDescription": …,
 * "content": "# …", "keywords": […] }`, sometimes with stray closing braces after it, raw
 * line breaks or unescaped quotes inside strings, or cut off mid-sentence where the
 * generator ran out of tokens. The page showed that JSON to readers and to Google, under a
 * placeholder title ("Ass der Stäbe - Entscheidung") and a German template description in
 * every language.
 *
 * normalizeArticle() unpacks such a row into the fields it was meant to fill. Shared by
 * src/hooks/useCardSeoArticle.ts and scripts/prerender-db-pages.ts (via
 * src/utils/articleContent.ts) and by the sitemap function; rows it cannot repair
 * (isBrokenArticleContent) are noindexed, left out of the sitemap and picked up by
 * scripts/regenerate-content.ts.
 *
 * Pure module, no imports (Deno and Vite both load it).
 */

export interface ArticleFields {
  title: string
  meta_description: string | null
  content: string
  keywords?: string[] | null
}

interface Unpacked {
  title?: string
  metaDescription?: string
  content?: string
  keywords?: string[]
  /** The content string was never closed: the generator stopped mid-article. */
  truncated?: boolean
}

const BACKSLASH = '\\'
const FENCE = '`'.repeat(3)

/** Raw line breaks and tabs inside JSON strings are invalid JSON; the generator emitted some. */
const escapeControls = (s: string) =>
  s.replace(/\n/g, `${BACKSLASH}n`).replace(/\r/g, `${BACKSLASH}r`).replace(/\t/g, `${BACKSLASH}t`)

/** The first complete JSON object in `text` (string-aware brace matching), or null. */
function firstJsonObject(text: string): string | null {
  const start = text.indexOf('{')
  if (start < 0) return null
  let depth = 0
  let inString = false
  for (let i = start; i < text.length; i++) {
    const ch = text[i]
    if (inString) {
      if (ch === BACKSLASH) i++
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') inString = true
    else if (ch === '{') depth++
    else if (ch === '}' && --depth === 0) return text.slice(start, i + 1)
  }
  return null
}

/** After a closing quote the JSON goes on with `, "nextKey":`, or closes the object. */
const endsValue = (rest: string) =>
  /^\s*,\s*"[A-Za-z_]+"\s*:/.test(rest) || /^\s*}[\s}]*$/.test(rest) || !rest.trim()

/**
 * A top-level string field read straight from the text, for JSON that does not parse.
 * Returns the decoded value and whether the string was closed.
 */
function stringField(text: string, key: string): { value: string; closed: boolean } | undefined {
  const at = text.search(new RegExp(`"${key}"\\s*:\\s*"`))
  if (at < 0) return undefined
  let i = text.indexOf('"', text.indexOf(':', at)) + 1
  let body = ''
  let closed = false
  for (; i < text.length; i++) {
    const ch = text[i]
    if (ch === BACKSLASH) {
      if (i + 1 >= text.length) break // half an escape sequence at the cut
      body += ch + text[++i]
      continue
    }
    if (ch === '"') {
      // The generator sometimes left quotes inside the text unescaped; a quote only ends
      // the value when the JSON continues after it.
      if (endsValue(text.slice(i + 1))) {
        closed = true
        break
      }
      body += BACKSLASH + ch
      continue
    }
    body += ch
  }
  try {
    return { value: JSON.parse(`"${escapeControls(body)}"`) as string, closed }
  } catch {
    return undefined
  }
}

export function unpackJsonContent(raw: string | null | undefined): Unpacked | null {
  let text = (raw || '').trim()
  if (text.startsWith(FENCE)) text = text.replace(/^`{3}(?:json)?\s*/i, '').replace(/`{3}\s*$/, '')
  if (!text.startsWith('{') || !/"content"\s*:/.test(text)) return null

  // A row can hold several responses back to back (a cut-off first attempt, then a full
  // retry), so every object start is a candidate and the longest article wins.
  const starts = [0, ...[...text.matchAll(/\{\s*"(?:title|content)"\s*:/g)].map((m) => m.index!)]
  let best: Unpacked | null = null
  const consider = (u: Unpacked | null | undefined) => {
    if (!u?.content?.trim()) return
    const better =
      !best ||
      (best.truncated && !u.truncated && u.content.length > 0.5 * best.content!.length) ||
      (!!best.truncated === !!u.truncated && u.content.length > best.content!.length)
    if (better) best = u
  }
  for (const start of [...new Set(starts)]) {
    const part = text.slice(start)
    const json = firstJsonObject(part)
    let parsed: Unpacked | null = null
    if (json) {
      for (const candidate of [json, escapeControls(json)]) {
        try {
          const p = JSON.parse(candidate) as Unpacked
          if (typeof p.content === 'string') {
            parsed = p
            break
          }
        } catch {
          // try the next form, then field-by-field extraction
        }
      }
    }
    if (!parsed) {
      const content = stringField(part, 'content')
      if (content)
        parsed = {
          content: content.value,
          truncated: !content.closed,
          title: stringField(part, 'title')?.value,
          metaDescription: stringField(part, 'metaDescription')?.value,
        }
    }
    consider(parsed)
  }
  return best
}

/**
 * Leftovers of the JSON envelope in otherwise plain markdown: line breaks stored as the two
 * characters "\n" (double-escaped), and the response's tail (`", "keywords": [ … ] }`)
 * pasted after the article.
 */
export function cleanArticleMarkdown(content: string): string {
  let text = content
  const escaped = (text.match(/\\n/g) ?? []).length
  if (escaped > 2 && escaped > (text.match(/\n/g) ?? []).length)
    text = text.replace(/(?:\\r)?\\n/g, '\n').replace(/\\"/g, '"').replace(/\\t/g, ' ')
  return text.replace(/"?\s*,?\s*"(?:keywords|reflectionQuestions|notMeanings|lifeSituations|cardCombinations)"\s*:\s*[\s\S]*$/, '').trimEnd()
}

export function normalizeArticle<T extends ArticleFields>(row: T): T {
  const unpacked = unpackJsonContent(row.content)
  if (!unpacked) {
    const cleaned = cleanArticleMarkdown(row.content || '')
    return cleaned === row.content ? row : { ...row, content: cleaned }
  }
  return {
    ...row,
    content: cleanArticleMarkdown(unpacked.content!),
    title: unpacked.title?.trim() || row.title,
    meta_description: unpacked.metaDescription?.trim() || row.meta_description,
    keywords: Array.isArray(unpacked.keywords) ? unpacked.keywords : row.keywords,
  }
}

/** Shortest article worth showing; anything shorter is a failed generation. */
const MIN_ARTICLE_CHARS = 1500

/**
 * The generator restarting its JSON answer inside the article, e.g. "…nine heavy swords
 * hangHer{\n"title": "Nine of Swords in Love…", "metaDescription": …". The text before it
 * stops mid-sentence, so the article cannot be repaired by cutting the JSON off.
 */
const JSON_RESTART = /\{\s*"(?:title|metaDescription|content)"\s*:\s*"/

/**
 * Stored content that cannot be shown as an article: generator JSON that does not unpack,
 * was cut off, holds next to nothing, or has a restarted JSON answer in the middle.
 */
export function isBrokenArticleContent(raw: string | null | undefined): boolean {
  const text = (raw || '').trim()
  if (!text.startsWith('{') && !text.startsWith(FENCE)) return JSON_RESTART.test(text)
  const unpacked = unpackJsonContent(text)
  if (!unpacked || unpacked.truncated) return true
  const content = unpacked.content || ''
  return content.length < MIN_ARTICLE_CHARS || JSON_RESTART.test(content)
}
