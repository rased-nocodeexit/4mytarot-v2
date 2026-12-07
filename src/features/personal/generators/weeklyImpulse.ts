/**
 * Weekly tarot impulse (v1 supabase/functions/generate-weekly-impulse). One Major Arcana
 * card per ISO week (30 % reversed), an AI message + action impulse shaped by the user's
 * chosen impulse theme and the elements of their sun/moon sign.
 *
 * Stored data (v1 weekly_impulses row): week_start, sun_sign, moon_sign, card_id,
 * card_reversed, message, advice, theme.
 */
import { isoWeekKey, mondayOfIsoWeek, weekStartKey } from '../period'
import { LANGUAGE_NAMES, SIGN_ELEMENTS, ZODIAC_NAMES_DE, isFatalAiError } from './sharedA'
import { majorName, personPersonalization, type Rand } from './sharedB'
import type { AiChat, AiRequest, PersonalGenerator } from './types'

/** Element-based impulse themes (v1 ELEMENT_THEMES). */
const ELEMENT_THEMES: Record<string, string[]> = {
  fire: ['Leidenschaft', 'Mut', 'Initiative', 'Kreativität', 'Energie'],
  earth: ['Stabilität', 'Geduld', 'Praktisches', 'Sicherheit', 'Wachstum'],
  air: ['Kommunikation', 'Ideen', 'Austausch', 'Lernen', 'Flexibilität'],
  water: ['Intuition', 'Gefühle', 'Heilung', 'Mitgefühl', 'Tiefe'],
}

/** Theme-specific focus areas (v1 THEME_FOCUS of generate-weekly-impulse). */
export const WEEKLY_THEME_FOCUS: Record<string, { de: string; keywords: string[] }> = {
  general: { de: 'allgemein', keywords: ['Selbstreflexion', 'Lebensweg', 'inneres Wachstum', 'Balance'] },
  love: {
    de: 'Liebe & Beziehungen',
    keywords: ['Partnerschaft', 'Herzensangelegenheiten', 'Selbstliebe', 'emotionale Verbindung', 'Romantik'],
  },
  career: {
    de: 'Beruf & Erfolg',
    keywords: ['Karriere', 'berufliche Entwicklung', 'Erfolg', 'Projekte', 'Zielerreichung'],
  },
  spirituality: {
    de: 'Spiritualität',
    keywords: ['spirituelles Wachstum', 'innere Weisheit', 'Meditation', 'höheres Selbst', 'Erleuchtung'],
  },
}

export interface WeeklyImpulsePromptInput {
  cardId: number
  reversed: boolean
  sunSign: string | null
  moonSign: string | null
  theme: string
  language: string
  rand?: Rand
}

/** v1 card draw: any of the 22 Major Arcana, 30 % reversed. */
export function drawWeeklyCard(rand: Rand = Math.random) {
  const cardId = Math.floor(rand() * 22)
  const reversed = rand() < 0.3
  return { cardId, reversed }
}

export function buildWeeklyImpulsePrompt(input: WeeklyImpulsePromptInput): AiRequest {
  const rand = input.rand ?? Math.random
  const themeConfig = WEEKLY_THEME_FOCUS[input.theme] || WEEKLY_THEME_FOCUS.general
  const sunSignName = input.sunSign ? ZODIAC_NAMES_DE[input.sunSign] || input.sunSign : null
  const moonSignName = input.moonSign ? ZODIAC_NAMES_DE[input.moonSign] || input.moonSign : null
  const targetLanguage = LANGUAGE_NAMES[input.language] || 'Deutsch'
  const sunElement = input.sunSign ? SIGN_ELEMENTS[input.sunSign] : null
  const moonElement = input.moonSign ? SIGN_ELEMENTS[input.moonSign] : null

  const themes: string[] = []
  if (sunElement && ELEMENT_THEMES[sunElement]) themes.push(...ELEMENT_THEMES[sunElement])
  if (moonElement && ELEMENT_THEMES[moonElement]) themes.push(...ELEMENT_THEMES[moonElement])
  const orientation = input.reversed ? 'reversed' : 'upright'
  const allThemes = [...themes, ...themeConfig.keywords]
  const randomTheme = allThemes.length > 0 ? allThemes[Math.floor(rand() * allThemes.length)] : 'self-reflection'
  const personalization = personPersonalization(sunSignName, moonSignName)
  const localizedCardName = majorName(input.cardId, input.language)
  const themeInstruction = input.theme !== 'general' ? `The focus area is "${themeConfig.de}". ` : ''

  const prompt = `Create a short, inspiring weekly impulse (max 100 words) based on the Tarot card "${localizedCardName}" (${orientation}).
${themeInstruction}${personalization ? `${personalization} ` : ''}Focus on the theme of "${randomTheme}".

IMPORTANT: Write ALL content in ${targetLanguage}. Keep the format labels (BOTSCHAFT:, IMPULS:) unchanged.

The tone should be warm, mystical but grounded. No predictions, but impulses for self-reflection.

Respond in this format:
BOTSCHAFT: [Your inspiring weekly message in ${targetLanguage}]
IMPULS: [A short, concrete action impulse for the week in ${targetLanguage}, max 2 sentences]`

  return {
    system: `You are an empathetic tarot reader who writes inspiring weekly impulses. Write ALL content values strictly in ${targetLanguage}. Keep ONLY the format labels (BOTSCHAFT:, IMPULS:) unchanged.`,
    user: prompt,
    temperature: 0.8,
  }
}

export function parseWeeklyImpulse(content: string): { message: string; advice: string } | null {
  const messageMatch = content.match(/BOTSCHAFT:\s*(.+?)(?=IMPULS:|$)/s)
  const adviceMatch = content.match(/IMPULS:\s*(.+?)$/s)
  if (messageMatch && adviceMatch) return { message: messageMatch[1].trim(), advice: adviceMatch[1].trim() }
  return null
}

/** v1 language-aware fallback without AI. */
export function weeklyImpulseFallback(cardId: number, reversed: boolean, language: string) {
  const c = majorName(cardId, language)
  const FALLBACK: Record<string, { upright: string; reversed: string; advice: string }> = {
    de: {
      upright: `Die Energie von "${c}" begleitet dich diese Woche. Öffne dich für die Botschaft dieser Karte.`,
      reversed: `"${c}" erscheint umgekehrt und lädt zur Reflexion ein. Welche Blockaden darfst du lösen?`,
      advice: `Nimm dir Zeit für stille Momente und lausche deiner inneren Stimme.`,
    },
    en: {
      upright: `The energy of "${c}" accompanies you this week. Open yourself to the message of this card.`,
      reversed: `"${c}" appears reversed and invites reflection. What blockages may you release?`,
      advice: `Take time for quiet moments and listen to your inner voice.`,
    },
    es: {
      upright: `La energía de "${c}" te acompaña esta semana. Ábrete al mensaje de esta carta.`,
      reversed: `"${c}" aparece invertida e invita a la reflexión. ¿Qué bloqueos puedes liberar?`,
      advice: `Tómate tiempo para momentos de silencio y escucha tu voz interior.`,
    },
    fr: {
      upright: `L'énergie de "${c}" vous accompagne cette semaine. Ouvrez-vous au message de cette carte.`,
      reversed: `"${c}" apparaît inversée et invite à la réflexion. Quels blocages pouvez-vous libérer?`,
      advice: `Prenez le temps pour des moments de silence et écoutez votre voix intérieure.`,
    },
    it: {
      upright: `L'energia di "${c}" ti accompagna questa settimana. Apriti al messaggio di questa carta.`,
      reversed: `"${c}" appare invertita e invita alla riflessione. Quali blocchi puoi liberare?`,
      advice: `Prenditi del tempo per momenti di silenzio e ascolta la tua voce interiore.`,
    },
    tr: {
      upright: `"${c}" enerjisi bu hafta seninle. Bu kartın mesajına açıl.`,
      reversed: `"${c}" ters göründü ve düşünmeye davet ediyor. Hangi engelleri bırakabilirsin?`,
      advice: `Sessiz anlar için zaman ayır ve iç sesini dinle.`,
    },
  }
  const f = FALLBACK[language] || FALLBACK.de
  return { message: reversed ? f.reversed : f.upright, advice: f.advice }
}

/** Card draw + AI text with the v1 fallback (fatal AI errors propagate). */
export async function generateWeeklyImpulseText(input: WeeklyImpulsePromptInput, ai: AiChat) {
  try {
    const res = await ai(buildWeeklyImpulsePrompt(input))
    const parsed = parseWeeklyImpulse(res.content)
    if (parsed) return { ...parsed, model: res.model as string | null }
  } catch (error) {
    if (isFatalAiError(error)) throw error
  }
  return { ...weeklyImpulseFallback(input.cardId, input.reversed, input.language), model: null }
}

export const weeklyImpulse: PersonalGenerator = {
  type: 'weeklyImpulse',
  access: 'premium',
  periodKey: (now) => isoWeekKey(now),
  async generate(input, ai) {
    const sunSign = input.signs.sun
    const moonSign = input.signs.moon
    const theme = input.user.weeklyImpulseTheme || 'general'
    const { cardId, reversed } = drawWeeklyCard()
    const text = await generateWeeklyImpulseText(
      { cardId, reversed, sunSign, moonSign, theme, language: input.locale },
      ai,
    )
    return {
      data: {
        week_start: mondayOfIsoWeek(input.periodKey) ?? weekStartKey(input.now),
        sun_sign: sunSign,
        moon_sign: moonSign,
        card_id: cardId,
        card_reversed: reversed,
        message: text.message,
        advice: text.advice,
        theme,
      },
      sunSign,
      moonSign,
      model: text.model,
    }
  },
}
