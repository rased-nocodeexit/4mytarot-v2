import { describe, expect, it } from 'vitest'
import { SUPPORTED_LANGUAGES, type Language } from '@core/i18n/types'
import { TAROT_YES_NO, type YesNo } from '@core/data/tarotYesNo'
import { YES_NO_REASONS, yesNoReason } from '.'

/** The answer word each reason names (as its own word: "Ja", "sì", "peut-être", "Evet'i" …). */
const ANSWER_WORD: Record<Language, Record<YesNo, string>> = {
  de: { yes: 'ja', no: 'nein', maybe: 'vielleicht' },
  en: { yes: 'yes', no: 'no', maybe: 'maybe' },
  es: { yes: 'sí', no: 'no', maybe: 'quizás' },
  it: { yes: 'sì', no: 'no', maybe: 'forse' },
  fr: { yes: 'oui', no: 'non', maybe: 'peut-être' },
  tr: { yes: 'evet', no: 'hayır', maybe: 'belki' },
}
/** A word on its own; Turkish suffixes after an apostrophe or directly attached are fine. */
const hasWord = (lang: Language, text: string, word: string) =>
  new RegExp(`(^|[^\\p{L}])${word}${lang === 'tr' ? '' : '(?![\\p{L}])'}`, 'iu').test(text.toLocaleLowerCase(lang))

describe('yes/no reasons', () => {
  for (const lang of SUPPORTED_LANGUAGES) {
    const reasons = YES_NO_REASONS[lang]

    it(`${lang}: one reason for each of the 78 cards`, () => {
      expect(reasons).toHaveLength(78)
      expect(TAROT_YES_NO).toHaveLength(78)
      for (let id = 0; id < 78; id++) expect(yesNoReason(lang, id).trim(), `card ${id}`).not.toBe('')
    })

    it(`${lang}: every reason is unique`, () => {
      const seen = new Map<string, number>()
      const dupes = reasons.flatMap((r, id) => {
        const key = r.trim().toLowerCase()
        const first = seen.get(key)
        seen.set(key, id)
        return first === undefined ? [] : [`${first} = ${id}`]
      })
      expect(dupes).toEqual([])
    })

    it(`${lang}: no placeholders, stray markup or template leftovers, one or two sentences`, () => {
      const bad = reasons.filter((r) => /[{}<>]|\$|\bundefined\b|\bnull\b|TODO|\s{2}/.test(r) || r !== r.trim())
      expect(bad).toEqual([])
      for (const [id, r] of reasons.entries()) {
        expect(r.length, `card ${id}`).toBeLessThanOrEqual(220)
        expect(r, `card ${id}`).toMatch(/[.!?]$/)
      }
    })

    it(`${lang}: each reason names the card's own answer (TAROT_YES_NO)`, () => {
      const wrong = reasons.flatMap((r, id) => (hasWord(lang, r, ANSWER_WORD[lang][TAROT_YES_NO[id]]) ? [] : [`${id} (${TAROT_YES_NO[id]}): ${r}`]))
      expect(wrong).toEqual([])
    })
  }

  it('uses the client’s wording for the Wheel of Fortune in German', () => {
    expect(yesNoReason('de', 10)).toBe(
      'Diese Karte steht für Veränderung. Als symbolisches Ja lädt sie dich ein, nach einer Möglichkeit zu suchen, die sich gerade öffnet.',
    )
    // The Lovers no longer share the generic yes text.
    expect(yesNoReason('de', 6)).not.toMatch(/Energie der Karte unterstützt/)
  })
})
