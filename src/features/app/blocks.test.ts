import { describe, expect, it } from 'vitest'
import { markdownBlocks } from '@core/utils/markdownBlocks'
import { appLink, htmlAppBlocks, markdownAppBlocks } from './blocks'

describe('app blocks', () => {
  it('keeps markdownBlocks texts and adds the links', () => {
    const md = '## Titel\n\nDer [Narr](/de/lexikon/der-narr/) und das [Keltische Kreuz](/de/legesysteme/keltisches-kreuz/).\nZweite Zeile.\n\n- eins [Ja-Nein](/de/ja-nein-tarot/)\n- **zwei**\n\n![Bild](/og/x.jpg)\n\n> Zitat'
    const blocks = markdownAppBlocks(md, { lexiconCardId: (slug) => (slug === 'der-narr' ? 0 : undefined) })
    const plain = markdownBlocks(md.replace(/!\[[^\]]*\]\([^)]*\)/, '').replace('> Zitat', ''))
    expect(blocks[0]).toEqual(plain[0])
    expect(blocks[1]).toMatchObject({ type: 'paragraph', text: (plain[1] as { text: string }).text })
    expect(blocks[1]).toMatchObject({
      links: [
        { text: 'Narr', url: 'https://4mytarot.com/de/lexikon/der-narr/', app: { screen: 'lexicon', cardId: 0 } },
        { text: 'Keltische Kreuz', app: { screen: 'spread', id: 'celticCross' } },
      ],
    })
    expect(blocks[2]).toMatchObject({ type: 'list', items: ['eins Ja-Nein', 'zwei'], links: [{ app: { screen: 'yesNo' } }] })
    expect(blocks[3]).toEqual({ type: 'image', url: 'https://4mytarot.com/og/x.jpg', alt: 'Bild' })
    expect(blocks[4]).toEqual({ type: 'quote', text: 'Zitat' })
  })

  it('maps internal links to app targets and leaves others to the browser', () => {
    expect(appLink('x', '/en/guide/was-ist-tarot/').app).toEqual({ screen: 'article', kind: 'guide', slug: 'was-ist-tarot' })
    expect(appLink('x', 'https://4mytarot.com/de/impressum/').app).toEqual({ screen: 'legal', page: 'imprint' })
    expect(appLink('x', '/de/horoskope/heute/widder/').app).toEqual({ screen: 'horoscope', sign: 'aries', period: 'day' })
    expect(appLink('x', '/de/horoskope/liebe/widder/').app).toEqual({ screen: 'horoscope', sign: 'aries', period: 'day', area: 'love' })
    expect(appLink('x', 'https://4mytarot.com/tr/burclar/saglik/aslan/').app).toEqual({ screen: 'horoscope', sign: 'leo', period: 'day', area: 'health' })
    expect(appLink('x', 'https://example.com/a')).toEqual({ text: 'x', url: 'https://example.com/a', app: null })
    expect(appLink('x', '/de/gibt-es-nicht/').app).toBeNull()
    // Shared analyses below the astro profile and the compatibility folders.
    expect(appLink('x', '/de/astro-profil/0123456789abcdef01234567/').app).toEqual({ screen: 'sharedAstro', shareId: '0123456789abcdef01234567' })
    expect(appLink('x', '/fr/analyse-compatibilite/0123456789abcdef01234567/').app).toEqual({ screen: 'sharedCompatibility', shareId: '0123456789abcdef01234567' })
    expect(appLink('x', '/de/astro-profil/not-a-share-id/').app).toBeNull()
  })

  it('turns CMS HTML into blocks without markup', () => {
    const html =
      '<h1>Haupt</h1><p>Ein <strong>fetter</strong> Text mit <a href="/de/lexikon/">Lexikon</a> &amp; mehr<br>neue Zeile</p><ul><li><p>A</p></li><li>B <em>c</em></li></ul><blockquote><p>Zitat</p></blockquote><img src="/x.jpg" alt="Alt"><script>alert(1)</script><h3>Klein</h3>'
    expect(htmlAppBlocks(html)).toEqual([
      { type: 'heading', level: 2, text: 'Haupt' },
      { type: 'paragraph', text: 'Ein fetter Text mit Lexikon & mehr\nneue Zeile', links: [{ text: 'Lexikon', url: 'https://4mytarot.com/de/lexikon/', app: { screen: 'lexicon' } }] },
      { type: 'list', ordered: false, items: ['A', 'B c'] },
      { type: 'quote', text: 'Zitat' },
      { type: 'image', url: 'https://4mytarot.com/x.jpg', alt: 'Alt' },
      { type: 'heading', level: 3, text: 'Klein' },
    ])
  })
})
