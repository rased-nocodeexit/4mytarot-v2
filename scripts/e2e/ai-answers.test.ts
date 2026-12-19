import { describe, expect, it } from 'vitest'
import { buildAnnualReadingPrompt, drawTwelveCards, parseAnnualReading } from '@/features/personal/generators/annualReading'
import { buildAstroChartPrompt, parseAstroChart } from '@/features/personal/generators/astroChart'
import { buildDailyHoroscopePrompt, DAILY_FALLBACKS, parseDailyHoroscope } from '@/features/personal/generators/dailyHoroscope'
import { buildFusionPrompt, parseFusion } from '@/features/personal/generators/dailyTarotAstroFusion'
import { buildLifeAreaPrompt, parseLifeArea } from '@/features/personal/generators/lifeAreaHoroscope'
import { buildMonthlyMessagePrompt, parseMonthlyMessage } from '@/features/personal/generators/monthlyMessage'
import { buildMonthlyOutlookPrompt, parseMonthlyOutlook } from '@/features/personal/generators/monthlyOutlook'
import { buildMorningImpulsePrompt, parseMorningImpulse } from '@/features/personal/generators/morningImpulse'
import { buildPersonalSummaryPrompt, parsePersonalSummary } from '@/features/personal/generators/personalSummary'
import type { AiRequest } from '@/features/personal/generators/types'
import { buildWeeklyEnergyPrompt, parseWeeklyEnergy } from '@/features/personal/generators/weeklyEnergy'
import { buildWeeklyHoroscopePrompt, parseWeeklyHoroscope } from '@/features/personal/generators/weeklyHoroscope'
import { buildWeeklyImpulsePrompt, parseWeeklyImpulse } from '@/features/personal/generators/weeklyImpulse'
import { buildInterpretationPrompt } from '@/features/reading/interpretationPrompt'
import { parseAiInterpretation } from '@/features/reading/interpretationRules'
import { LAYOUTS } from '@/features/reading/logic'
import { answerFor, detectLang, firstSentence } from './ai-answers.mjs'

/**
 * The local AI stand-in (mocks.mjs → ai-answers.mjs) must answer every prompt the server builds
 * in a form its parser accepts and in the language asked for, so end-to-end runs and app
 * previews show generated texts instead of fallbacks.
 */
const LANGS = ['de', 'en', 'es', 'fr', 'it', 'tr'] as const
const NOW = new Date('2026-12-18T10:00:00Z')
const ask = (req: AiRequest | { system: string; user: string }) => answerFor(req.system ?? '', req.user) as string

describe.each(LANGS)('AI stand-in in %s', (lang) => {
  const first = firstSentence(lang) as string

  it('answers the reading interpretation with every position, in order', () => {
    for (const layout of ['basic', 'celticCross10'] as const) {
      const positions = LAYOUTS[layout].positions
      const prompt = buildInterpretationPrompt({
        locale: lang,
        topic: 'love',
        subtopic: 'existing',
        spreadName: 'Spread',
        question: null,
        cards: positions.map((position, i) => ({
          position,
          positionLabel: `Label ${i}`,
          positionMeaning: 'Meaning',
          name: `Card ${i}`,
          reversed: i % 2 === 1,
          keywords: ['a'],
          meaning: 'm',
          topicContext: 't',
        })),
      })
      expect(detectLang(prompt.system + prompt.user)).toBe(lang)
      const parsed = parseAiInterpretation(ask(prompt), positions)
      expect(parsed.ok, layout).toBe(true)
      if (parsed.ok) expect(parsed.synthesis.length).toBeGreaterThan(200)
    }
  })

  it('answers the personal texts in their formats', () => {
    const morning = parseMorningImpulse(ask(buildMorningImpulsePrompt('leo', 'pisces', lang, NOW)))
    expect(morning?.message.startsWith(first)).toBe(true)

    const daily = parseDailyHoroscope(ask(buildDailyHoroscopePrompt('leo', 'pisces', lang, NOW)))
    expect(daily?.theme).toBe(first)
    expect(daily?.theme).not.toBe(DAILY_FALLBACKS[lang].theme)

    const weekly = parseWeeklyHoroscope(ask(buildWeeklyHoroscopePrompt('leo', 'pisces', lang, '2026-12-14')), lang)
    expect(weekly.theme.startsWith(first)).toBe(true)
    expect(weekly.lucky_days?.length).toBe(2)
    expect(weekly.focus_areas?.length).toBe(2)

    expect(parseLifeArea(ask(buildLifeAreaPrompt('leo', 'pisces', 'love', lang))).theme).toBe(first)
    expect(parseFusion(ask(buildFusionPrompt(lang, { cardName: 'The Sun', isReversed: false, sunSign: 'leo', moonSign: null, harmonyType: 'supportive', isNewMoon: false, moonPhase: 'full_moon' }))).fusion_narrative.startsWith(first)).toBe(true)

    const energy = parseWeeklyEnergy(ask(buildWeeklyEnergyPrompt('leo', null, lang, 19, false)), 19, false, lang)
    expect(energy?.overview.startsWith(first)).toBe(true)
    expect(energy?.dailyScores.map((d) => d.score)).toEqual([62, 78, 70, 86, 74, 58, 52])

    expect(parseWeeklyImpulse(ask(buildWeeklyImpulsePrompt({ cardId: 0, reversed: false, sunSign: 'leo', moonSign: null, theme: 'love', language: lang, rand: () => 0 })))).not.toBeNull()
    expect(
      parseMonthlyMessage(ask(buildMonthlyMessagePrompt({ focusCard: 1, focusReversed: false, challengeCard: 16, challengeReversed: true, sunSign: null, moonSign: 'cancer', theme: 'general', language: lang, rand: () => 0 }))),
    ).not.toBeNull()
    const outlook = parseMonthlyOutlook(ask(buildMonthlyOutlookPrompt({ sunSign: 'aries', moonSign: 'leo', monthStart: '2027-01-01', language: lang })), '2027-01-01', () => 0)
    expect(outlook?.overview.startsWith(first)).toBe(true)
    expect(outlook?.keyDates.length).toBe(3)

    const cards = drawTwelveCards(() => 0)
    const annual = parseAnnualReading(ask(buildAnnualReadingPrompt({ cards, sunSign: 'leo', moonSign: 'pisces', year: 2027, language: lang })), cards, 2027, lang)
    expect(annual.messages[0].impulse.startsWith(first)).toBe(true)
    expect(annual.messages[11].impulse.length).toBeGreaterThan(60)

    const summary = parsePersonalSummary(
      ask(
        buildPersonalSummaryPrompt(
          { sunSign: 'leo', moonSign: null, personalityAnalysis: 'x', strengths: [], recentCards: [], dominantSuit: null, morningMessage: null, weeklyOverview: null, monthlyOverview: null, dailyTheme: null, annualTheme: null, totalReadings: 0 },
          lang,
        ),
      ),
    )
    expect(summary?.narrative.startsWith(first)).toBe(true)
    expect(summary?.focusPoints.length).toBe(3)

    const chart = parseAstroChart(ask(buildAstroChartPrompt({ sunSign: 'leo', moonSign: 'pisces', risingSign: null, locale: lang })))
    expect(chart.personalityAnalysis.startsWith(first)).toBe(true)
    expect(chart.strengths.length).toBe(5)
    expect(chart.weaknesses.length).toBe(3)
  })
})
