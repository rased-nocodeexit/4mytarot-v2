import { describe, expect, it } from 'vitest'
import { cardArticleRel, nofollowNoindexArticles } from './cardArticleIndexShared'

describe('card article links', () => {
  it('follows links to indexable articles only', () => {
    expect(cardArticleRel({ indexable: true })).toBeUndefined()
    expect(cardArticleRel({ indexable: false })).toBe('nofollow')
  })

  it('leaves links without an article alone (lexicon entries)', () => {
    expect(cardArticleRel(null)).toBeUndefined()
    expect(cardArticleRel(undefined)).toBeUndefined()
  })

  it('marks only the noindexed articles in rendered text', () => {
    const html = '<p><a href="/de/a-liebe/">A</a> <a href="/de/a-beruf/">B</a> <a href="/de/lexikon/">C</a></p>'
    const articles = [
      { href: '/de/a-liebe/', indexable: true },
      { href: '/de/a-beruf/', indexable: false },
    ]
    expect(nofollowNoindexArticles(html, articles)).toBe(
      '<p><a href="/de/a-liebe/">A</a> <a href="/de/a-beruf/" rel="nofollow">B</a> <a href="/de/lexikon/">C</a></p>',
    )
  })
})
