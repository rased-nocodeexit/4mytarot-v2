import { describe, expect, it } from 'vitest'
import { faqDetails, faqItems, withHeadingIds } from './headings'

describe('withHeadingIds', () => {
  it('adds ids to h2s without changing their text and lists them', () => {
    const { html, headings } = withHeadingIds('<p>x</p><h2 class="a">Liebe &amp; <em>Nähe</em></h2><h3>y</h3><h2>Fazit</h2>', 's')
    expect(html).toBe('<p>x</p><h2 id="s-1" class="a">Liebe &amp; <em>Nähe</em></h2><h3>y</h3><h2 id="s-2">Fazit</h2>')
    expect(headings).toEqual([
      { id: 's-1', label: 'Liebe & Nähe' },
      { id: 's-2', label: 'Fazit' },
    ])
  })

  it('keeps an existing id', () => {
    const { html, headings } = withHeadingIds('<h2 id="faq">FAQ</h2>')
    expect(html).toBe('<h2 id="faq">FAQ</h2>')
    expect(headings).toEqual([{ id: 'faq', label: 'FAQ' }])
  })
})

describe('faqDetails', () => {
  it('wraps question h3s and their answers in <details>, leaves other h3s alone', () => {
    const html = '<h2>FAQ</h2><h3>Ist das so?</h3><p>Ja.</p><p>Mehr.</p><h3 id="b">Und <em>das</em>?</h3><p>Nein.</p><h3>Fazit</h3><p>z</p><h2>Ende</h2>'
    expect(faqDetails(html)).toBe(
      '<h2>FAQ</h2><details class="kd-faq"><summary><h3>Ist das so?</h3></summary><div><p>Ja.</p><p>Mehr.</p></div></details>' +
        '<details class="kd-faq"><summary><h3 id="b">Und <em>das</em>?</h3></summary><div><p>Nein.</p></div></details><h3>Fazit</h3><p>z</p><h2>Ende</h2>',
    )
  })

  it('handles a question at the very end', () => {
    expect(faqDetails('<h3>¿Qué?</h3>\n<p>Sí.</p>\n')).toBe('<details class="kd-faq"><summary><h3>¿Qué?</h3></summary><div><p>Sí.</p></div></details>')
  })
})

describe('faqItems', () => {
  it('returns the question rows of a long-form text as plain text, other h3 headings left out', () => {
    const html = '<h2>FAQ</h2>\n<h3>Is it a &quot;no&quot;?</h3>\n<p>Often. See <a href="/en/x/">this</a>.</p>\n<p>Not always.</p>\n<h3>A note</h3>\n<p>Text.</p>\n<h3>And reversed?</h3>\n<p>Yes.</p>'
    expect(faqItems(html)).toEqual([
      { question: 'Is it a "no"?', answer: 'Often. See this. Not always.' },
      { question: 'And reversed?', answer: 'Yes.' },
    ])
    expect(faqItems('<p>No questions.</p>')).toEqual([])
  })
})
