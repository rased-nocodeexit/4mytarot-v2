import { describe, expect, it } from 'vitest'
import { applyArticleFix, parseArticleFix } from './articleFixes'

const file = [
  '---',
  'title: Der Turm Tarot Liebe: Bedeutung und Gefühle',
  'metaDescription: Was Der Turm in der Liebe bedeutet.',
  'reflectionQuestions: ["Frage eins?", "Frage zwei?"]',
  'notMeanings: ["Kein Ende."]',
  'lifeSituations: kaputt',
  '---',
  'Einleitung.',
  '',
  '## Abschnitt',
  'Text.',
].join('\r\n')

describe('articleFixes', () => {
  it('parses front matter (colons in values, CRLF, JSON lists) and the body', () => {
    const fix = parseArticleFix(file)!
    expect(fix.title).toBe('Der Turm Tarot Liebe: Bedeutung und Gefühle')
    expect(fix.metaDescription).toBe('Was Der Turm in der Liebe bedeutet.')
    expect(fix.reflectionQuestions).toEqual(['Frage eins?', 'Frage zwei?'])
    expect(fix.notMeanings).toEqual(['Kein Ende.'])
    expect(fix.lifeSituations).toBeUndefined()
    expect(fix.content).toBe('Einleitung.\n\n## Abschnitt\nText.')
  })

  it('rejects files without front matter or body', () => {
    expect(parseArticleFix('nur Text')).toBeNull()
    expect(parseArticleFix('---\ntitle: X\n---\n')).toBeNull()
  })

  it('overlays a fix on a database row and keeps the rest', () => {
    const row = { slug: 's', title: 'alt', meta_description: 'alt', content: 'alt', life_situations: ['a'] }
    const out = applyArticleFix(row, parseArticleFix(file))
    expect(out.slug).toBe('s')
    expect(out.title).toBe('Der Turm Tarot Liebe: Bedeutung und Gefühle')
    expect(out.life_situations).toEqual(['a'])
    expect(applyArticleFix(row, null)).toBe(row)
  })
})

describe('combinationCardIds', () => {
  it('reads a stored → correct card id map and drops invalid entries', () => {
    const fix = parseArticleFix('---\ntitle: T\ncombinationCardIds: {"3":38,"10":21,"x":1,"5":99}\n---\nText')
    expect(fix?.combinationCardIds).toEqual({ 3: 38, 10: 21 })
    expect(parseArticleFix('---\ntitle: T\ncombinationCardIds: {"#0":6,"#3":36,"#x":1}\n---\nText')?.combinationCardIds).toEqual({ '#0': 6, '#3': 36 })
    expect(parseArticleFix('---\ntitle: T\ncombinationCardIds: {broken\n---\nText')?.combinationCardIds).toBeUndefined()
  })
})
