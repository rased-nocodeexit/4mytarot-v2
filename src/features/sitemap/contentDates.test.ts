import { describe, expect, it } from 'vitest'
import { parseArticleFix } from '@core/utils/articleFixes'
import { INDEXABLE_ARTICLE_OVERRIDES, isIndexableArticle } from '@/features/tarot-content/articleOverrides'
import { CONTENT_RELEASES, LONGFORM_MODIFIED, V2_LAUNCH, codeContentModified, newestDate } from './contentDates'

describe('lastmod of code-based pages', () => {
  it('dates the homepages by their last content release, not by the old CMS date', () => {
    expect(codeContentModified({ key: 'home' }, 'de')).toBe('2026-12-08')
    for (const l of ['en', 'es', 'it', 'fr', 'tr'] as const) expect(codeContentModified({ key: 'home' }, l)).toBe('2026-12-09')
    expect(newestDate('2026-07-27', codeContentModified({ key: 'home' }, 'de'))).toBe('2026-12-08')
  })

  it('never goes below the v2 launch and is not "today" for untouched pages', () => {
    expect(codeContentModified({ key: 'faq' }, 'de')).toBe(V2_LAUNCH)
    expect(codeContentModified({ key: 'moonCalendarMonth' }, 'de')).toBe('2026-12-08')
    expect(codeContentModified({ key: 'lifePathNumber' }, 'de')).toBe('2026-12-09')
    for (const l of ['en', 'es', 'it', 'fr', 'tr'] as const) expect(codeContentModified({ key: 'lifePathNumber' }, l)).toBe('2026-12-12')
  })

  it('dates the horoscope hub by its monthly section in the five newer monthly languages only', () => {
    expect(codeContentModified({ key: 'horoscopesOverview' }, 'de')).toBe('2026-12-08')
    for (const l of ['en', 'es', 'it', 'fr', 'tr'] as const) expect(codeContentModified({ key: 'horoscopesOverview' }, l)).toBe('2026-12-12')
  })

  it('has well-formed release dates in a plausible range', () => {
    for (const r of [...CONTENT_RELEASES.map((x) => x.date), ...Object.values(LONGFORM_MODIFIED.cards), ...Object.values(LONGFORM_MODIFIED.guides)]) {
      expect(r).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(r >= V2_LAUNCH).toBe(true)
      expect(r <= '2026-12-31').toBe(true)
    }
  })

  it('newestDate ignores missing values and compares by day', () => {
    expect(newestDate(undefined, '2026-02-14', null, '2026-12-09T10:00:00Z')).toBe('2026-12-09')
    expect(newestDate(undefined)).toBeUndefined()
  })
})

describe('card article overrides', () => {
  it('indexes only the three reviewed German career articles on top of the stored flag', () => {
    expect(INDEXABLE_ARTICLE_OVERRIDES.size).toBe(3)
    expect(isIndexableArticle('de', 'der-turm-tarot-beruf', false)).toBe(true)
    expect(isIndexableArticle('de', 'der-turm-tarot-spiritualitaet', false)).toBe(false)
    expect(isIndexableArticle('en', 'the-tower-tarot-career', false)).toBe(false)
    expect(isIndexableArticle('de', 'der-narr-tarot-liebe', true)).toBe(true)
    expect(isIndexableArticle('en', 'the-fool-tarot-love', false)).toBe(true)
    expect(isIndexableArticle('it', 'il-matto-tarot-amore', false)).toBe(true)
    expect(isIndexableArticle('en', 'the-fool-tarot-decision', false)).toBe(false)
    expect(isIndexableArticle('es', 'el-loco-tarot-amor', false)).toBe(true)
    expect(isIndexableArticle('fr', 'le-mat-tarot-amour', false)).toBe(true)
    expect(isIndexableArticle('fr', 'le-mat-tarot-carriere', false)).toBe(false)
  })

  it('reads the modified date of a reviewed rewrite', () => {
    const fix = parseArticleFix('---\ntitle: T\nmodified: 2026-12-12\nmetaDescription: D\n---\nText')
    expect(fix).toMatchObject({ title: 'T', metaDescription: 'D', content: 'Text', modified: '2026-12-12' })
    expect(parseArticleFix('---\ntitle: T\nmodified: soon\n---\nText')?.modified).toBeUndefined()
  })
})
