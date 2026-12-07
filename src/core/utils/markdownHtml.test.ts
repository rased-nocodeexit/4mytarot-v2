import { describe, expect, it } from 'vitest'
import { markdownToHtml } from './markdownHtml'

describe('markdownToHtml', () => {
  it('renders headings, lists, links and emphasis without classes', () => {
    const html = markdownToHtml(
      '## Was ist Tarot?\n\nDie **78 Karten** im [Lexikon](/de/lexikon/).\n\n- eins\n- zwei\n\n### Detail\n1. a\n2. b'
    )
    expect(html).toBe(
      [
        '<h2>Was ist Tarot?</h2>',
        '<p>Die <strong>78 Karten</strong> im <a href="/de/lexikon/">Lexikon</a>.</p>',
        '<ul><li>eins</li><li>zwei</li></ul>',
        '<h3>Detail</h3>',
        '<ol><li>a</li><li>b</li></ol>',
      ].join('\n')
    )
  })

  it('adds the given classes', () => {
    const html = markdownToHtml('## T\n\nText [x](/en/) **b**', {
      h2: 'h',
      p: 'p',
      a: 'a',
      strong: 's',
    })
    expect(html).toBe('<h2 class="h">T</h2>\n<p class="p">Text <a href="/en/" class="a">x</a> <strong class="s">b</strong></p>')
  })

  it('escapes HTML and ignores external links', () => {
    expect(markdownToHtml('<script>x</script> [e](https://evil.example)')).toBe(
      '<p>&lt;script&gt;x&lt;/script&gt; [e](https://evil.example)</p>'
    )
  })
})
