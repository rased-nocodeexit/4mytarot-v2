import { describe, expect, it } from 'vitest'
import { buildEmbeds, buildPosts, discountPhrase, fillTemplate, type ShareContext } from './shareKit'

// Port of v1 components/partner/shareKit.test.ts.
const context = (overrides: Partial<ShareContext> = {}): ShareContext => ({
  link: 'https://4mytarot.com/?code=LUNA20',
  code: 'LUNA20',
  discount: '20% off',
  copy: {
    cta: 'Draw your card',
    bannerHeadline: 'Tarot with real depth',
    bannerSub: '78 cards and {discount} with my code.',
    bannerCode: 'Code: {code}',
    postShort: 'Use my code {code} to get {discount}: {link}',
    postLong: 'Line one.\n\nMy code {code} gets you {discount}:\n{link}',
    postBio: 'Code {code} for {discount}: {link}',
  },
  ...overrides,
})

describe('fillTemplate', () => {
  it('substitutes every known placeholder', () => {
    expect(fillTemplate('a {x} b {y}', { x: '1', y: '2' })).toBe('a 1 b 2')
  })
  it('leaves an unknown placeholder untouched', () => {
    expect(fillTemplate('hi {nope}', { x: '1' })).toBe('hi {nope}')
  })
})

describe('website embeds', () => {
  const embeds = buildEmbeds(context())
  for (const [name, html] of Object.entries(embeds)) {
    it(`${name} points at the tracking link and declares the affiliate relationship`, () => {
      expect(html).toContain('href="https://4mytarot.com/?code=LUNA20"')
      expect(html).toContain('rel="sponsored noopener"')
      expect(html).toContain('target="_blank"')
    })
    it(`${name} is inert markup`, () => {
      expect(html).not.toMatch(/<script/i)
      expect(html).not.toMatch(/\son\w+=/i)
      expect(html).not.toMatch(/javascript:/i)
    })
  }
  it('resolves the copy placeholders inside the banner', () => {
    expect(embeds.banner).toContain('Code: LUNA20')
    expect(embeds.banner).toContain('20% off')
    expect(embeds.banner).not.toContain('{')
  })
  it('escapes anything that would break out of an attribute or tag', () => {
    const hostile = buildEmbeds(context({ link: 'https://4mytarot.com/?code=A"B&c=1', copy: { ...context().copy, cta: '<img src=x onerror=alert(1)>' } }))
    expect(hostile.button).toContain('&quot;')
    expect(hostile.button).toContain('&amp;')
    expect(hostile.button).toContain('&lt;img')
    expect(hostile.button).not.toMatch(/<img/i)
  })
})

describe('social posts', () => {
  const posts = buildPosts(context())
  it('fills code, discount and link into every template', () => {
    for (const post of Object.values(posts)) {
      expect(post).toContain('LUNA20')
      expect(post).toContain('20% off')
      expect(post).toContain('https://4mytarot.com/?code=LUNA20')
      expect(post).not.toContain('{')
    }
  })
  it('keeps the long post multi-line', () => {
    expect(posts.long.split('\n').length).toBeGreaterThan(2)
  })
})

describe('discount phrase', () => {
  const t = { discountWith: '{value} Rabatt', discountGeneric: 'einen Rabatt' }
  it('names percent, amount or falls back', () => {
    expect(discountPhrase(t, { percent: 20, amountEur: null }, String)).toBe('20% Rabatt')
    expect(discountPhrase(t, { percent: null, amountEur: 5 }, (n) => `${n.toFixed(2)} €`)).toBe('5.00 € Rabatt')
    expect(discountPhrase(t, { percent: null, amountEur: null }, String)).toBe('einen Rabatt')
  })
})
