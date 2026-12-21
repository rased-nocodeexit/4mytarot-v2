import { describe, expect, it } from 'vitest'
import { englishSections, germanSections } from './fixtures.test-utils'
import { buildHoroscopePrompt } from './prompt'
import { horoscopeFacts } from './sky'
import { isLanguage, parseSections, repeatedSentences, validateSections } from './validate'

const facts = horoscopeFacts('daily', '2026-12-15', 'aries')
const de = germanSections('Widder', 'Dienstag', 12)
const ctx = { locale: 'de' as const, kind: 'daily' as const, facts }

describe('parseSections', () => {
  it('accepts the six sections, also inside a ```json fence', () => {
    expect(parseSections(JSON.stringify(de))).toMatchObject({ ok: true })
    expect(parseSections('```json\n' + JSON.stringify(de) + '\n```')).toMatchObject({ ok: true })
  })

  it('rejects invalid JSON, arrays and missing sections', () => {
    expect(parseSections('{"overview": "x",')).toEqual({ ok: false, error: 'invalid_json' })
    expect(parseSections('[1,2]')).toEqual({ ok: false, error: 'not_an_object' })
    expect(parseSections(JSON.stringify({ ...de, tip: '' }))).toEqual({ ok: false, error: 'missing_tip' })
    expect(parseSections(JSON.stringify({ ...de, love: 3 }))).toEqual({ ok: false, error: 'missing_love' })
  })
})

describe('validateSections', () => {
  it('passes a well-formed German text that reads the sky', () => {
    expect(validateSections(de, ctx)).toEqual([])
    expect(validateSections(englishSections('Aries', 'Tuesday', 12), { ...ctx, locale: 'en' })).toEqual([])
  })

  it('rejects the wrong language', () => {
    expect(validateSections(englishSections('Aries', 'Tuesday', 12), ctx)).toContain('language')
    expect(validateSections(de, { ...ctx, locale: 'en' })).toContain('language')
    expect(isLanguage('Bugün Ay senin için yeni bir kapı açıyor ve bu hafta kendine daha çok zaman ayırabilirsin, çünkü her şey biraz daha yavaş.', 'tr')).toBe(true)
    expect(isLanguage('Hoy la Luna te invita a mirar con calma lo que de verdad te importa y a dar un paso pequeño en esa dirección.', 'es')).toBe(true)
    expect(isLanguage('Hoy la Luna te invita a mirar con calma lo que de verdad te importa y a dar un paso pequeño en esa dirección.', 'it')).toBe(false)
  })

  it('rejects banned phrases: certainty, health, investment, legal, pregnancy, fear', () => {
    const withLove = (love: string) => validateSections({ ...de, love }, ctx)
    expect(withLove(`${de.love} Das wird passieren, ganz egal was du tust.`).some((i) => i.startsWith('banned:'))).toBe(true)
    expect(withLove(`${de.love} Sprich mit deinem Arzt darüber.`)).toContain('banned:Arzt')
    expect(withLove(`${de.love} Ein guter Tag, um Aktien zu kaufen.`)).toContain('banned:Aktie')
    expect(withLove(`${de.love} Vielleicht bist du schwanger.`)).toContain('banned:schwanger')
    expect(validateSections({ ...englishSections('Aries', 'Tuesday', 12), wellbeing: 'A new diet may help you feel lighter, and it is good to rest a bit more today.' }, { ...ctx, locale: 'en' })).toContain('banned:diet')
  })

  it('rejects formal address, markup and wrong lengths', () => {
    expect(validateSections({ ...de, tip: 'Gönnen Sie sich heute eine Pause, die Ihnen guttut.' }, ctx)).toContain('formal_address')
    expect(validateSections({ ...de, tip: '**Pause** machen, das tut dir heute gut.' }, ctx)).toContain('markup')
    expect(validateSections({ ...de, overview: 'Zu kurz.' }, ctx).some((i) => i.startsWith('length_overview'))).toBe(true)
  })

  it('rejects a text that ignores the computed Moon', () => {
    const noFacts = { ...de, overview: de.overview.replace(/der Mond am Dienstag in den Fischen, in deinem 12\. Bereich, /, 'am Dienstag vieles in Bewegung, ') }
    expect(validateSections(noFacts, ctx)).toContain('facts_missing')
  })

  it('rejects sentences copied from the previous day or from another sign', () => {
    expect(validateSections(de, { ...ctx, previous: { ...germanSections('Widder', 'Montag', 11), love: de.love } })).toContain('copied_from_previous')
    expect(validateSections(de, { ...ctx, previous: germanSections('Widder', 'Montag', 11) })).toEqual([])
    expect(validateSections(de, { ...ctx, siblings: [{ ...germanSections('Stier', 'Dienstag', 11), career: de.career }] })).toContain('copied_from_other_sign')
    expect(validateSections({ ...de, money: `${de.money} ${de.money}` }, ctx)).toContain('repeated_sentence')
  })

  it('names the sentences a draft shares with the earlier texts, as they were written', () => {
    const monday = germanSections('Widder', 'Montag', 11)
    const taurus = germanSections('Stier', 'Dienstag', 11)
    const found = repeatedSentences({ ...de, love: monday.love, career: taurus.career }, [monday, null, taurus])
    expect(found).toHaveLength(4)
    expect(found[0]).toBe('In der Liebe kann Widder am Montag spüren, wie gut ein offenes Gespräch tut.')
    expect(found.join(' ')).toContain('als Stier')
    expect(repeatedSentences(de, [monday, taurus])).toEqual([])
    expect(repeatedSentences(de, [null])).toEqual([])
  })
})

describe('buildHoroscopePrompt', () => {
  it('writes the prompt natively in the page language with the computed facts and strict JSON', () => {
    const req = buildHoroscopePrompt({ kind: 'daily', locale: 'de', facts })
    expect(req.json).toBe(true)
    expect(req.system).toMatch(/duzt/)
    expect(req.user).toContain('Schreibe das Tageshoroskop für das Sternzeichen Widder für Dienstag, 15. Dezember 2026.')
    expect(req.user).toContain('- Mond im Wassermann (11. Bereich')
    expect(req.user).toContain('erfinde keine weiteren Himmelsereignisse')
    for (const key of ['overview', 'love', 'career', 'money', 'wellbeing', 'tip']) expect(req.user).toContain(`"${key}":`)
    expect(req.user).not.toMatch(/translate|übersetze/i)
  })

  it('uses the informal address and the right words in every language', () => {
    const marks = { en: /speak to the reader directly as "you"/, fr: /Tu tutoies/, it: /Dai del tu/, es: /Tuteas/, tr: /"sen" diye hitap/ } as const
    for (const [locale, re] of Object.entries(marks) as [keyof typeof marks, RegExp][]) {
      const req = buildHoroscopePrompt({ kind: 'weekly', locale, facts: horoscopeFacts('weekly', '2026-12-14', 'leo') })
      expect(req.system, locale).toMatch(re)
      expect(req.user, locale).toMatch(/\n- /)
    }
  })

  it('passes the previous text so it is not repeated', () => {
    const req = buildHoroscopePrompt({ kind: 'daily', locale: 'en', facts, previous: englishSections('Aries', 'Monday', 11) })
    expect(req.user).toContain("Yesterday's text (do not reuse any sentence or image from it):")
    expect(req.user).toContain('For you as Aries on Monday')
  })

  it('tells the second try what the first draft was rejected for, in the page language', () => {
    const base = { kind: 'daily' as const, facts }
    const plain = buildHoroscopePrompt({ ...base, locale: 'de' }).user
    expect(buildHoroscopePrompt({ ...base, locale: 'de', retry: null }).user).toBe(plain)
    expect(buildHoroscopePrompt({ ...base, locale: 'de', retry: { repeated: [], banned: [], formal: false } }).user).toBe(plain)

    const again = buildHoroscopePrompt({ ...base, locale: 'de', retry: { repeated: ['Du kannst dir heute Zeit nehmen.'], banned: ['Schicksal'], formal: true } }).user
    expect(again).toContain('Dein erster Entwurf wurde abgelehnt')
    expect(again).toContain('"Du kannst dir heute Zeit nehmen."')
    expect(again).toContain('Diese Wörter dürfen nicht vorkommen: Schicksal')
    expect(again).toContain('nie mit „Sie“')
    // The answer format stays the last thing the model reads.
    expect(again.indexOf('Dein erster Entwurf')).toBeLessThan(again.indexOf('Antworte nur mit diesem JSON-Objekt'))

    for (const locale of ['en', 'es', 'fr', 'it', 'tr'] as const) {
      const user = buildHoroscopePrompt({ ...base, locale, retry: { repeated: ['One sentence of six words here.'], banned: [], formal: false } }).user
      expect(user).toContain('"One sentence of six words here."')
      expect(user).not.toContain('Dein erster Entwurf')
    }
  })
})
