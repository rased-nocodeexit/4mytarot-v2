import { describe, expect, it } from 'vitest'
import { asOfLine, plainText, slugify, withToc } from './toc'

describe('withToc', () => {
  it('ids the section headings of the most frequent level and lists them', () => {
    const html = '<h2>AGB</h2><h3>1. Geltungsbereich</h3><p>a</p><h3>2. Anbieter</h3><h4>2.1 x</h4><h3>3. Preise &amp; Zahlung</h3>'
    const { html: out, toc } = withToc(html)
    expect(toc).toEqual([
      { id: 'geltungsbereich', title: '1. Geltungsbereich' },
      { id: 'anbieter', title: '2. Anbieter' },
      { id: 'preise-zahlung', title: '3. Preise & Zahlung' },
    ])
    expect(out).toContain('<h3 id="anbieter">2. Anbieter</h3>')
    expect(out).toContain('<h2>AGB</h2>')
  })

  it('leaves short texts unchanged', () => {
    const html = '<h2>Kontakt</h2><p>x</p><h3>A</h3>'
    expect(withToc(html)).toEqual({ html, toc: [] })
  })

  it('keeps ids unique', () => {
    const { toc } = withToc('<h2>Kontakt</h2><h2>Kontakt</h2><h2>Kontakt</h2>')
    expect(toc.map((i) => i.id)).toEqual(['kontakt', 'kontakt-2', 'kontakt-3'])
  })
})

describe('helpers', () => {
  it('slugify and plainText', () => {
    expect(slugify('10. Änderungen der AGB')).toBe('anderungen-der-agb')
    expect(slugify('Gerichtsstand – Schweiz')).toBe('gerichtsstand-schweiz')
    expect(plainText('<strong>A</strong> &amp; B')).toBe('A & B')
  })

  it('finds the "Stand" line', () => {
    expect(asOfLine('<p>Text</p><p>Stand: Januar 2025</p>', 'Stand:')).toBe('Stand: Januar 2025')
    expect(asOfLine('<p>Text</p>', 'Stand:')).toBeNull()
  })
})
