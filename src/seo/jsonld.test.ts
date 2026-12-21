import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PREMIUM_IMAGES, product } from './jsonld'

describe('product', () => {
  const data = product({
    name: '4mytarot Premium',
    description: 'x',
    url: '/de/premium/',
    images: PREMIUM_IMAGES,
    offers: [{ name: 'Test', price: 1.99, currency: 'EUR' }],
  }) as { image: string[]; offers: { price: string; url: string }[] }

  it('carries its pictures as absolute URLs (merchant listings need one)', () => {
    expect(data.image).toEqual(['https://4mytarot.com/og/premium-square.jpg', 'https://4mytarot.com/og/premium.jpg'])
    expect(data.offers[0]).toMatchObject({ price: '1.99', url: 'https://4mytarot.com/de/premium/' })
  })

  it('names pictures that exist in public/', () => {
    for (const path of PREMIUM_IMAGES) expect(existsSync(join(process.cwd(), 'public', path)), path).toBe(true)
  })
})
