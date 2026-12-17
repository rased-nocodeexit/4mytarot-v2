import { describe, expect, it } from 'vitest'
import { markdownBlocks, plainInline } from './markdownBlocks'
import { markdownToHtml } from './markdownHtml'

describe('markdownBlocks', () => {
  it('turns the long-form subset into plain blocks', () => {
    const md = [
      '# Title',
      '## The Fool in love',
      '',
      'First **bold** line',
      'second line with a [link](/de/lexikon/narr/) and *italics*.',
      '',
      '### Questions',
      '- one',
      '- **two**',
      '1. first',
      '2) second',
      '---',
      'After the rule.',
    ].join('\r\n')
    expect(markdownBlocks(md)).toEqual([
      { type: 'heading', level: 2, text: 'Title' },
      { type: 'heading', level: 2, text: 'The Fool in love' },
      { type: 'paragraph', text: 'First bold line\nsecond line with a link and italics.' },
      { type: 'heading', level: 3, text: 'Questions' },
      { type: 'list', ordered: false, items: ['one', 'two'] },
      { type: 'list', ordered: true, items: ['first', 'second'] },
      { type: 'paragraph', text: 'After the rule.' },
    ])
  })

  it('keeps markup that is no part of the subset as text, never as HTML', () => {
    expect(markdownBlocks('<script>alert(1)</script>')).toEqual([{ type: 'paragraph', text: '<script>alert(1)</script>' }])
    // External links are not links in the subset: the text stays as written.
    expect(plainInline('[x](https://evil.example)')).toBe('[x](https://evil.example)')
  })

  it('has the same block boundaries as the website renderer', () => {
    const md = '## A\ntext\n- a\n- b\nmore\n\n1. x\n- y'
    const html = markdownToHtml(md)
    const tags = [...html.matchAll(/<(h2|h3|p|ul|ol)>/g)].map((m) => m[1])
    const blocks = markdownBlocks(md).map((b) => (b.type === 'heading' ? `h${b.level}` : b.type === 'paragraph' ? 'p' : b.ordered ? 'ol' : 'ul'))
    expect(blocks).toEqual(tags)
  })
})
