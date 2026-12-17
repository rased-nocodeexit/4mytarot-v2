import { describe, expect, it } from 'vitest'
import * as fs from 'node:fs'
import * as path from 'node:path'
import { CARD_COUNT, cardFileKey } from './tarotCardKeys'
import { CARD_IMAGE_DIR } from './tarotCardImages'

describe('cardFileKey', () => {
  it('matches the card image file names one to one', () => {
    const images = fs
      .readdirSync(path.resolve(__dirname, '../../../public', `.${CARD_IMAGE_DIR}`))
      .filter((f) => /^(major|minor)-.*\.jpg$/.test(f))
      .map((f) => f.slice(0, -4))
      .sort()
    const keys = Array.from({ length: CARD_COUNT }, (_, id) => cardFileKey(id))
    expect([...keys].sort()).toEqual(images)
  })

  it('follows the card id order of tarotCardImages.ts', () => {
    expect(cardFileKey(0)).toBe('major-00-fool')
    expect(cardFileKey(21)).toBe('major-21-world')
    expect(cardFileKey(22)).toBe('minor-wands-01-ace')
    expect(cardFileKey(35)).toBe('minor-wands-14-king')
    expect(cardFileKey(36)).toBe('minor-cups-01-ace')
    expect(cardFileKey(59)).toBe('minor-swords-10')
    expect(cardFileKey(77)).toBe('minor-pentacles-14-king')
  })

  it('rejects ids outside the deck', () => {
    expect(() => cardFileKey(-1)).toThrow(RangeError)
    expect(() => cardFileKey(78)).toThrow(RangeError)
    expect(() => cardFileKey(1.5)).toThrow(RangeError)
  })
})
