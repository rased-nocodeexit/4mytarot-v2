import { ObjectId, type Db } from 'mongodb'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildAstroChartPrompt, generateAstroChart, parseAstroChart } from './astroChart'
import { buildDailyHoroscopePrompt, DAILY_FALLBACKS, dailyHoroscope, parseDailyHoroscope } from './dailyHoroscope'
import { buildFusionPrompt, calculateHarmony, dailyTarotAstroFusion, getCardName, getMoonPhase, parseFusion } from './dailyTarotAstroFusion'
import { buildLifeAreaPrompt, lifeAreaHoroscope, parseLifeArea } from './lifeAreaHoroscope'
import { buildMorningImpulsePrompt, MORNING_FALLBACKS, morningImpulse, parseMorningImpulse } from './morningImpulse'
import { AiError, type AiChat, type GenerationInput } from './types'
import { buildWeeklyEnergyPrompt, parseWeeklyEnergy, weeklyEnergy } from './weeklyEnergy'
import { buildWeeklyHoroscopePrompt, parseWeeklyHoroscope, weeklyHoroscope } from './weeklyHoroscope'

// Sunday 29 Nov 2026, 10:00 UTC (11:00 Zurich); ISO week 48, Monday 23 Nov.
const NOW = new Date('2026-11-29T10:00:00Z')

function input(over: Partial<GenerationInput> = {}): GenerationInput {
  return {
    user: {
      _id: new ObjectId(),
      email: 'a@b.c',
      displayName: null,
      preferredLanguage: 'de',
      birth: { date: null, time: null, place: null },
      signOverrides: { sun: null, moon: null, rising: null },
      emailOptIns: { weeklyImpulse: false, monthlyMessage: false, lunarEvents: false, annualReading: false },
      weeklyImpulseTheme: null,
      createdAt: NOW,
    },
    signs: { sun: 'leo', moon: 'pisces', rising: null },
    locale: 'en',
    periodKey: '2026-11-29',
    now: NOW,
    db: {} as Db,
    userId: new ObjectId(),
    ...over,
  }
}

const reply = (content: string): AiChat => async () => ({ content, model: 'test-model' })
const failing = (code: ConstructorParameters<typeof AiError>[0]): AiChat => async () => {
  throw new AiError(code, code)
}

afterEach(() => vi.restoreAllMocks())

describe('period keys', () => {
  it('uses Zurich days and ISO weeks', () => {
    expect(dailyHoroscope.periodKey(NOW, {})).toBe('2026-11-29')
    expect(dailyHoroscope.periodKey(new Date('2026-11-29T23:30:00Z'), {})).toBe('2026-11-30')
    expect(weeklyHoroscope.periodKey(NOW, {})).toBe('2026-W48')
    expect(weeklyEnergy.periodKey(NOW, {})).toBe('2026-W48')
    expect(lifeAreaHoroscope.periodKey(NOW, { lifeArea: 'career' })).toBe('2026-11-29:career')
    expect(morningImpulse.periodKey(NOW, {})).toBe('2026-11-29')
    expect(dailyTarotAstroFusion.periodKey(NOW, {})).toBe('2026-11-29')
  })
})

describe('daily horoscope', () => {
  it('builds the v1 prompt with signs, weekday and language', () => {
    const p = buildDailyHoroscopePrompt('leo', 'pisces', 'fr', NOW)
    expect(p.user).toContain('for a person with Sun in Löwe and Moon in Fische')
    expect(p.user).toContain('(Dimanche)')
    expect(p.user).toContain('Write ALL content in Français')
    expect(p.user).toContain('Core energy: Selbstausdruck')
    expect(p.system).toContain('Français')
    expect(p.maxTokens).toBe(800)
    expect(p.temperature).toBe(0.8)
  })

  it('parses the labelled answer', () => {
    const r = parseDailyHoroscope('THEMA: A\nHERAUSFORDERUNGEN: B\nCHANCEN: C\nRATSCHLAG: D')
    expect(r).toEqual({ theme: 'A', challenges: 'B', opportunities: 'C', advice: 'D' })
    expect(parseDailyHoroscope('nonsense')).toBeNull()
  })

  it('stores v1 columns and falls back on unusable answers', async () => {
    const ok = await dailyHoroscope.generate(input(), reply('THEMA: A\nHERAUSFORDERUNGEN: B\nCHANCEN: C\nRATSCHLAG: D'))
    expect(ok.data).toEqual({ date: '2026-11-29', sun_sign: 'leo', moon_sign: 'pisces', theme: 'A', challenges: 'B', opportunities: 'C', advice: 'D' })
    expect(ok.model).toBe('test-model')
    const fb = await dailyHoroscope.generate(input(), reply('garbage'))
    expect(fb.data.theme).toBe(DAILY_FALLBACKS.en.theme)
    expect(fb.model).toBeNull()
    const gw = await dailyHoroscope.generate(input({ locale: 'tr' }), failing('AI_ERROR'))
    expect(gw.data.theme).toBe(DAILY_FALLBACKS.tr.theme)
  })

  it('propagates rate limit, quota and missing key', async () => {
    for (const code of ['AI_RATE_LIMIT', 'AI_PAYMENT_REQUIRED', 'AI_UNAVAILABLE'] as const) {
      await expect(dailyHoroscope.generate(input(), failing(code))).rejects.toMatchObject({ code })
    }
  })
})

describe('weekly horoscope', () => {
  const answer = 'THEME: Big week\nCHALLENGES: Some\nOPPORTUNITIES: Many\nADVICE: Breathe\nLUCKY_DAYS: Tuesday, Thursday\nFOCUS: Work, Rest'

  it('builds localized labels and week start', () => {
    const p = buildWeeklyHoroscopePrompt('leo', 'pisces', 'es', '2026-11-23')
    expect(p.system).toContain('TEMA:')
    expect(p.system).toContain('DIAS_FAVORABLES:')
    expect(p.system).toContain('"Martes, Jueves"')
    expect(p.user).toContain('- Sun sign: Leo')
    expect(p.user).toContain('- Moon sign: Piscis')
    expect(p.user).toContain('- Week starting: 2026-11-23')
  })

  it('parses sections and lists', () => {
    expect(parseWeeklyHoroscope(answer, 'en')).toEqual({
      theme: 'Big week',
      challenges: 'Some',
      opportunities: 'Many',
      advice: 'Breathe',
      lucky_days: ['Tuesday', 'Thursday'],
      focus_areas: ['Work', 'Rest'],
    })
    const empty = parseWeeklyHoroscope('???', 'it')
    expect(empty.theme).toBe('Ti aspetta una settimana ricca di possibilità.')
    expect(empty.lucky_days).toBeNull()
  })

  it('defaults the sun sign to aries and stores the Monday', async () => {
    const r = await weeklyHoroscope.generate(input({ periodKey: '2026-W48', signs: { sun: null, moon: null, rising: null } }), reply(answer))
    expect(r.data.week_start).toBe('2026-11-23')
    expect(r.data.sun_sign).toBe('aries')
    expect(r.sunSign).toBe('aries')
  })

  it('has no fallback for AI errors (v1)', async () => {
    await expect(weeklyHoroscope.generate(input({ periodKey: '2026-W48' }), failing('AI_ERROR'))).rejects.toBeInstanceOf(AiError)
  })
})

describe('life-area horoscope', () => {
  it('builds the German JSON prompt answering in the locale', () => {
    const p = buildLifeAreaPrompt('leo', 'pisces', 'love', 'it')
    expect(p.json).toBe(true)
    expect(p.user).toContain('Liebe, Beziehungen und Herzensangelegenheiten-Horoskop')
    expect(p.user).toContain('Sternzeichen: leo (Mond in pisces)')
    expect(p.user).toContain('Antworte in Italiano.')
    expect(buildLifeAreaPrompt('leo', null, 'health', 'tr').user).toContain('Antworte in Türkçe.')
  })

  it('parses JSON and rejects malformed answers', () => {
    expect(parseLifeArea('{"theme":"T","current_energy":"E","opportunities":"O","challenges":"C","advice":"A"}')).toEqual({
      theme: 'T',
      current_energy: 'E',
      opportunities: 'O',
      challenges: 'C',
      advice: 'A',
    })
    expect(() => parseLifeArea('not json')).toThrow(AiError)
  })

  it('stores date and area from the period key', async () => {
    const r = await lifeAreaHoroscope.generate(input({ periodKey: '2026-11-29:finance' }), reply('{"theme":"T"}'))
    expect(r.data).toMatchObject({ date: '2026-11-29', life_area: 'finance', sun_sign: 'leo', moon_sign: 'pisces', theme: 'T', advice: null })
  })
})

describe('daily tarot-astro fusion', () => {
  it('names cards, computes moon phase and harmony like v1', () => {
    expect(getCardName(0)).toBe('The Fool')
    expect(getCardName(22)).toBe('Ace of Wands')
    expect(getCardName(77)).toBe('King of Pentacles')
    expect(getMoonPhase(new Date('2000-01-06T18:14:00Z'))).toEqual({ phase: 'new_moon', isNewMoon: true })
    expect(calculateHarmony(5, 'leo', null)).toEqual({ type: 'supportive', score: 75 })
    expect(calculateHarmony(22, 'leo', 'aries')).toEqual({ type: 'identical', score: 100 })
    expect(calculateHarmony(22, 'cancer', null)).toEqual({ type: 'challenging', score: 35 })
  })

  it('builds the localized prompt', () => {
    const p = buildFusionPrompt('de', { cardName: 'The Sun', isReversed: true, sunSign: 'leo', moonSign: null, harmonyType: 'supportive', isNewMoon: true, moonPhase: 'new_moon' })
    expect(p.user).toContain('KARTE: The Sun (umgekehrt)')
    expect(p.user).toContain('MONDZEICHEN: nicht angegeben')
    expect(p.user).toContain('NEUMOND HEUTE: Ja')
    expect(p.user).toContain('die unterstützende Energie')
    expect(p.temperature).toBe(0.8)
  })

  it('parses embedded JSON and rejects garbage', () => {
    expect(parseFusion('Sure! {"fusion_narrative":"N","advice":"A"} bye')).toEqual({ fusion_narrative: 'N', advice: 'A' })
    expect(() => parseFusion('no json')).toThrow(AiError)
  })

  it('stores v1 columns, request signs win over profile signs', async () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.5).mockReturnValueOnce(0.1)
    const r = await dailyTarotAstroFusion.generate(input({ extra: { sunSign: 'aries' } }), reply('{"fusion_narrative":"N","advice":"A"}'))
    expect(r.data).toMatchObject({
      date: '2026-11-29',
      card_id: 39,
      card_reversed: true,
      sun_sign: 'aries',
      moon_sign: 'pisces',
      fusion_narrative: 'N',
      advice: 'A',
    })
    expect(typeof r.data.energy_score).toBe('number')
    expect(typeof r.data.is_new_moon).toBe('boolean')
  })
})

describe('morning impulse', () => {
  it('builds the prompt', () => {
    const p = buildMorningImpulsePrompt(null, 'cancer', 'it', NOW)
    expect(p.user).toContain('for a person with Moon in Krebs for today (domenica)')
    expect(p.user).toContain('Write ALL content in Italiano')
  })

  it('parses and falls back', async () => {
    expect(parseMorningImpulse('BOTSCHAFT: M\nFOKUSWORT: F\nAFFIRMATION: A')).toEqual({ message: 'M', focusWord: 'F', affirmation: 'A' })
    const r = await morningImpulse.generate(input(), reply('BOTSCHAFT: M\nFOKUSWORT: F\nAFFIRMATION: A'))
    expect(r.data).toEqual({ date: '2026-11-29', sun_sign: 'leo', moon_sign: 'pisces', message: 'M', focus_word: 'F', affirmation: 'A' })
    const fb = await morningImpulse.generate(input({ locale: 'es' }), reply('??'))
    expect(fb.data.message).toBe(MORNING_FALLBACKS.es.message)
    expect(fb.model).toBeNull()
    await expect(morningImpulse.generate(input(), failing('AI_UNAVAILABLE'))).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' })
  })
})

describe('weekly energy', () => {
  const answer = [
    'ÜBERBLICK: Strong week',
    'AKTIONSTAGE: - Tuesday: talk\n- Thursday: start',
    'RUHETAGE: Sunday: rest',
    'FOKUSBEREICH: Career',
    'TAGESWERTE: Mo:65:Calm|Tu:80:Active|We:70:Creative|Th:85:Powerful|Fr:75:Social|Sa:60:Relaxed|Su:55:Reflective',
    'TAROTKARTE: The card says hi',
  ].join('\n')

  it('builds the prompt with focus card and element', () => {
    const p = buildWeeklyEnergyPrompt('leo', null, 'en', 19, true)
    expect(p.user).toContain('The Tarot focus card for this week is: Die Sonne (reversed)')
    expect(p.user).toContain('Consider: Fire element: energy, initiative, passion')
    expect(p.user).toContain('for a person with Sun in Löwe.')
  })

  it('parses scores and lists', () => {
    const r = parseWeeklyEnergy(answer, 19, false)!
    expect(r.actionDays).toEqual(['Tuesday: talk', 'Thursday: start'])
    expect(r.restDays).toEqual(['Sunday: rest'])
    expect(r.dailyScores).toHaveLength(7)
    expect(r.dailyScores[3]).toEqual({ day: 'Th', score: 85, label: 'Powerful' })
    expect(r.focusCardMessage).toBe('The card says hi')
    const short = parseWeeklyEnergy('ÜBERBLICK: X\nFOKUSBEREICH: Y\nTAGESWERTE: Mo:999:Hi', 0, false)!
    expect(short.dailyScores[0]).toEqual({ day: 'Mo', score: 65, label: 'Ruhiger Start' })
    expect(parseWeeklyEnergy('nothing', 0, false)).toBeNull()
  })

  it('stores v1 columns; fallback keeps the drawn card', async () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.25).mockReturnValueOnce(0.9)
    const r = await weeklyEnergy.generate(input({ periodKey: '2026-W48' }), reply('garbage'))
    expect(r.model).toBeNull()
    expect(r.data).toMatchObject({ week_start: '2026-11-23', focus_card_id: 19, focus_card_reversed: false, sun_sign: 'leo' })
    expect((r.data.daily_scores as unknown[]).length).toBe(7)
    await expect(weeklyEnergy.generate(input({ periodKey: '2026-W48' }), failing('AI_RATE_LIMIT'))).rejects.toMatchObject({ code: 'AI_RATE_LIMIT' })
  })
})

describe('astro chart', () => {
  const analysis = {
    personalityAnalysis: 'P',
    strengths: [{ title: 'S', description: 'D' }],
    weaknesses: [{ title: 'W', description: 'D', growth: 'G' }],
    careerGuidance: 'C',
    relationshipInsights: 'R',
  }

  it('builds localized prompts', () => {
    const p = buildAstroChartPrompt({ sunSign: 'leo', moonSign: 'pisces', risingSign: null, locale: 'de' })
    expect(p.user).toContain('- Sonnenzeichen: Löwe')
    expect(p.user).toContain('- Mondzeichen: Fische')
    expect(p.user).toContain('- Aszendent: nicht angegeben')
    expect(p.temperature).toBe(0.7)
    const en = buildAstroChartPrompt({ sunSign: 'leo', moonSign: 'pisces', risingSign: 'virgo', locale: 'tr' })
    expect(en.user).toContain('Yükselen Burç: Başak')
  })

  it('parses fenced or plain JSON', () => {
    expect(parseAstroChart('```json\n' + JSON.stringify(analysis) + '\n```')).toEqual(analysis)
    expect(parseAstroChart(JSON.stringify(analysis))).toEqual(analysis)
    expect(() => parseAstroChart('nope')).toThrow(AiError)
  })

  it('returns analysis with model', async () => {
    const r = await generateAstroChart({ sunSign: 'leo', moonSign: 'pisces', risingSign: null, locale: 'en' }, reply(JSON.stringify(analysis)))
    expect(r).toEqual({ analysis: { ...analysis, cached: false }, model: 'test-model' })
  })
})
