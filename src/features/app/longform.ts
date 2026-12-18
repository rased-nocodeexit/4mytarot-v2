/**
 * The website's long-form markdown files (content/<kind>/<lang>/<name>.md) for the app
 * builders, without Next's cache (src/server/markdown.ts is server-only): the export scripts
 * read them under plain tsx too. Missing file → null.
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parseFrontMatter } from '@core/utils/frontMatter'

export interface LongformSource {
  meta: Record<string, string>
  markdown: string
}

export async function readLongformSource(kind: 'cards' | 'guides' | 'pages' | 'article-fixes', locale: string, name: string): Promise<LongformSource | null> {
  if (!/^[a-z0-9-]+$/.test(name) || !/^[a-z]{2}$/.test(locale)) return null
  try {
    const source = await readFile(join(process.cwd(), 'content', kind, locale, `${name}.md`), 'utf8')
    const { meta, body } = parseFrontMatter(source)
    return { meta, markdown: body }
  } catch {
    return null
  }
}
