import { describe, expect, it } from 'vitest'
import * as fs from 'node:fs'
import * as path from 'node:path'
import sharp from 'sharp'
import { CARD_COUNT, cardFileKey } from './tarotCardKeys'
import { CARD_ART_VERSION, CARD_IMAGE_DIR, CARD_IMAGE_SIZE, cardBack, getCardImage, ogCardImage, pinCardImage } from './tarotCardImages'

const publicFile = (src: string) => path.resolve(__dirname, '../../../public', `.${src}`)

describe('tarotCardImages', () => {
  it('maps every card id to its face in the current deck folder', () => {
    expect(CARD_IMAGE_DIR).toBe('/cards/rws')
    for (let id = 0; id < CARD_COUNT; id++) expect(getCardImage(id)).toBe(`/cards/rws/${cardFileKey(id)}.jpg`)
    expect(getCardImage(8)).toBe('/cards/rws/major-08-strength.jpg')
    expect(getCardImage(11)).toBe('/cards/rws/major-11-justice.jpg')
    expect(getCardImage(78)).toBeUndefined()
  })

  it('has every face on disk as a 512×768 JPEG', async () => {
    for (let id = 0; id < CARD_COUNT; id++) {
      const meta = await sharp(publicFile(getCardImage(id)!)).metadata()
      expect([meta.format, meta.width, meta.height], cardFileKey(id)).toEqual(['jpeg', CARD_IMAGE_SIZE.width, CARD_IMAGE_SIZE.height])
    }
    expect(fs.existsSync(publicFile(cardBack))).toBe(true)
  })

  it('keeps the previous faces reachable (old links and image-search entries)', () => {
    for (let id = 0; id < CARD_COUNT; id++) expect(fs.existsSync(publicFile(`/cards/${cardFileKey(id)}.jpg`)), cardFileKey(id)).toBe(true)
  })

  it('versions the share images that embed a face', () => {
    expect(ogCardImage(16)).toBe(`/og/card/16/?v=${CARD_ART_VERSION}`)
    expect(pinCardImage('en', 16)).toBe(`/og/pin/en/16?v=${CARD_ART_VERSION}`)
  })
})
