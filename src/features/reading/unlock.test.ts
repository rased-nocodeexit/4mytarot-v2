import { describe, expect, it, vi } from 'vitest'
import { de } from '@core/i18n/translations/de'
import { LAYOUTS, NO_ACCESS, accessFrom } from './logic'
import { isPremiumResultKey, MESSAGE_GROUPS, PREMIUM_RESULT_PREFIXES } from './messages'
import { isUnlocked, readingFingerprint, UnlockBody } from './unlockRules'

vi.mock('server-only', () => ({}))

const ent = (over: Partial<Parameters<typeof accessFrom>[0]> = {}) => ({
  subscription: false,
  subscriptionType: null,
  singleReadings: 0,
  premiumReadings: 0,
  premium: false,
  ...over,
})

const body = (over: Record<string, unknown> = {}) => ({
  key: 'k'.repeat(24),
  locale: 'de',
  layout: 'basic',
  cards: [
    { id: 0, reversed: false, position: 'past' },
    { id: 1, reversed: true, position: 'present' },
    { id: 2, reversed: false, position: 'future' },
  ],
  sun: 'aries',
  perspective: 'current',
  seed: 42,
  ...over,
})

describe('reading unlock input', () => {
  it('accepts a drawn reading', () => {
    expect(UnlockBody.safeParse(body()).success).toBe(true)
  })
  it('refuses cards that do not match the layout', () => {
    expect(UnlockBody.safeParse(body({ layout: 'celticCross' })).success).toBe(false)
    expect(UnlockBody.safeParse(body({ cards: body().cards.slice(0, 2) })).success).toBe(false)
    const dup = body().cards.map((c) => ({ ...c, id: 5 }))
    expect(UnlockBody.safeParse(body({ cards: dup })).success).toBe(false)
  })
  it('refuses bad keys, card ids and seeds', () => {
    expect(UnlockBody.safeParse(body({ key: 'short' })).success).toBe(false)
    expect(UnlockBody.safeParse(body({ key: 'x'.repeat(20) + '$' })).success).toBe(false)
    expect(UnlockBody.safeParse(body({ cards: [{ id: 78, reversed: false, position: 'past' }, ...body().cards.slice(1)] })).success).toBe(false)
    expect(UnlockBody.safeParse(body({ seed: -1 })).success).toBe(false)
    expect(UnlockBody.safeParse(body({ locale: 'xx' })).success).toBe(false)
  })
  it('fingerprints the cards, not the key', () => {
    const a = readingFingerprint(UnlockBody.parse(body()))
    expect(readingFingerprint(UnlockBody.parse(body({ key: 'z'.repeat(30) })))).toBe(a)
    const flipped = body().cards.map((c, i) => (i === 0 ? { ...c, reversed: true } : c))
    expect(readingFingerprint(UnlockBody.parse(body({ cards: flipped })))).not.toBe(a)
  })
})

describe('unlock input of the larger spreads', () => {
  const laid = (layout: keyof typeof LAYOUTS) => LAYOUTS[layout].positions.map((position, i) => ({ id: i, reversed: i % 2 === 0, position }))

  it('accepts every layout with its own positions, up to the twelve houses', () => {
    for (const layout of Object.keys(LAYOUTS) as (keyof typeof LAYOUTS)[]) {
      expect(UnlockBody.safeParse(body({ layout, cards: laid(layout) })).success, layout).toBe(true)
    }
    expect(laid('astroHouses')).toHaveLength(12)
  })

  it('refuses a thirteenth card and positions of another spread', () => {
    const thirteen = [...laid('astroHouses'), { id: 40, reversed: false, position: 'house13' }]
    expect(UnlockBody.safeParse(body({ layout: 'astroHouses', cards: thirteen })).success).toBe(false)
    // Same count (7), other positions: the horseshoe's cards do not unlock the chakra spread.
    expect(UnlockBody.safeParse(body({ layout: 'chakra', cards: laid('horseshoe') })).success).toBe(false)
  })
})

describe('which results open', () => {
  it('free accounts open nothing, also on a premium layout chosen by hand', () => {
    for (const layout of Object.keys(LAYOUTS) as (keyof typeof LAYOUTS)[]) expect(isUnlocked(layout, NO_ACCESS)).toBe(false)
  })
  it('a single credit opens basic and five-card layouts but not the Decision Mirror', () => {
    const access = accessFrom(ent({ singleReadings: 1 }))
    expect(isUnlocked('basic', access)).toBe(true)
    expect(isUnlocked('celticCross', access)).toBe(true)
    expect(isUnlocked('decisionMirror', access)).toBe(false)
  })
  it('a subscription opens everything', () => {
    const access = accessFrom(ent({ subscription: true }))
    for (const layout of Object.keys(LAYOUTS) as (keyof typeof LAYOUTS)[]) expect(isUnlocked(layout, access)).toBe(true)
  })
})

describe('paid result texts', () => {
  it('are left out of the public result group', async () => {
    const keys = Object.keys(de as Record<string, unknown>)
    const publicKeys = keys.filter((k) => MESSAGE_GROUPS.readingResult.some((p) => k.startsWith(p)) && !isPremiumResultKey(k))
    expect(publicKeys.some(isPremiumResultKey)).toBe(false)
    // Every prefix matches real texts, and the section titles stay public.
    for (const p of PREMIUM_RESULT_PREFIXES) expect(keys.some((k) => k.startsWith(p))).toBe(true)
    for (const title of ['legung.result.summary', 'legung.result.moonImpulseTitle', 'legung.result.closingImpulse.title', 'legung.result.decisionMirror.synthesis.title']) {
      expect(isPremiumResultKey(title)).toBe(false)
      expect(keys).toContain(title)
    }
    expect(isPremiumResultKey('legung.result.moonImpulse.aries')).toBe(true)
    expect(isPremiumResultKey('legung.result.closingImpulse.suitEnergy.cups')).toBe(true)
  })
})

describe('server-generated premium content', () => {
  it('follows the perspective and is stable for a variant', async () => {
    const { generateDynamicPremiumContent } = await import('@core/utils/dynamicPremiumContent')
    const cards = [
      { card: { id: 0, suit: 'major', keywords: ['a'] }, position: 'situation', isReversed: false },
      { card: { id: 1, suit: 'major', keywords: ['b'] }, position: 'obstacle', isReversed: false },
      { card: { id: 2, suit: 'major', keywords: ['c'] }, position: 'foundation', isReversed: true },
    ]
    const names = { '0-situation': { name: 'Der Narr', keywords: ['Neubeginn'] }, '1-obstacle': { name: 'Der Magier', keywords: ['Kraft'] }, '2-foundation': { name: 'Die Hohepriesterin', keywords: ['Intuition'] } }
    const a = generateDynamicPremiumContent(cards, names, 'de', 'aries', 2, 'current')
    expect(generateDynamicPremiumContent(cards, names, 'de', 'aries', 2, 'current')).toEqual(a)
    expect(a.timePerspective.month1).toContain('Der Narr')
    expect(a.decisionStyleHighlight?.zodiacName).toBeTruthy()
    const next = generateDynamicPremiumContent(cards, names, 'de', undefined, 2, 'nextWeeks')
    expect(next.perspectiveLabel).not.toBe(a.perspectiveLabel)
    expect(next.decisionStyleHighlight).toBeNull()
  })
})
