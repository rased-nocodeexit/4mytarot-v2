/**
 * Personal summary / AI synthesis (v1 supabase/functions/generate-personal-summary). The
 * client aggregates the user's other insights (card statistics, astro chart, morning
 * impulse, weekly energy, monthly outlook, daily horoscope, annual theme) and sends them as
 * `summaryData`; the AI weaves them into one narrative, three focus points and a reflection
 * question.
 *
 * v1 kept no table: the synthesis lived in component state and was regenerated on demand.
 * v2 stores it once per Zurich day (periodKey YYYY-MM-DD), since its inputs (morning
 * impulse, daily horoscope) change daily.
 *
 * Stored data (v1 response body): narrative, focusPoints string[], reflectionQuestion.
 * There is no v1 fallback text: no AI / unparseable answer → error (v1 PARSE_ERROR).
 */
import { z } from 'zod'
import { dayKey } from '../period'
import { AiError, type AiChat, type AiRequest, type PersonalGenerator } from './types'

const text = (max: number) => z.string().max(max).nullable()

/** v1 SummaryInput (request body `summaryData`). */
export const summaryInputSchema = z.object({
  sunSign: text(40),
  moonSign: text(40),
  personalityAnalysis: text(20000),
  strengths: z.array(z.string().max(300)).max(20),
  recentCards: z
    .array(z.object({ cardId: z.number().int().min(0).max(77), name: z.string().max(120), count: z.number().int().min(0) }))
    .max(10),
  dominantSuit: text(20),
  morningMessage: text(5000),
  weeklyOverview: text(5000),
  monthlyOverview: text(5000),
  dailyTheme: text(5000),
  annualTheme: text(5000),
  totalReadings: z.number().int().min(0),
})
export type SummaryInput = z.infer<typeof summaryInputSchema>

/** POST /api/personal/personal-summary body extras: `{ summaryData }` (v1 body minus language). */
export const personalSummaryExtra = z.object({ summaryData: summaryInputSchema })

const LANGUAGE_MAP: Record<string, string> = {
  de: 'German',
  en: 'English',
  es: 'Spanish',
  it: 'Italian',
  fr: 'French',
  tr: 'Turkish',
}

const SUIT_MEANINGS: Record<string, string> = {
  major: 'Major Arcana - significant life themes and spiritual lessons',
  wands: 'Wands - creativity, passion, action, and ambition',
  cups: 'Cups - emotions, relationships, intuition, and love',
  swords: 'Swords - thoughts, communication, truth, and challenges',
  pentacles: 'Pentacles - material world, career, finances, and health',
}

export function buildPersonalSummaryPrompt(summaryData: SummaryInput, language: string): AiRequest {
  const targetLanguage = LANGUAGE_MAP[language] || 'German'
  const parts: string[] = []
  if (summaryData.sunSign || summaryData.moonSign) {
    parts.push(`Astrological Profile: Sun Sign: ${summaryData.sunSign || 'unknown'}, Moon Sign: ${summaryData.moonSign || 'unknown'}`)
  }
  if (summaryData.personalityAnalysis) parts.push(`Personality Analysis: ${summaryData.personalityAnalysis.slice(0, 500)}`)
  if (summaryData.strengths.length > 0) parts.push(`Key Strengths: ${summaryData.strengths.join(', ')}`)
  if (summaryData.recentCards.length > 0) {
    parts.push(`Most Frequent Tarot Cards: ${summaryData.recentCards.map((c) => `${c.name} (appeared ${c.count}x)`).join(', ')}`)
  }
  if (summaryData.dominantSuit) {
    parts.push(`Dominant Card Energy: ${summaryData.dominantSuit} (${SUIT_MEANINGS[summaryData.dominantSuit] || 'general energy'})`)
  }
  if (summaryData.dailyTheme) parts.push(`Today's Theme: ${summaryData.dailyTheme}`)
  if (summaryData.morningMessage) parts.push(`Morning Impulse: ${summaryData.morningMessage.slice(0, 200)}`)
  if (summaryData.weeklyOverview) parts.push(`Weekly Energy: ${summaryData.weeklyOverview.slice(0, 300)}`)
  if (summaryData.monthlyOverview) parts.push(`Monthly Outlook: ${summaryData.monthlyOverview.slice(0, 300)}`)
  if (summaryData.annualTheme) parts.push(`Annual Theme: ${summaryData.annualTheme}`)
  parts.push(`Total Readings Completed: ${summaryData.totalReadings}`)

  const system = `You are a spiritual guide who creates personalized synthesis messages combining Tarot and Astrology insights. Your tone is warm, insightful, and empowering. You speak directly to the person using "you" (du in German). You never make predictions but offer reflective guidance.

Create a personal summary that:
1. Weaves together the astrological profile with the tarot patterns
2. Identifies themes and patterns across the different time frames (daily, weekly, monthly)
3. Offers 3 concrete focus points for the coming period
4. Ends with a thought-provoking reflection question

IMPORTANT: Respond in ${targetLanguage}.

Output as JSON with this structure:
{
  "narrative": "2-3 paragraphs synthesizing all insights (150-250 words)",
  "focusPoints": ["Focus point 1", "Focus point 2", "Focus point 3"],
  "reflectionQuestion": "A meaningful question for self-reflection"
}`

  const user = `Here is the collected spiritual data for this person:

${parts.join('\n\n')}

Please create a personalized synthesis that connects these insights into a cohesive message. Focus on the patterns and themes that emerge across different sources. The synthesis should feel personal and directly relevant to this individual's journey.`

  return { system, user, temperature: 0.7 }
}

/** Closes unterminated strings/arrays/objects of a truncated JSON answer (v1 recovery). */
function repairTruncatedJson(partial: string): string {
  let openBraces = 0
  let openBrackets = 0
  let inString = false
  let escape = false
  for (const ch of partial) {
    if (escape) {
      escape = false
      continue
    }
    if (ch === '\\') {
      escape = true
      continue
    }
    if (ch === '"') {
      inString = !inString
      continue
    }
    if (inString) continue
    if (ch === '{') openBraces++
    else if (ch === '}') openBraces--
    else if (ch === '[') openBrackets++
    else if (ch === ']') openBrackets--
  }
  let out = partial
  if (inString) out += '"'
  for (let i = 0; i < openBrackets; i++) out += ']'
  for (let i = 0; i < openBraces; i++) out += '}'
  return out
}

export interface PersonalSynthesis {
  narrative: string
  focusPoints: string[]
  reflectionQuestion: string
}

/**
 * v1 parser (edge function + the hook's "narrative looks like JSON" guard). Returns null
 * when nothing usable came back (v1 answered PARSE_ERROR).
 */
export function parsePersonalSummary(content: string): PersonalSynthesis | null {
  if (!content) return null
  const stripped = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim()
  const jsonMatch = stripped.match(/\{[\s\S]*\}/) ?? (stripped.startsWith('{') ? [stripped] : null)
  if (!jsonMatch) return null
  let result: Record<string, unknown>
  try {
    result = JSON.parse(jsonMatch[0]) as Record<string, unknown>
  } catch {
    try {
      result = JSON.parse(repairTruncatedJson(jsonMatch[0])) as Record<string, unknown>
    } catch {
      return null
    }
  }
  let narrative = String(result.narrative || '')
  let focusPoints = Array.isArray(result.focusPoints) ? result.focusPoints.map(String) : []
  let reflectionQuestion = String(result.reflectionQuestion || '')
  // v1 usePersonalSummary: the narrative itself was sometimes a JSON document.
  if (narrative.trimStart().startsWith('{')) {
    try {
      const inner = JSON.parse(narrative.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim()) as Record<string, unknown>
      if (inner.narrative) narrative = String(inner.narrative)
      if (Array.isArray(inner.focusPoints)) focusPoints = inner.focusPoints.map(String)
      if (inner.reflectionQuestion) reflectionQuestion = String(inner.reflectionQuestion)
    } catch {
      // leave as-is
    }
  }
  if (!narrative) return null
  return { narrative, focusPoints, reflectionQuestion }
}

export const personalSummary: PersonalGenerator = {
  type: 'personalSummary',
  access: 'premium',
  periodKey: (now) => dayKey(now),
  extra: personalSummaryExtra,
  async generate(input, ai: AiChat) {
    const parsedExtra = personalSummaryExtra.safeParse(input.extra ?? {})
    if (!parsedExtra.success) throw new AiError('AI_PARSE_ERROR', 'summaryData is required for the personal summary.')
    const res = await ai(buildPersonalSummaryPrompt(parsedExtra.data.summaryData, input.locale))
    const synthesis = parsePersonalSummary(res.content)
    if (!synthesis) throw new AiError('AI_PARSE_ERROR', 'AI response could not be parsed. Please try again.')
    return {
      data: { ...synthesis },
      sunSign: input.signs.sun,
      moonSign: input.signs.moon,
      model: res.model,
    }
  },
}
