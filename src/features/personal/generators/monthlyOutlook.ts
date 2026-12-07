/**
 * Astrological monthly outlook (v1 supabase/functions/generate-monthly-outlook): overview,
 * key dates, challenges, opportunities, advice, plus a per-day energy curve for the
 * heatmap (v1 generateDailyEnergies: random base score shaped by weekday, key dates and the
 * v1 full/new-moon approximation).
 *
 * Stored data (v1 monthly_outlook row): month_start, sun_sign, moon_sign, overview,
 * key_dates [{date, description}], daily_energies [{date, score, symbol, label}],
 * challenges, opportunities, advice.
 */
import { monthKey } from '../period'
import { monthStartFromKey } from './monthlyMessage'
import { LANGUAGE_NAMES, ZODIAC_NAMES_DE, isFatalAiError, personalization } from './sharedA'
import type { Rand } from './sharedB'
import type { AiChat, AiRequest, PersonalGenerator } from './types'

/** v1 MONTH_NAMES (German, used in the prompt and the fallback regardless of language). */
const MONTH_NAMES = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

export interface KeyDate {
  date: string
  description: string
}
export interface DailyEnergy {
  date: string
  score: number
  symbol: 'sun' | 'moon' | 'star' | 'sparkle' | null
  label: string
}
export interface MonthlyOutlookResult {
  overview: string
  keyDates: KeyDate[]
  challenges: string
  opportunities: string
  advice: string
  dailyEnergies: DailyEnergy[]
}

const pad = (n: number) => String(n).padStart(2, '0')

/** v1 generateDailyEnergies (calendar arithmetic in UTC, as the Deno edge runtime did). */
export function generateDailyEnergies(monthStart: string, keyDates: KeyDate[], rand: Rand = Math.random): DailyEnergy[] {
  const [y, m] = monthStart.split('-').map(Number)
  const year = y
  const month = m - 1
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const keyDateDays = new Set<number>()
  keyDates.forEach((kd) => {
    const match = kd.date.match(/(\d+)\./)
    if (match) keyDateDays.add(parseInt(match[1]))
  })
  const out: DailyEnergy[] = []
  for (let day = 1; day <= daysInMonth; day++) {
    const dayOfWeek = new Date(Date.UTC(year, month, day)).getUTCDay()
    let baseScore = 50 + Math.floor(rand() * 30)
    if (dayOfWeek === 0 || dayOfWeek === 6) baseScore -= 10
    if (dayOfWeek === 2 || dayOfWeek === 3 || dayOfWeek === 4) baseScore += 10
    if (keyDateDays.has(day)) baseScore = Math.min(100, baseScore + 20)
    const isFullMoon = day >= 14 && day <= 16
    const isNewMoon = day <= 2 || day >= 28
    let symbol: DailyEnergy['symbol'] = null
    let label = ''
    if (isFullMoon && day === 15) {
      symbol = 'moon'
      label = 'Vollmond'
      baseScore += 15
    } else if (isNewMoon && day === 1) {
      symbol = 'star'
      label = 'Neumond'
    } else if (keyDateDays.has(day)) {
      symbol = 'sparkle'
      label = 'Schlüsseltag'
    } else if (baseScore >= 80) {
      symbol = 'sun'
      label = 'Krafttag'
    }
    out.push({ date: `${year}-${pad(month + 1)}-${pad(day)}`, score: Math.min(100, Math.max(20, baseScore)), symbol, label })
  }
  return out
}

export interface MonthlyOutlookPromptInput {
  sunSign: string | null
  moonSign: string | null
  /** YYYY-MM-01 */
  monthStart: string
  language: string
}

const monthParts = (monthStart: string) => {
  const [y, m] = monthStart.split('-').map(Number)
  return { year: y, monthName: MONTH_NAMES[m - 1] }
}

export function buildMonthlyOutlookPrompt(input: MonthlyOutlookPromptInput): AiRequest {
  const sunSignName = input.sunSign ? ZODIAC_NAMES_DE[input.sunSign] || input.sunSign : null
  const moonSignName = input.moonSign ? ZODIAC_NAMES_DE[input.moonSign] || input.moonSign : null
  const targetLanguage = LANGUAGE_NAMES[input.language] || 'Deutsch'
  const { year, monthName } = monthParts(input.monthStart)
  const person = personalization(sunSignName, moonSignName)

  const prompt = `Create a comprehensive astrological monthly outlook ${person} for ${monthName} ${year}.

IMPORTANT: Write ALL content in ${targetLanguage}. Keep the format labels (ÜBERBLICK:, SCHLÜSSELDATEN:, HERAUSFORDERUNGEN:, CHANCEN:, RATSCHLAG:) unchanged.

This outlook should be in-depth and reveal the energetic focal points of the month.

Respond exactly in this format:
ÜBERBLICK: [A comprehensive overview of the month's energy in 4-5 sentences, in ${targetLanguage}]
SCHLÜSSELDATEN: [3-4 important days in the month with brief significance, Format: "5. ${monthName}: Good day for new beginnings" - each on a new line, in ${targetLanguage}]
HERAUSFORDERUNGEN: [The main challenges of this month in 2-3 sentences, in ${targetLanguage}]
CHANCEN: [The main opportunities in 2-3 sentences, in ${targetLanguage}]
RATSCHLAG: [A wise, practical piece of advice for the entire month in 2-3 sentences, in ${targetLanguage}]`

  return {
    system: `You are an experienced astrologer providing deep monthly insights. Write ALL content values strictly in ${targetLanguage}. Keep ONLY the format labels (ÜBERBLICK:, SCHLÜSSELDATEN:, HERAUSFORDERUNGEN:, CHANCEN:, RATSCHLAG:) unchanged.`,
    user: prompt,
    temperature: 0.8,
  }
}

/** v1 parser; null when ÜBERBLICK or RATSCHLAG is missing (→ fallback). */
export function parseMonthlyOutlook(content: string, monthStart: string, rand: Rand = Math.random): MonthlyOutlookResult | null {
  const { monthName } = monthParts(monthStart)
  const overviewMatch = content.match(/ÜBERBLICK:\s*(.+?)(?=SCHLÜSSELDATEN:|$)/s)
  const keyDatesMatch = content.match(/SCHLÜSSELDATEN:\s*(.+?)(?=HERAUSFORDERUNGEN:|$)/s)
  const challengesMatch = content.match(/HERAUSFORDERUNGEN:\s*(.+?)(?=CHANCEN:|$)/s)
  const opportunitiesMatch = content.match(/CHANCEN:\s*(.+?)(?=RATSCHLAG:|$)/s)
  const adviceMatch = content.match(/RATSCHLAG:\s*(.+?)$/s)
  if (!overviewMatch || !adviceMatch) return null

  const keyDatesText = keyDatesMatch ? keyDatesMatch[1].trim() : ''
  const keyDates: KeyDate[] = keyDatesText
    .split('\n')
    .filter((d) => d.trim())
    .map((line) => {
      const cleaned = line.replace(/^[-•]\s*/, '').trim()
      const colonIndex = cleaned.indexOf(':')
      if (colonIndex > 0) {
        return { date: cleaned.substring(0, colonIndex).trim(), description: cleaned.substring(colonIndex + 1).trim() }
      }
      return { date: '', description: cleaned }
    })
    .filter((kd) => kd.date || kd.description)

  const finalKeyDates =
    keyDates.length > 0
      ? keyDates
      : [
          { date: `1. ${monthName}`, description: 'Neubeginn und frische Energie' },
          { date: `15. ${monthName}`, description: 'Vollmond - Zeit für Reflexion' },
        ]

  return {
    overview: overviewMatch[1].trim(),
    keyDates: finalKeyDates,
    challenges: challengesMatch ? challengesMatch[1].trim() : 'Achte auf Balance zwischen Aktivität und Ruhe.',
    opportunities: opportunitiesMatch ? opportunitiesMatch[1].trim() : 'Neue Verbindungen und Möglichkeiten warten auf dich.',
    advice: adviceMatch[1].trim(),
    dailyEnergies: generateDailyEnergies(monthStart, finalKeyDates, rand),
  }
}

/** v1 fallback (German only in v1). */
export function monthlyOutlookFallback(monthStart: string, rand: Rand = Math.random): MonthlyOutlookResult {
  const { monthName } = monthParts(monthStart)
  const keyDates = [
    { date: `1. ${monthName}`, description: 'Neubeginn und frische Energie für den Monat' },
    { date: `15. ${monthName}`, description: 'Vollmond - ideale Zeit für Reflexion und Loslassen' },
    { date: `28. ${monthName}`, description: 'Guter Tag für wichtige Entscheidungen' },
  ]
  return {
    overview: `Der ${monthName} bringt eine Zeit der Transformation und des inneren Wachstums. Die kosmischen Energien unterstützen dich dabei, alte Muster zu erkennen und neue Wege zu beschreiten. Vertraue auf den natürlichen Fluss der Dinge.`,
    keyDates,
    challenges: 'Geduld und Ausdauer werden diesen Monat besonders gefragt sein. Vermeide überstürzte Entscheidungen.',
    opportunities: 'Neue Verbindungen und kreative Projekte stehen unter einem günstigen Stern. Nutze die Chancen, die sich bieten.',
    advice: 'Nimm dir regelmäßig Zeit für Stille und Reflexion. Die besten Antworten findest du in der Ruhe.',
    dailyEnergies: generateDailyEnergies(monthStart, keyDates, rand),
  }
}

export async function generateMonthlyOutlookText(input: MonthlyOutlookPromptInput, ai: AiChat) {
  try {
    const res = await ai(buildMonthlyOutlookPrompt(input))
    const parsed = parseMonthlyOutlook(res.content, input.monthStart)
    if (parsed) return { ...parsed, model: res.model as string | null }
  } catch (error) {
    if (isFatalAiError(error)) throw error
  }
  return { ...monthlyOutlookFallback(input.monthStart), model: null }
}

export const monthlyOutlook: PersonalGenerator = {
  type: 'monthlyOutlook',
  access: 'premium',
  periodKey: (now) => monthKey(now),
  async generate(input, ai) {
    const sunSign = input.signs.sun
    const moonSign = input.signs.moon
    const monthStart = monthStartFromKey(input.periodKey, input.now)
    const r = await generateMonthlyOutlookText({ sunSign, moonSign, monthStart, language: input.locale }, ai)
    return {
      data: {
        month_start: monthStart,
        sun_sign: sunSign,
        moon_sign: moonSign,
        overview: r.overview,
        key_dates: r.keyDates,
        daily_energies: r.dailyEnergies,
        challenges: r.challenges,
        opportunities: r.opportunities,
        advice: r.advice,
      },
      sunSign,
      moonSign,
      model: r.model,
    }
  },
}
