import 'server-only'
import { cacheLife } from 'next/cache'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { markdownToHtml } from '@core/utils/markdownHtml'

/**
 * Long-form texts kept in Git (content/<kind>/<lang>/<name>.md), reviewed in pull
 * requests and shipped with the build. Front matter (--- title/metaDescription ---) is
 * returned separately. Missing files → null, so callers fall back to DB text.
 */
export interface Longform {
  meta: Record<string, string>
  markdown: string
  html: string
}

const ROOT = join(process.cwd(), 'content')

export function parseFrontMatter(source: string): { meta: Record<string, string>; body: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) return { meta: {}, body: source }
  const meta: Record<string, string> = {}
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/)
    if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, '')
  }
  return { meta, body: source.slice(match[0].length) }
}

export async function readLongform(kind: 'cards' | 'guides' | 'pages' | 'article-fixes', locale: string, name: string): Promise<Longform | null> {
  'use cache'
  cacheLife('max')
  if (!/^[a-z0-9-]+$/.test(name)) return null
  try {
    const source = await readFile(join(ROOT, kind, locale, `${name}.md`), 'utf8')
    const { meta, body } = parseFrontMatter(source)
    return { meta, markdown: body, html: markdownToHtml(body) }
  } catch {
    return null
  }
}

export const renderMarkdown = (markdown: string) => markdownToHtml(markdown)
