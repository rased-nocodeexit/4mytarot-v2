import { describe, expect, it } from 'vitest'
import { de } from '@core/i18n/translations/de'
import { en } from '@core/i18n/translations/en'
import { es } from '@core/i18n/translations/es'
import { fr } from '@core/i18n/translations/fr'
import { it as itTable } from '@core/i18n/translations/it'
import { tr } from '@core/i18n/translations/tr'
import {
  LAYOUTS,
  LAYOUT_ORDER,
  MAX_CARD_COUNT,
  NO_ACCESS,
  PERSPECTIVES,
  TOPICS,
  ZODIAC_KEYS,
  accessFrom,
  canUseLayout,
  contextualMeaning,
  drawCardIds,
  layoutAccessLevel,
  parseIsoDate,
  pickVariant,
  positionDescKey,
  positionLabelKey,
  resolveCardVariants,
  resolveSigns,
  shouldConsumeCredit,
  subtopicKey,
  subtopicNameKey,
  suggestedLayout,
  topicKey,
  topicNameKey,
  topicTheme,
  widenAccess,
  zodiacContextField,
} from './logic'
import { MESSAGE_GROUPS, READING_FLOW_KEYS, isMessageGroup } from './messages'

const ent = (over: Partial<{ subscription: boolean; singleReadings: number; premiumReadings: number }> = {}) => ({
  subscription: false,
  subscriptionType: null,
  singleReadings: 0,
  premiumReadings: 0,
  premium: false,
  ...over,
})

describe('drawing', () => {
  it('draws distinct ids from the 78-card deck', () => {
    for (let n = 0; n < 50; n++) {
      const ids = drawCardIds(5)
      expect(new Set(ids).size).toBe(5)
      expect(ids.every((id) => id >= 0 && id < 78)).toBe(true)
    }
  })

  it('is deterministic for a given random source', () => {
    const seq = () => {
      let s = 1
      return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
    }
    expect(drawCardIds(3, seq())).toEqual(drawCardIds(3, seq()))
  })
})

describe('variants', () => {
  it('picks within range, wraps and handles strings', () => {
    expect(pickVariant(['a', 'b', 'c'], 4)).toBe('b')
    expect(pickVariant(['a', 'b'], -1)).toBe('b')
    expect(pickVariant('x', 7)).toBe('x')
    expect(pickVariant(undefined, 0)).toBe('')
  })

  it('resolves every field to one string', () => {
    const card = { name: 'N', keywords: ['k'], upright: ['u1', 'u2'], reversed: 'r', advice: ['a'], loveContext: ['l'], careerContext: ['c'], spiritualContext: ['s'] }
    const r = resolveCardVariants(card, () => 0.99)
    expect(r).toEqual({ name: 'N', keywords: ['k'], upright: 'u2', reversed: 'r', advice: 'a', loveContext: 'l', careerContext: 'c', spiritualContext: 's' })
  })
})

describe('topic rules (v1 label matching, by id)', () => {
  const card = { name: '', keywords: [], upright: 'U', reversed: 'R', advice: '', loveContext: 'L', careerContext: 'C', spiritualContext: 'S' }
  it('maps topics to themes', () => {
    expect(topicTheme('love')).toBe('love')
    expect(topicTheme('career')).toBe('career')
    expect(topicTheme('spiritual')).toBe('spirituality')
    expect(topicTheme('family')).toBe('general')
  })
  it('uses the reversed meaning for reversed cards, else the topic context', () => {
    expect(contextualMeaning(card, 'love', true)).toBe('R')
    expect(contextualMeaning(card, 'love', false)).toBe('L')
    expect(contextualMeaning(card, 'career', false)).toBe('C')
    expect(contextualMeaning(card, 'spiritual', false)).toBe('S')
    expect(contextualMeaning(card, 'decision', false)).toBe('U')
  })
  it('chooses the zodiac context field', () => {
    expect(zodiacContextField('love').field).toBe('love')
    expect(zodiacContextField('general')).toEqual({ field: 'character', labelKey: 'zodiacContext.characterLabel' })
  })
})

describe('entitlements (v1 resolveEntitlements)', () => {
  it('anonymous / free: nothing', () => {
    expect(accessFrom(ent())).toEqual(NO_ACCESS)
  })
  it('subscription unlocks everything', () => {
    expect(accessFrom(ent({ subscription: true }))).toEqual({ premiumLayout: true, extendedFeatures: true, astroAnalysis: true, subscriptionOnly: true })
  })
  it('a single reading unlocks 5-card layouts and PDF, not astro or Decision Mirror', () => {
    expect(accessFrom(ent({ singleReadings: 1 }))).toEqual({ premiumLayout: true, extendedFeatures: true, astroAnalysis: false, subscriptionOnly: false })
  })
  it('a premium purchase also unlocks astro analysis', () => {
    expect(accessFrom(ent({ singleReadings: 1, premiumReadings: 1 })).astroAnalysis).toBe(true)
  })
  it('access is only ever widened', () => {
    const paid = accessFrom(ent({ singleReadings: 1 }))
    expect(widenAccess(paid, NO_ACCESS)).toBe(paid)
    expect(widenAccess(NO_ACCESS, paid)).toEqual(paid)
  })
  it('consumes a credit only without a subscription', () => {
    expect(shouldConsumeCredit(ent({ singleReadings: 1 }))).toBe(true)
    expect(shouldConsumeCredit(ent({ subscription: true, singleReadings: 1 }))).toBe(false)
    expect(shouldConsumeCredit(ent())).toBe(false)
  })
})

describe('signs', () => {
  it('prefers profile signs when chosen', () => {
    expect(resolveSigns({ useProfile: true, profileSun: 'leo', profileMoon: 'pisces', birthdate: '1990-01-01' })).toEqual({ sun: 'leo', moon: 'pisces' })
  })
  it('calculates from the birth date otherwise', () => {
    const s = resolveSigns({ useProfile: false, profileSun: 'leo', profileMoon: null, birthdate: '1990-03-25' })
    expect(s.sun).toBe('aries')
    expect(ZODIAC_KEYS).toContain(s.moon)
  })
  it('falls back to the birth date when the profile has no sign', () => {
    expect(resolveSigns({ useProfile: true, profileSun: null, profileMoon: null, birthdate: '' })).toEqual({ sun: null, moon: null })
  })
  it('parses ISO dates without time-zone shifts', () => {
    expect(parseIsoDate('1990-01-01')).toEqual({ year: 1990, month: 1, day: 1 })
    expect(parseIsoDate('1990-02-30')).toBeNull()
    expect(parseIsoDate('')).toBeNull()
  })
})

describe('translation keys used by the reading exist in every language', () => {
  const tables = { de, en, es, fr, it: itTable, tr } as Record<string, Record<string, unknown>>
  const keys = [
    ...TOPICS.flatMap((t) => [topicKey(t.id), topicNameKey(t.id), ...t.subtopics.flatMap((s) => [subtopicKey(t.id, s), subtopicNameKey(t.id, s)])]),
    ...Object.values(LAYOUTS).flatMap((l) => [`reading.layout.${l.id}`, `reading.layout.${l.id}Desc`, ...l.positions.flatMap((p) => [positionLabelKey(p, l.id), positionDescKey(p, l.id)])]),
    ...PERSPECTIVES.flatMap((p) => [`reading.perspective.${p}`, `reading.perspective.${p}Desc`, `reading.perspective.${p}Question`, `reading.perspective.${p}Snapshot`]),
    ...ZODIAC_KEYS.flatMap((z) => [`zodiac.${z}`, `zodiacProfile.${z}.love`, `zodiacProfile.${z}.decision`, `legung.result.moonImpulse.${z}`, `legung.result.closingImpulse.zodiac.${z}`]),
    ...['love', 'career', 'spirituality', 'general', 'positive', 'challenging'].map((k) => `legung.result.closingImpulse.${k}`),
  ]
  for (const [lang, table] of Object.entries(tables)) {
    it(lang, () => {
      const missing = keys.filter((k) => table[k] === undefined && (de as Record<string, unknown>)[k] === undefined)
      expect(missing).toEqual([])
    })
  }

  it('message groups are whitelisted', () => {
    expect(isMessageGroup('readingResult')).toBe(true)
    expect(isMessageGroup('__proto__')).toBe(false)
    expect(MESSAGE_GROUPS.readingResult.length).toBeGreaterThan(0)
    expect(READING_FLOW_KEYS).toContain('reading.')
  })
})

describe('ten-card Celtic Cross', () => {
  it('has ten distinct positions and keeps the five-card variant', () => {
    const ten = LAYOUTS.celticCross10
    expect(ten.cardCount).toBe(10)
    expect(new Set(ten.positions).size).toBe(10)
    expect(ten.positions.slice(0, 5)).toEqual(LAYOUTS.celticCross.positions)
    expect(LAYOUTS.celticCross.cardCount).toBe(5)
    expect(ten.isPremium && !ten.isSubscriptionOnly).toBe(true)
  })

  it('draws ten different cards', () => {
    expect(new Set(drawCardIds(10)).size).toBe(10)
  })
})

describe('layouts added 2026-12-14', () => {
  const added = Object.values(LAYOUTS).filter((l) => l.scopedPositions)

  it('has the agreed ids, card counts and access', () => {
    const shape = Object.fromEntries(added.map((l) => [l.id, [l.cardCount, layoutAccessLevel(l.id)]]))
    expect(shape).toEqual({
      fourElements: [4, 'free'],
      dreamInterpretation: [3, 'free'],
      horseshoe: [7, 'premium'],
      chakra: [7, 'premium'],
      shadowWork: [5, 'premium'],
      careerGuidance: [5, 'premium'],
      treeOfLife: [10, 'premium'],
      astroHouses: [12, 'premium'],
    })
    for (const l of Object.values(LAYOUTS)) {
      expect(l.positions, l.id).toHaveLength(l.cardCount)
      expect(new Set(l.positions).size, l.id).toBe(l.cardCount)
    }
    expect(MAX_CARD_COUNT).toBe(12)
    expect(new Set(drawCardIds(12)).size).toBe(12)
  })

  it('lists every layout once in the tool order: free first, the subscription-only layout last', () => {
    expect([...LAYOUT_ORDER].sort()).toEqual(Object.keys(LAYOUTS).sort())
    const levels = LAYOUT_ORDER.map(layoutAccessLevel)
    expect(levels).toEqual([...levels].sort((a, b) => ['free', 'premium', 'subscription'].indexOf(a) - ['free', 'premium', 'subscription'].indexOf(b)))
  })

  it('opens premium layouts with the same rule as the 5- and 10-card layouts', () => {
    const premium = { premiumLayout: true, subscriptionOnly: false }
    const subscriber = { premiumLayout: true, subscriptionOnly: true }
    for (const l of added) {
      expect(canUseLayout(l.id, NO_ACCESS), l.id).toBe(!l.isPremium)
      expect(canUseLayout(l.id, premium), l.id).toBe(true)
      expect(l.isSubscriptionOnly, l.id).toBe(false)
    }
    expect(canUseLayout('decisionMirror', premium)).toBe(false)
    expect(canUseLayout('decisionMirror', subscriber)).toBe(true)
    expect(canUseLayout('celticCross10', NO_ACCESS)).toBe(false)
  })

  it('suggests the career spread for career and shadow work for personal growth', () => {
    expect(suggestedLayout('career')).toBe('careerGuidance')
    expect(suggestedLayout('personal')).toBe('shadowWork')
    expect(suggestedLayout('love')).toBe('loveCross')
    expect(suggestedLayout('general')).toBeNull()
    expect(suggestedLayout(null)).toBeNull()
  })

  it('scopes their position keys per spread and leaves the older keys alone', () => {
    expect(positionLabelKey('past', 'horseshoe')).toBe('reading.position.horseshoe.past')
    expect(positionDescKey('outcome', 'horseshoe')).toBe('reading.position.horseshoe.outcomeDesc')
    expect(positionLabelKey('past', 'basic')).toBe('legung.position.past')
    expect(positionLabelKey('past')).toBe('legung.position.past')
    expect(positionLabelKey('outcome', 'loveCross')).toBe('reading.position.outcome')
    // A saved reading with an unknown layout falls back to the shared keys.
    expect(positionLabelKey('chance', 'v1-layout')).toBe('reading.position.chance')
  })

  it('is translated natively in every language (no German fallback)', () => {
    const keys = added.flatMap((l) => [
      `reading.layout.${l.id}`,
      `reading.layout.${l.id}Desc`,
      ...l.positions.flatMap((p) => [positionLabelKey(p, l.id), positionDescKey(p, l.id)]),
    ])
    keys.push('reading.readySubtitleCount', 'reading.layout.suggested')
    for (const [lang, table] of Object.entries({ de, en, es, fr, it: itTable, tr } as Record<string, Record<string, unknown>>)) {
      expect(keys.filter((k) => typeof table[k] !== 'string' || !(table[k] as string).trim()), lang).toEqual([])
      expect(table['reading.readySubtitleCount'], lang).toContain('{count}')
    }
  })
})
