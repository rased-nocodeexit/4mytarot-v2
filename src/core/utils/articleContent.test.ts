import { describe, expect, it } from 'vitest'
import { isBrokenArticleContent, normalizeArticle, unpackJsonContent } from './articleContent'

const body = `# Titel\n\n${'Ein ganzer Absatz mit echtem Inhalt über die Karte. '.repeat(40)}`
const json = (content: string) =>
  `{\n  "title": "Echter Titel",\n  "metaDescription": "Echte Beschreibung",\n  "content": ${JSON.stringify(content)},\n  "keywords": ["a", "b"]\n}`
const row = (content: string) => ({ title: 'Karte - Liebe', meta_description: 'Vorlage', content, keywords: null })

describe('articleContent', () => {
  it('leaves normal markdown alone', () => {
    expect(unpackJsonContent(body)).toBeNull()
    expect(normalizeArticle(row(body)).title).toBe('Karte - Liebe')
    expect(isBrokenArticleContent(body)).toBe(false)
  })

  it('unpacks generator JSON, with stray braces and code fences', () => {
    for (const raw of [json(body), `${json(body)}\n\n}\n}`, `\`\`\`json\n${json(body)}\n\`\`\``]) {
      const n = normalizeArticle(row(raw))
      expect(n.content).toBe(body.trimEnd())
      expect(n.title).toBe('Echter Titel')
      expect(n.meta_description).toBe('Echte Beschreibung')
      expect(n.keywords).toEqual(['a', 'b'])
      expect(isBrokenArticleContent(raw)).toBe(false)
    }
  })

  it('reads JSON with raw line breaks and unescaped quotes', () => {
    const raw = `{\n  "title": "T",\n  "content": "Zeile eins\nZeile "zwei", mit Zitat\n${'Text. '.repeat(300)}",\n  "keywords": []\n}`
    const u = unpackJsonContent(raw)!
    expect(u.content).toContain('Zeile "zwei", mit Zitat')
    expect(u.content!.endsWith('Text. ')).toBe(true)
    expect(u.truncated).toBeFalsy()
  })

  it('prefers the complete retry over a cut-off first attempt', () => {
    const cut = `{\n  "title": "Erst",\n  "content": "# Erst\\n\\nAbgebrochen mitten im Sa`
    const n = normalizeArticle(row(cut + json(body)))
    expect(n.content).toBe(body.trimEnd())
    expect(n.title).toBe('Echter Titel')
  })

  it('flags truncated and empty generations as broken', () => {
    expect(isBrokenArticleContent(`{\n  "title": "T",\n  "content": "${'Text '.repeat(400)}`)).toBe(true)
    expect(isBrokenArticleContent('{\n  "title": "T",\n  "metaDescription": "Here is the JSON requested:')).toBe(true)
    expect(isBrokenArticleContent(json('zu kurz'))).toBe(true)
  })

  it('flags an article with a restarted JSON answer in the middle as broken', () => {
    const restart = '{\n"title": "Neun der Schwerter in der Liebe",\n"metaDescription": "Entdecke'
    expect(isBrokenArticleContent(`${body}Sie häng${restart}`)).toBe(true)
    expect(isBrokenArticleContent(json(`${body}Sie häng${restart}`))).toBe(true)
    // Braces and quotes in ordinary prose are not a restart.
    expect(isBrokenArticleContent(`${body} Sie sagte {"leise"} und ging.`)).toBe(false)
  })
})

describe('cleanArticleMarkdown', () => {
  it('turns double-escaped line breaks back into real ones', async () => {
    const { cleanArticleMarkdown } = await import('./articleContent')
    const B = '\\'
    const stored = `# T${B}n${B}nEins${B}n${B}nZwei ${B}"x${B}"`
    expect(cleanArticleMarkdown(stored)).toBe('# T\n\nEins\n\nZwei "x"')
  })

  it('drops a JSON tail pasted after the article', async () => {
    const { cleanArticleMarkdown } = await import('./articleContent')
    expect(cleanArticleMarkdown('Text endet hier.",\n  "keywords": ["a", "b"]\n}')).toBe('Text endet hier.')
    expect(cleanArticleMarkdown('Normaler Text.\n')).toBe('Normaler Text.')
  })
})
