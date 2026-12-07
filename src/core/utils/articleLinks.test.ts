import { describe, expect, it } from 'vitest'
import { countMarkdownLinks, linkifyArticleMarkdown } from './articleLinks'

const names = Array.from({ length: 78 }, (_, id) => `Karte ${id}`)
names[13] = 'Der Tod'
names[19] = 'Die Sonne'
names[24] = 'Drei der Stäbe'
names[25] = 'Vier der Stäbe'
names[36] = 'Ass der Kelche'
const opts = { cardId: 25, cardNames: names, pathFor: (id: number) => `/de/x/${id}/` }

describe('linkifyArticleMarkdown', () => {
  it('links minor arcana names anywhere, once each', () => {
    const md = 'Nach der Drei der Stäbe kommt Ruhe. Die Drei der Stäbe zeigt Weitblick.'
    const out = linkifyArticleMarkdown(md, opts)
    expect(out).toBe('Nach der [Drei der Stäbe](/de/x/24/) kommt Ruhe. Die Drei der Stäbe zeigt Weitblick.')
  })

  it('links major arcana only when quoted or bold', () => {
    const out = linkifyArticleMarkdown('Die Sonne geht auf. Wie „Der Tod“ zeigt, und **Die Sonne** auch.', opts)
    expect(out).toBe('Die Sonne geht auf. Wie „[Der Tod](/de/x/13/)“ zeigt, und **[Die Sonne](/de/x/19/)** auch.')
  })

  it('never links headings, the own card without selfPath, or inside existing links', () => {
    const md = '## Drei der Stäbe\n\nVier der Stäbe und [Ass der Kelche](/a/) sowie Ass der Kelche.'
    const out = linkifyArticleMarkdown(md, opts)
    expect(out.split('\n')[0]).toBe('## Drei der Stäbe')
    expect(out).toContain('Vier der Stäbe und [Ass der Kelche](/a/) sowie [Ass der Kelche](/de/x/36/).')
  })

  it('links the own card to selfPath and respects max', () => {
    const md = 'Vier der Stäbe, Drei der Stäbe, Ass der Kelche.'
    const out = linkifyArticleMarkdown(md, { ...opts, selfPath: '/de/lex/25/', max: 2 })
    expect(countMarkdownLinks(out)).toBe(2)
    expect(out).toContain('[Vier der Stäbe](/de/lex/25/)')
  })

  it('skips cards without a page', () => {
    const out = linkifyArticleMarkdown('Drei der Stäbe.', { ...opts, pathFor: () => null })
    expect(out).toBe('Drei der Stäbe.')
  })
})
