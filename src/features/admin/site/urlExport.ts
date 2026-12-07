/** Pure formatting of the URL export (v1 format: "<url> <YYYY-MM-DD>" under # headers). */
export interface ExportLine {
  url: string
  lastmod: string | null
  noindex?: boolean
}

/** First path segment = locale ("https://4mytarot.com/de/…"). */
export function localeOfUrl(url: string): string | null {
  try {
    return new URL(url).pathname.split('/')[1] || null
  } catch {
    return null
  }
}

const day = (value: string | null, today: string) => (value ? value.slice(0, 10) : today)

export function buildUrlExport(
  groups: { main: ExportLine[]; lexicon: ExportLine[]; articles: ExportLine[] },
  lang: string,
  now: Date,
): { text: string; count: number } {
  const today = now.toISOString().slice(0, 10)
  const pick = (lines: ExportLine[]) =>
    lines
      .filter((l) => lang === 'all' || localeOfUrl(l.url) === lang)
      .map((l) => `${l.url} ${day(l.lastmod, today)}${l.noindex ? ' # noindex' : ''}`)
  const main = pick(groups.main)
  const lexicon = pick(groups.lexicon)
  const articles = pick(groups.articles)
  const text = ['# MAIN', ...main, '', '# LEXIKON', ...lexicon, '', '# SEO-ARTICLES', ...articles].join('\n')
  return { text, count: main.length + lexicon.length + articles.length }
}
