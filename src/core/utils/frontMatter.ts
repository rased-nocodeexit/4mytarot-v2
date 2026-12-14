/**
 * Front matter of the long-form Markdown texts under content/ ("--- key: value ---" lines at
 * the top). Values are single-line strings; surrounding quotes are dropped.
 *
 * Pure module (shared by src/server/markdown.ts and the content tests).
 */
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
