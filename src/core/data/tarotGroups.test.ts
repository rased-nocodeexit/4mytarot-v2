import { describe, expect, it } from 'vitest'
import * as fs from 'node:fs'
import * as path from 'node:path'
import { cardIdsOfGroup, groupFromSlug, TAROT_GROUP_SLUGS, TAROT_GROUPS } from './tarotGroups'
import { TAROT_GROUP_COPY, TAROT_GROUP_NAMES } from './tarotGroupContent'
import { SUPPORTED_LANGUAGES } from '../i18n/types'

describe('card-group hubs', () => {
  it('have the expected number of cards', () => {
    expect(cardIdsOfGroup('major')).toHaveLength(22)
    expect(cardIdsOfGroup('minor')).toHaveLength(56)
    expect(cardIdsOfGroup('cups')).toHaveLength(14)
    expect(cardIdsOfGroup('court')).toHaveLength(16)
  })

  it('round-trip every slug in every language and have copy for every group', () => {
    for (const lang of SUPPORTED_LANGUAGES)
      for (const g of TAROT_GROUPS) {
        expect(groupFromSlug(lang, TAROT_GROUP_SLUGS[lang][g])).toBe(g)
        expect(TAROT_GROUP_NAMES[lang][g]).toBeTruthy()
        expect(TAROT_GROUP_COPY[lang][g].h1).toBeTruthy()
      }
  })

  it('match the slugs of the v2 route registry', async () => {
    const v2 = await import('@/routes/groups')
    for (const lang of SUPPORTED_LANGUAGES) expect(v2.TAROT_GROUP_SLUGS[lang]).toEqual(TAROT_GROUP_SLUGS[lang])
  })
})
