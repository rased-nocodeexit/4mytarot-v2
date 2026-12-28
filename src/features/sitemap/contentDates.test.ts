import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { cardFileKey } from '@core/data/tarotCardKeys'
import type { TarotGroup } from '@/routes/groups'
import { parseArticleFix } from '@core/utils/articleFixes'
import { INDEXABLE_ARTICLE_OVERRIDES, isIndexableArticle } from '@/features/tarot-content/articleOverrides'
import {
  CONTENT_RELEASES,
  LEXICON_LONGTAIL_DATE,
  LONGFORM_MODIFIED,
  PENTACLES_IDS,
  SUIT_NAMES_DATE,
  SUIT_NAME_PAGES,
  V2_LAUNCH,
  WANDS_IDS,
  articlePageModified,
  codeContentModified,
  guidePageModified,
  lexiconEntryModified,
  lexiconPageModified,
  newestDate,
} from './contentDates'

describe('lastmod of code-based pages', () => {
  it('dates the homepages by their last content release, not by the old CMS date', () => {
    for (const l of ['de', 'en', 'es', 'it', 'fr', 'tr'] as const) expect(codeContentModified({ key: 'home' }, l)).toBe('2026-12-25')
    expect(newestDate('2026-07-27', codeContentModified({ key: 'home' }, 'de'))).toBe('2026-12-25')
  })

  it('dates the head-term release: the tarot online and year card pages everywhere, the free-tarot page in German only', () => {
    for (const l of ['de', 'en', 'es', 'it', 'fr', 'tr'] as const)
      expect(codeContentModified({ key: 'tarotOnline' }, l)).toBe('2026-12-25')
    for (const l of ['de', 'en', 'es', 'it', 'fr', 'tr'] as const) {
      expect(codeContentModified({ key: 'yearCard' }, l)).toBe('2026-12-28')
      expect(codeContentModified({ key: 'yesNo' }, l)).toBe('2026-12-24')
    }
    expect(codeContentModified({ key: 'tarotFree' }, 'de')).toBe('2026-12-25')
    expect(codeContentModified({ key: 'tarotFree' }, 'en')).toBe('2026-12-09')
  })

  it('never goes below the v2 launch and is not "today" for untouched pages', () => {
    expect(codeContentModified({ key: 'faq' }, 'de')).toBe(V2_LAUNCH)
    expect(codeContentModified({ key: 'fullMoon' }, 'de')).toBe('2026-12-08')
    for (const l of ['de', 'en', 'es', 'it', 'fr', 'tr'] as const) {
      expect(codeContentModified({ key: 'moonCalendarMonth' }, l)).toBe(l === 'tr' ? '2026-12-28' : '2026-12-26')
      expect(codeContentModified({ key: 'moonCalendarYear' }, l)).toBe('2026-12-28')
      expect(codeContentModified({ key: 'lifePathNumber' }, l)).toBe('2026-12-26')
    }
    expect(codeContentModified({ key: 'spread', spread: 'newYear' }, 'de')).toBe('2026-12-26')
    expect(codeContentModified({ key: 'spread', spread: 'newYear' }, 'en') < '2026-12-26').toBe(true)
  })

  it('dates the horoscope hub by its newest section (monthly, then yearly 2027) in the five newer languages only', () => {
    expect(codeContentModified({ key: 'horoscopesOverview' }, 'de')).toBe('2026-12-08')
    for (const l of ['en', 'es', 'it', 'fr', 'tr'] as const) expect(codeContentModified({ key: 'horoscopesOverview' }, l)).toBe('2026-12-14')
  })

  it('dates the western sign profiles by the long profiles in the five non-German languages only', () => {
    expect(codeContentModified({ key: 'westernSign' }, 'de')).toBe('2026-12-09')
    for (const l of ['en', 'es', 'it', 'fr', 'tr'] as const) expect(codeContentModified({ key: 'westernSign' }, l)).toBe('2026-12-14')
    expect(codeContentModified({ key: 'westernSigns' }, 'en')).toBe('2026-12-09')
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

describe('lexicon entries', () => {
  it('dates every entry by the release with the new texts, unless the database row is newer', () => {
    expect(LEXICON_LONGTAIL_DATE).toBe('2026-12-16')
    for (const l of ['de', 'en', 'es', 'it', 'fr', 'tr'] as const) {
      // Then every entry's yes/no section got a reason of its own (seo/year-card-yesno).
      expect(lexiconEntryModified(l, 0, '2026-10-18')).toBe('2026-12-20')
      expect(lexiconEntryModified(l, 77)).toBe('2026-12-20')
      expect(lexiconEntryModified(l, 39, '2027-01-03T08:00:00Z')).toBe('2027-01-03')
      // The overview and the card articles did not change with it.
      expect(codeContentModified({ key: 'lexicon' }, l) < LEXICON_LONGTAIL_DATE).toBe(true)
    }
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

describe('suit-name release (es Bastos, fr Deniers)', () => {
  const group = (key: 'tarotGroup' | 'guideCombinationsGroup', g: TarotGroup) => ({ key, group: g })

  it('dates only the group pages that show the renamed suit', () => {
    for (const key of ['tarotGroup', 'guideCombinationsGroup'] as const) {
      expect(codeContentModified(group(key, 'wands'), 'es')).toBe(SUIT_NAMES_DATE)
      expect(codeContentModified(group(key, 'pentacles'), 'fr')).toBe(SUIT_NAMES_DATE)
      expect(codeContentModified(group(key, 'cups'), 'es') < SUIT_NAMES_DATE).toBe(true)
      expect(codeContentModified(group(key, 'wands'), 'fr') < SUIT_NAMES_DATE).toBe(true)
      expect(codeContentModified(group(key, 'pentacles'), 'es') < SUIT_NAMES_DATE).toBe(true)
      expect(codeContentModified(group(key, 'wands'), 'de') < SUIT_NAMES_DATE).toBe(true)
    }
    expect(codeContentModified(group('tarotGroup', 'minor'), 'es')).toBe(SUIT_NAMES_DATE)
    expect(codeContentModified(group('tarotGroup', 'court'), 'fr')).toBe(SUIT_NAMES_DATE)
    expect(codeContentModified(group('tarotGroup', 'major'), 'fr') < SUIT_NAMES_DATE).toBe(true)
    for (const l of ['es', 'fr'] as const) expect(codeContentModified({ key: 'gallery' }, l)).toBe(SUIT_NAMES_DATE)
    for (const l of ['de', 'en', 'it', 'tr'] as const) expect(codeContentModified({ key: 'gallery' }, l) < SUIT_NAMES_DATE).toBe(true)
    expect(codeContentModified({ key: 'faq' }, 'es') < SUIT_NAMES_DATE).toBe(true)
  })

  it('dates the lexicon entries, articles and guides of the renamed cards only', () => {
    for (const id of WANDS_IDS) {
      expect(lexiconPageModified('es', id)).toBe(SUIT_NAMES_DATE)
      expect(articlePageModified('es', id)).toBe(SUIT_NAMES_DATE)
      expect(articlePageModified('fr', id)).toBeUndefined()
    }
    for (const id of PENTACLES_IDS) {
      expect(lexiconPageModified('fr', id)).toBe(SUIT_NAMES_DATE)
      expect(articlePageModified('fr', id)).toBe(SUIT_NAMES_DATE)
      expect(articlePageModified('es', id)).toBeUndefined()
    }
    expect(lexiconPageModified('es', 0)).toBeUndefined()
    expect(lexiconPageModified('de', 22)).toBeUndefined()
    expect(articlePageModified('en', 64)).toBeUndefined()
    expect(guidePageModified('fr', 'was-ist-tarot')).toBe(SUIT_NAMES_DATE)
    expect(guidePageModified('fr', 'sternzeichen-verstehen')).toBeUndefined()
    expect(guidePageModified('de', 'was-ist-tarot')).toBeUndefined()
    // The beginner guide links the year card calculator in every language.
    for (const locale of ['de', 'en', 'es', 'it', 'fr', 'tr'] as const) expect(guidePageModified(locale, 'tarot-fuer-anfaenger')).toBe('2026-12-20')
  })

  it('lists exactly the cards and guides whose repo text names the suit', () => {
    const root = join(process.cwd(), 'content')
    const mentions = (dir: string, lang: string, name: string, word: RegExp) => {
      try {
        return word.test(readFileSync(join(root, dir, lang, `${name}.md`), 'utf8'))
      } catch {
        return false
      }
    }
    const word = { es: /\bBastos\b/, fr: /\b[Dd]eniers?\b/ }
    for (const r of SUIT_NAME_PAGES) {
      const suit = r.locale === 'es' ? WANDS_IDS : PENTACLES_IDS
      // Extra lexicon entries (outside the suit) are there because their deep dive names the suit.
      for (const id of r.lexicon ?? []) if (!suit.includes(id)) expect(mentions('cards', r.locale, cardFileKey(id), word[r.locale as 'es' | 'fr']), `${r.locale} ${id}`).toBe(true)
      for (const slug of r.guides ?? []) expect(mentions('guides', r.locale, slug, word[r.locale as 'es' | 'fr']), `${r.locale} ${slug}`).toBe(true)
      expect(r.articles).toEqual(suit)
    }
  })
})
