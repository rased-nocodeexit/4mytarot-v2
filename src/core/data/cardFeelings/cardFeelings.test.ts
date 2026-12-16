import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { SUPPORTED_LANGUAGES, type Language } from '@core/i18n/types'
import { reversedKeywords } from '@core/data/reversedKeywords'
import { cardFileKey } from '@core/data/tarotCardKeys'
import { getCardTranslation, loadAllTarotTranslations } from '@core/data/tarotTranslations'
import { parseFrontMatter } from '@core/utils/frontMatter'
import { looksGerman } from '@core/utils/looksGerman'
import { FEELINGS_LABELS, FEELINGS_TEXTS, shortFeelings, splitFeelings, type FeelingsSection } from '.'

const IDS = Array.from({ length: 78 }, (_, id) => id)

const longform = (lang: Language, id: number) => {
  const file = path.join(process.cwd(), 'content/cards', lang, `${cardFileKey(id)}.md`)
  return fs.existsSync(file) ? parseFrontMatter(fs.readFileSync(file, 'utf8')).body : null
}
/** What the lexicon entry shows. */
const feelingsOf = (lang: Language, id: number): FeelingsSection | null => {
  const body = longform(lang, id)
  return (body ? splitFeelings(lang, body).feelings : null) ?? shortFeelings(lang, id, getCardTranslation(id, lang).name)
}

const REVERSED_WORD: Record<Language, RegExp> = {
  de: /umgekehrt/i,
  en: /reversed/i,
  es: /invertid/i,
  it: /rovesciat/i,
  fr: /invers|envers/i,
  tr: /\bters\b/i,
}

describe('cards as feelings', () => {
  beforeAll(async () => {
    await loadAllTarotTranslations()
  })

  for (const lang of SUPPORTED_LANGUAGES) {
    it(`${lang}: all 78 cards have an upright and a reversed text, none used twice`, () => {
      const all = IDS.map((id) => {
        const f = feelingsOf(lang, id)
        expect(f, `${lang} ${id}`).not.toBeNull()
        return f!
      })
      const texts = all.flatMap((f) => [f.upright, f.reversed])
      for (const t of texts) {
        expect(t.length, t).toBeGreaterThanOrEqual(100)
        expect(t.trim(), t).toMatch(/[.!?»”“"]$/)
        expect(t, t).not.toMatch(/^#|\*\*|\]\(/)
        if (lang !== 'de') expect(looksGerman(t), t).toBe(false)
      }
      expect(new Set(texts).size).toBe(156)
      expect(new Set(all.map((f) => f.heading)).size).toBe(78)
      // Distinct sentences in the short texts, not one template with the card name swapped.
      const short = Object.values(FEELINGS_TEXTS[lang]?.cards ?? {}).flatMap((c) => [c.upright, c.reversed])
      const openings = short.map((t) => t.split(/\s+/).slice(0, 4).join(' '))
      expect(new Set(openings).size).toBe(openings.length)
      const sentences = short.flatMap((t) => t.split(/(?<=[.!?”])\s+/))
      expect(new Set(sentences).size).toBe(sentences.length)
    })

    it(`${lang}: the long-form section is split into upright and reversed and leaves the rest untouched`, () => {
      for (const id of IDS) {
        const body = longform(lang, id)
        if (!body) continue
        const { feelings, rest } = splitFeelings(lang, body)
        expect(feelings, `${lang} ${cardFileKey(id)}`).not.toBeNull()
        expect(feelings!.reversed, `${lang} ${cardFileKey(id)}`).toMatch(REVERSED_WORD[lang])
        expect(rest).not.toContain(feelings!.heading)
        expect((rest.match(/^## /gm) ?? []).length).toBe((body.match(/^## /gm) ?? []).length - 1)
      }
    })
  }

  it('keeps short texts only for cards without a long-form text', () => {
    for (const lang of SUPPORTED_LANGUAGES)
      for (const id of Object.keys(FEELINGS_TEXTS[lang]?.cards ?? {})) expect(longform(lang, Number(id)), `${lang} ${id}`).toBeNull()
  })

  it('leaves a section of another shape where it is', () => {
    const odd = `## Intro\n\nText.\n\n## ${FEELINGS_LABELS.en.heading('The Fool')}\n\nOnly one paragraph.\n`
    expect(splitFeelings('en', odd)).toEqual({ feelings: null, rest: odd })
    expect(splitFeelings('en', '## Intro\n\nText.')).toEqual({ feelings: null, rest: '## Intro\n\nText.' })
  })
})

describe('reversed keywords', () => {
  it('has three different keywords per card and no two cards with the same set', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      const sets = IDS.map((id) => reversedKeywords(lang, id))
      for (const [id, k] of sets.entries()) {
        expect(k, `${lang} ${id}`).toHaveLength(3)
        expect(new Set(k).size, `${lang} ${id}`).toBe(3)
      }
      expect(new Set(sets.map((k) => [...k].sort().join())).size, lang).toBe(78)
      expect(reversedKeywords(lang, 78)).toEqual([])
    }
  })
})
