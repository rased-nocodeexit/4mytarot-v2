import { ObjectId, type Db } from 'mongodb'
import { describe, expect, it } from 'vitest'
import {
  annualReading,
  annualReadingFallback,
  buildAnnualReadingPrompt,
  drawTwelveCards,
  parseAnnualReading,
} from './annualReading'
import { buildMonthlyMessagePrompt, drawMonthlyCards, monthlyMessage, parseMonthlyMessage } from './monthlyMessage'
import { buildMonthlyOutlookPrompt, generateDailyEnergies, monthlyOutlook, parseMonthlyOutlook } from './monthlyOutlook'
import { buildPersonalSummaryPrompt, parsePersonalSummary, personalSummary, type SummaryInput } from './personalSummary'
import { AiError, type AiChat, type GenerationInput } from './types'
import { buildWeeklyImpulsePrompt, drawWeeklyCard, parseWeeklyImpulse, weeklyImpulse, weeklyImpulseFallback } from './weeklyImpulse'

const NOW = new Date('2026-11-29T10:00:00Z') // Sunday → ISO week 48, Monday 2026-11-23

function input(overrides: Partial<GenerationInput> = {}): GenerationInput {
  return {
    user: {
      _id: new ObjectId(),
      email: 'a@b.c',
      displayName: 'Ana',
      preferredLanguage: 'de',
      birth: { date: null, time: null, place: null },
      signOverrides: { sun: 'leo', moon: 'pisces', rising: null },
      emailOptIns: { weeklyImpulse: true, monthlyMessage: true, lunarEvents: false, annualReading: true },
      weeklyImpulseTheme: 'love',
      createdAt: NOW,
    },
    signs: { sun: 'leo', moon: 'pisces', rising: null },
    locale: 'de',
    periodKey: '',
    now: NOW,
    db: {} as Db,
    userId: new ObjectId(),
    ...overrides,
  }
}

const reply =
  (content: string): AiChat =>
  async () => ({ content, model: 'test-model' })
const failing =
  (code: ConstructorParameters<typeof AiError>[0]): AiChat =>
  async () => {
    throw new AiError(code, code)
  }

describe('weekly impulse', () => {
  it('builds the v1 prompt with theme, signs and localized card name', () => {
    const req = buildWeeklyImpulsePrompt({ cardId: 0, reversed: true, sunSign: 'leo', moonSign: null, theme: 'love', language: 'fr', rand: () => 0 })
    expect(req.user).toContain('"Le Mat" (reversed)')
    expect(req.user).toContain('The focus area is "Liebe & Beziehungen".')
    expect(req.user).toContain('The person has Sun in Löwe.')
    expect(req.user).toContain('Focus on the theme of "Leidenschaft"')
    expect(req.system).toContain('strictly in Français')
    expect(req.temperature).toBe(0.8)
  })

  it('parses BOTSCHAFT / IMPULS and rejects malformed output', () => {
    expect(parseWeeklyImpulse('BOTSCHAFT: Hallo Welt\nIMPULS: Tu es.')).toEqual({ message: 'Hallo Welt', advice: 'Tu es.' })
    expect(parseWeeklyImpulse('just text')).toBeNull()
  })

  it('draws a Major Arcana card', () => {
    const { cardId } = drawWeeklyCard()
    expect(cardId).toBeGreaterThanOrEqual(0)
    expect(cardId).toBeLessThan(22)
    expect(drawWeeklyCard(() => 0.1).reversed).toBe(true)
  })

  it('generates with week key, v1 row fields and theme', async () => {
    const r = await weeklyImpulse.generate(input({ periodKey: weeklyImpulse.periodKey(NOW, {}) }), reply('BOTSCHAFT: M\nIMPULS: A'))
    expect(weeklyImpulse.periodKey(NOW, {})).toBe('2026-W48')
    expect(r.data).toMatchObject({ week_start: '2026-11-23', sun_sign: 'leo', moon_sign: 'pisces', message: 'M', advice: 'A', theme: 'love' })
    expect(r.model).toBe('test-model')
  })

  it('falls back on malformed output / gateway errors, propagates fatal errors', async () => {
    const r = await weeklyImpulse.generate(input({ locale: 'en' }), reply('nonsense'))
    expect(r.model).toBeNull()
    const card = r.data.card_id as number
    expect(r.data.message).toBe(weeklyImpulseFallback(card, r.data.card_reversed as boolean, 'en').message)
    expect((await weeklyImpulse.generate(input(), failing('AI_ERROR'))).model).toBeNull()
    await expect(weeklyImpulse.generate(input(), failing('AI_RATE_LIMIT'))).rejects.toMatchObject({ code: 'AI_RATE_LIMIT' })
    await expect(weeklyImpulse.generate(input(), failing('AI_UNAVAILABLE'))).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' })
  })
})

describe('monthly message', () => {
  it('draws two different cards', () => {
    const seq = [0.5, 0.5, 0.5, 0.9, 0.1, 0.9]
    let i = 0
    const c = drawMonthlyCards(() => seq[i++])
    expect(c.focusCard).toBe(11)
    expect(c.challengeCard).not.toBe(c.focusCard)
    for (let n = 0; n < 50; n++) {
      const d = drawMonthlyCards()
      expect(d.focusCard).not.toBe(d.challengeCard)
    }
  })

  it('builds and parses the v1 format', () => {
    const req = buildMonthlyMessagePrompt({
      focusCard: 1,
      focusReversed: false,
      challengeCard: 16,
      challengeReversed: true,
      sunSign: null,
      moonSign: 'cancer',
      theme: 'general',
      language: 'en',
      rand: () => 0.99,
    })
    expect(req.user).toContain('Focus card: "The Magician" (upright)')
    expect(req.user).toContain('Challenge card: "The Tower" (reversed)')
    expect(req.user).toContain('The person has Moon in Krebs.')
    expect(req.user).toContain('Include the theme of "Transformation"')
    expect(req.user).not.toContain('The focus area')
    expect(parseMonthlyMessage('BOTSCHAFT: a\nFOKUS_IMPULS: b\nHERAUSFORDERUNGS_IMPULS: c')).toEqual({ message: 'a', focusAdvice: 'b', challengeAdvice: 'c' })
    expect(parseMonthlyMessage('BOTSCHAFT: a\nFOKUS_IMPULS: b')).toBeNull()
  })

  it('stores the v1 row with month_start', async () => {
    const r = await monthlyMessage.generate(input({ periodKey: '2026-11' }), reply('BOTSCHAFT: a\nFOKUS_IMPULS: b\nHERAUSFORDERUNGS_IMPULS: c'))
    expect(monthlyMessage.periodKey(NOW, {})).toBe('2026-11')
    expect(r.data).toMatchObject({ month_start: '2026-11-01', message: 'a', focus_advice: 'b', challenge_advice: 'c', theme: 'love' })
    expect(r.data.focus_card_id).not.toBe(r.data.challenge_card_id)
    const fb = await monthlyMessage.generate(input({ periodKey: '2026-11', locale: 'tr' }), reply(''))
    expect(fb.model).toBeNull()
    expect(String(fb.data.message)).toContain('enerjisi bu ay odak noktan')
    await expect(monthlyMessage.generate(input(), failing('AI_PAYMENT_REQUIRED'))).rejects.toBeInstanceOf(AiError)
  })
})

describe('monthly outlook', () => {
  const answer = `ÜBERBLICK: Ein starker Monat.
SCHLÜSSELDATEN:
- 5. November: Neubeginn
- 12. November: Klarheit
HERAUSFORDERUNGEN: Geduld.
CHANCEN: Begegnungen.
RATSCHLAG: Ruhe.`

  it('builds the prompt for the month of the period', () => {
    const req = buildMonthlyOutlookPrompt({ sunSign: 'aries', moonSign: 'leo', monthStart: '2026-11-01', language: 'it' })
    expect(req.user).toContain('for a person with Sun in Widder and Moon in Löwe for November 2026')
    expect(req.user).toContain('Format: "5. November: Good day for new beginnings"')
    expect(req.system).toContain('strictly in Italiano')
  })

  it('parses key dates and builds one energy per day', () => {
    const r = parseMonthlyOutlook(answer, '2026-11-01', () => 0)!
    expect(r.keyDates).toEqual([
      { date: '5. November', description: 'Neubeginn' },
      { date: '12. November', description: 'Klarheit' },
    ])
    expect(r.dailyEnergies).toHaveLength(30)
    expect(r.dailyEnergies[0].date).toBe('2026-11-01')
    expect(r.dailyEnergies[14]).toMatchObject({ symbol: 'moon', label: 'Vollmond' })
    expect(r.dailyEnergies[4]).toMatchObject({ symbol: 'sparkle', label: 'Schlüsseltag' })
    expect(parseMonthlyOutlook('ÜBERBLICK: nur das', '2026-11-01')).toBeNull()
  })

  it('clamps energy scores to 20..100', () => {
    for (const e of generateDailyEnergies('2026-02-01', [{ date: '3. Februar', description: 'x' }])) {
      expect(e.score).toBeGreaterThanOrEqual(20)
      expect(e.score).toBeLessThanOrEqual(100)
    }
    expect(generateDailyEnergies('2028-02-01', [])).toHaveLength(29)
  })

  it('stores the v1 row and uses the fallback on malformed output', async () => {
    const r = await monthlyOutlook.generate(input({ periodKey: '2026-11' }), reply(answer))
    expect(r.data).toMatchObject({ month_start: '2026-11-01', overview: 'Ein starker Monat.', advice: 'Ruhe.', challenges: 'Geduld.' })
    expect((r.data.key_dates as unknown[]).length).toBe(2)
    const fb = await monthlyOutlook.generate(input({ periodKey: '2026-11' }), reply('???'))
    expect(fb.model).toBeNull()
    expect(fb.data.overview).toContain('Der November bringt')
    await expect(monthlyOutlook.generate(input({ periodKey: '2026-11' }), failing('AI_RATE_LIMIT'))).rejects.toMatchObject({ code: 'AI_RATE_LIMIT' })
  })
})

describe('annual reading', () => {
  it('draws 12 unique Major Arcana, one per month', () => {
    for (let n = 0; n < 20; n++) {
      const cards = drawTwelveCards()
      expect(cards.map((c) => c.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
      const ids = cards.map((c) => c.card_id)
      expect(new Set(ids).size).toBe(12)
      ids.forEach((id) => expect(id).toBeGreaterThanOrEqual(0))
      ids.forEach((id) => expect(id).toBeLessThanOrEqual(21))
    }
  })

  const cards = drawTwelveCards(() => 0)

  it('builds the per-language prompt', () => {
    const de = buildAnnualReadingPrompt({ cards, sunSign: 'leo', moonSign: 'pisces', year: 2026, language: 'de' })
    expect(de.system).toContain('auf Deutsch')
    expect(de.user).toContain('Erstelle eine umfassende Jahreslegung für 2026')
    expect(de.user).toContain('Der Nutzer ist ein Löwe (Sonne) mit Fische-Mond.')
    expect(de.user).toContain('- Januar: Der Narr (umgekehrt)')
    expect(de.user).toContain('MAERZ_IMPULS: [Impuls für März]')
    const tr = buildAnnualReadingPrompt({ cards, sunSign: null, moonSign: null, year: 2026, language: 'tr' })
    expect(tr.user).toContain('OCAK_ITKI')
    expect(tr.user).not.toContain('{personalization}')
  })

  it('parses labels and fills missing sections', () => {
    const content = 'JANUARY_IMPULSE: Start.\nFEBRUARY_IMPULSE: Grow.\nYEAR_THEME: Courage.\nYEAR_ADVICE: Breathe.'
    const r = parseAnnualReading(content, cards, 2026, 'en')
    expect(r.messages).toHaveLength(12)
    expect(r.messages[0]).toEqual({ month: 1, impulse: 'Start.' })
    expect(r.messages[2].impulse).toBe('The energy of The High Priestess accompanies you this month.')
    expect(r.overallTheme).toBe('Courage.')
    expect(r.overallAdvice).toBe('Breathe.')
    expect(annualReadingFallback(cards, 2027, 'es').overallTheme).toContain('2027')
  })

  it('stores the v1 row; offline fallback on gateway error; access yearly', async () => {
    expect(annualReading.access).toBe('yearly')
    expect(annualReading.periodKey(NOW, {})).toBe('2026')
    const r = await annualReading.generate(input({ periodKey: '2026' }), reply('JANUAR_IMPULS: x'))
    expect(r.data).toMatchObject({ year: 2026, sun_sign: 'leo', moon_sign: 'pisces' })
    expect((r.data.cards as unknown[]).length).toBe(12)
    expect((r.data.messages as { impulse: string }[])[0].impulse).toBe('x')
    const fb = await annualReading.generate(input({ periodKey: '2026' }), failing('AI_ERROR'))
    expect(fb.model).toBeNull()
    expect((fb.data.messages as { impulse: string }[])[0].impulse).toContain('begleitet dich im Januar')
    await expect(annualReading.generate(input(), failing('AI_UNAVAILABLE'))).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' })
  })
})

describe('personal summary', () => {
  const summaryData: SummaryInput = {
    sunSign: 'leo',
    moonSign: null,
    personalityAnalysis: 'x'.repeat(800),
    strengths: ['Mut', 'Wärme'],
    recentCards: [{ cardId: 0, name: 'Der Narr', count: 3 }],
    dominantSuit: 'cups',
    morningMessage: null,
    weeklyOverview: null,
    monthlyOverview: 'Monat',
    dailyTheme: 'Heute',
    annualTheme: null,
    totalReadings: 4,
  }

  it('builds the v1 context sections', () => {
    const req = buildPersonalSummaryPrompt(summaryData, 'es')
    expect(req.system).toContain('IMPORTANT: Respond in Spanish.')
    expect(req.user).toContain('Astrological Profile: Sun Sign: leo, Moon Sign: unknown')
    expect(req.user).toContain(`Personality Analysis: ${'x'.repeat(500)}\n`)
    expect(req.user).toContain('Most Frequent Tarot Cards: Der Narr (appeared 3x)')
    expect(req.user).toContain('Dominant Card Energy: cups (Cups - emotions')
    expect(req.user).toContain('Total Readings Completed: 4')
    expect(req.user).not.toContain('Morning Impulse')
    expect(req.temperature).toBe(0.7)
  })

  it('parses fenced, truncated and nested JSON', () => {
    expect(parsePersonalSummary('```json\n{"narrative":"N","focusPoints":["a"],"reflectionQuestion":"Q?"}\n```')).toEqual({
      narrative: 'N',
      focusPoints: ['a'],
      reflectionQuestion: 'Q?',
    })
    expect(parsePersonalSummary('{"narrative":"Long text","focusPoints":["a","b"')?.focusPoints).toEqual(['a', 'b'])
    expect(parsePersonalSummary(JSON.stringify({ narrative: JSON.stringify({ narrative: 'inner', focusPoints: ['z'] }) }))).toMatchObject({
      narrative: 'inner',
      focusPoints: ['z'],
    })
    expect(parsePersonalSummary('no json here')).toBeNull()
    expect(parsePersonalSummary('{"narrative":""}')).toBeNull()
  })

  it('requires valid summaryData and errors on unparseable answers (no fallback in v1)', async () => {
    expect(personalSummary.extra!.safeParse({ summaryData }).success).toBe(true)
    expect(personalSummary.extra!.safeParse({}).success).toBe(false)
    expect(personalSummary.periodKey(NOW, {})).toBe('2026-11-29')
    const r = await personalSummary.generate(input({ extra: { summaryData } }), reply('{"narrative":"N","focusPoints":[],"reflectionQuestion":"Q"}'))
    expect(r.data).toEqual({ narrative: 'N', focusPoints: [], reflectionQuestion: 'Q' })
    await expect(personalSummary.generate(input({ extra: { summaryData } }), reply('garbage'))).rejects.toMatchObject({ code: 'AI_PARSE_ERROR' })
    await expect(personalSummary.generate(input({ extra: { summaryData } }), failing('AI_RATE_LIMIT'))).rejects.toMatchObject({ code: 'AI_RATE_LIMIT' })
  })
})
