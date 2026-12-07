import { describe, expect, it } from 'vitest'
import { sanitizeCmsHtml } from './sanitize'

describe('sanitizeCmsHtml', () => {
  it('keeps the CMS formatting used by the legal pages', () => {
    const html = '<h2>Kontakt</h2>\n<p><strong>4mytarot.com</strong><br>\nSägeweg 9</p><p>E-Mail: <a href="mailto:kontakt@4mytarot.com">kontakt@4mytarot.com</a></p><ul><li>A</li></ul>'
    expect(sanitizeCmsHtml(html)).toBe(html)
  })

  it('removes scripts, event handlers and javascript: URLs', () => {
    const out = sanitizeCmsHtml('<p onclick="x()">Hi<script>alert(1)</script></p><a href="javascript:alert(1)">x</a><a href=" jav&#x61;script:alert(1)">y</a><img src=x onerror=alert(1)>')
    expect(out).not.toMatch(/script|onclick|onerror|alert/i)
    expect(out).toContain('<p>Hi</p>')
    expect(out).toContain('<a>x</a>')
  })

  it('drops unknown tags but keeps their text, escapes stray brackets', () => {
    expect(sanitizeCmsHtml('<section><p>Text</p></section> 1 < 2')).toBe('<p>Text</p> 1 &lt; 2')
    expect(sanitizeCmsHtml('<scr<script>ipt>alert(1)</script>')).not.toContain('<script')
  })

  it('demotes h1 and hardens target=_blank links', () => {
    expect(sanitizeCmsHtml('<h1 class="x">T</h1>')).toBe('<h2>T</h2>')
    expect(sanitizeCmsHtml('<a href="https://x.ch" target="_blank" rel="opener">x</a>')).toBe(
      '<a href="https://x.ch" target="_blank" rel="noopener noreferrer">x</a>',
    )
  })

  it('strips style and class attributes', () => {
    expect(sanitizeCmsHtml('<p style="color:red" class="a">x</p>')).toBe('<p>x</p>')
  })
})
