import { describe, expect, it } from 'vitest'
import { getCardTranslation, loadTarotTranslations } from '@core/data/tarotTranslations'
import type { DynamicPremiumContent } from '@core/utils/dynamicPremiumContent'
import { LAYOUTS, NO_ACCESS, type Access, type LayoutType } from '@/features/reading/logic'
import { LOCALES, type Locale } from '@/routes/locales'
import { buildReadingResult, ReadingResultBody, type ReadingResultInput } from './readingResult'
import { badStrings } from './testing'
import { appRaw } from './translate'

const FULL: Access = { premiumLayout: true, extendedFeatures: true, astroAnalysis: true, subscriptionOnly: true }
const PREMIUM: DynamicPremiumContent = {
  timePerspective: { month1: 'a', month2: 'b', month3: 'c' },
  actionRecommendations: { action1: { title: 't1', text: 'x1' }, action2: { title: 't2', text: 'x2' }, action3: { title: 't3', text: 'x3' } },
  perspectiveLabel: 'p',
  decisionStyleHighlight: null,
}

function input(lang: Locale, layout: LayoutType, extra: Partial<ReadingResultInput> = {}): ReadingResultInput {
  return ReadingResultBody.parse({
    key: 'abcdefghijklmnop1234',
    lang,
    layout,
    cards: LAYOUTS[layout].positions.map((position, i) => ({ id: (i * 7 + 22) % 78, reversed: i % 2 === 1, position })),
    topic: 'love',
    subtopic: 'newLove',
    question: 'Wie entwickelt sich meine Beziehung?',
    sun: 'leo',
    moon: 'pisces',
    birthDate: '1990-06-15',
    perspective: 'current',
    seed: 123456,
    ...extra,
  })
}

async function deps(lang: Locale) {
  const raw = await appRaw(lang)
  await loadTarotTranslations(lang)
  return { raw, card: (id: number) => getCardTranslation(id, lang) }
}

describe('app reading result', () => {
  it.each(LOCALES)('unlocked premium result in %s has every section, no empty or key texts', async (lang) => {
    const d = await deps(lang)
    for (const layout of Object.keys(LAYOUTS) as LayoutType[]) {
      const result = buildReadingResult(input(lang, layout), { ...d, access: FULL, unlocked: true, premium: LAYOUTS[layout].isPremium ? PREMIUM : null })
      expect(result.locked, layout).toEqual([])
      expect(result.cards).toHaveLength(LAYOUTS[layout].cardCount)
      expect(result.closingImpulse).not.toBeNull()
      expect(result.moonImpulse).not.toBeNull()
      expect(result.astroSynergy).not.toBeNull()
      expect(result.chineseZodiac).not.toBeNull()
      expect(result.suitDistribution?.items.reduce((s, i) => s + i.count, 0)).toBe(LAYOUTS[layout].cardCount)
      if (layout === 'decisionMirror') {
        expect(result.decisionMirror).not.toBeNull()
        expect(result.summary).toBeNull()
        expect(result.cards.every((c) => c.frame)).toBe(true)
      } else {
        expect(result.summary).not.toBeNull()
        expect(result.decisionMirror).toBeNull()
      }
      expect(result.timePerspective !== null, layout).toBe(LAYOUTS[layout].isPremium)
      expect(badStrings(result), `${lang} ${layout}`).toEqual([])
    }
  }, 120_000)

  it('gives free callers only the free sections and names the locked ones', async () => {
    const d = await deps('de')
    const free = buildReadingResult(input('de', 'basic'), { ...d, access: NO_ACCESS, unlocked: false, premium: null })
    expect(free.summary).toBeNull()
    expect(free.closingImpulse).toBeNull()
    expect(free.moonImpulse).toBeNull()
    expect(free.suitDistribution).toBeNull()
    expect(free.astroSynergy).toBeNull()
    expect(free.chineseZodiac).toBeNull()
    expect(free.cards.every((c) => c.harmony === null && c.meaning && c.topic.text && c.impulse.text)).toBe(true)
    expect(free.zodiacContext).not.toBeNull()
    expect(free.locked.sort()).toEqual(['astroSynergy', 'chineseZodiac', 'closingImpulse', 'elementHarmony', 'moonImpulse', 'suitDistribution', 'summary'])
    const premiumLayout = buildReadingResult(input('de', 'loveCross'), { ...d, access: NO_ACCESS, unlocked: false, premium: null })
    expect(premiumLayout.locked).toContain('timePerspective')
    expect(premiumLayout.locked).toContain('actionSteps')
    // A single (non-premium) credit: unlocked, but no astro analysis → no 3-month perspective (website rule).
    const single = buildReadingResult(input('de', 'loveCross'), {
      ...d,
      access: { premiumLayout: true, extendedFeatures: true, astroAnalysis: false, subscriptionOnly: false },
      unlocked: true,
      premium: PREMIUM,
    })
    expect(single.summary).not.toBeNull()
    expect(single.timePerspective).toBeNull()
    expect(single.locked).toEqual(['astroSynergy', 'chineseZodiac', 'elementHarmony', 'timePerspective', 'actionSteps'])
  }, 60_000)

  it('is deterministic per seed and validates the reading', async () => {
    const d = await deps('tr')
    const a = buildReadingResult(input('tr', 'celticCross10'), { ...d, access: FULL, unlocked: true, premium: PREMIUM })
    const b = buildReadingResult(input('tr', 'celticCross10'), { ...d, access: FULL, unlocked: true, premium: PREMIUM })
    expect(a).toEqual(b)
    expect(a.save.cards).toHaveLength(10)
    expect(a.question.quoted).toBe('“Wie entwickelt sich meine Beziehung?”')
    expect(() => input('de', 'basic', { subtopic: 'nope' })).toThrow()
    expect(() => input('de', 'basic', { question: 'kurz' })).toThrow()
    expect(() => input('de', 'basic', { cards: [{ id: 1, reversed: false, position: 'past' }] })).toThrow()
  }, 60_000)
})
