/**
 * Monthly tarot message (v1 supabase/functions/generate-monthly-message). Two different
 * Major Arcana cards per month — a focus card and a challenge card, each 30 % reversed —
 * connected by the AI into one message plus an impulse per card.
 *
 * Stored data (v1 monthly_messages row): month_start, sun_sign, moon_sign, focus_card_id,
 * focus_card_reversed, challenge_card_id, challenge_card_reversed, message, focus_advice,
 * challenge_advice, theme.
 */
import { monthKey, monthStartKey } from '../period'
import { LANGUAGE_NAMES, ZODIAC_NAMES_DE, isFatalAiError } from './sharedA'
import { majorName, personPersonalization, type Rand } from './sharedB'
import type { AiChat, AiRequest, PersonalGenerator } from './types'
import { PREVIEW_MODEL } from './types'

/** v1 THEME_FOCUS of generate-monthly-message (general has "Transformation" too). */
export const MONTHLY_THEME_FOCUS: Record<string, { de: string; keywords: string[] }> = {
  general: { de: 'allgemein', keywords: ['Selbstreflexion', 'Lebensweg', 'inneres Wachstum', 'Balance', 'Transformation'] },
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

/** v1 drawTwoCards + orientation: two different Major Arcana, each 30 % reversed. */
export function drawMonthlyCards(rand: Rand = Math.random) {
  const focusCard = Math.floor(rand() * 22)
  let challengeCard = Math.floor(rand() * 22)
  while (challengeCard === focusCard) challengeCard = Math.floor(rand() * 22)
  const focusReversed = rand() < 0.3
  const challengeReversed = rand() < 0.3
  return { focusCard, challengeCard, focusReversed, challengeReversed }
}

export interface MonthlyMessagePromptInput {
  focusCard: number
  focusReversed: boolean
  challengeCard: number
  challengeReversed: boolean
  sunSign: string | null
  moonSign: string | null
  theme: string
  language: string
  rand?: Rand
}

export function buildMonthlyMessagePrompt(input: MonthlyMessagePromptInput): AiRequest {
  const rand = input.rand ?? Math.random
  const themeConfig = MONTHLY_THEME_FOCUS[input.theme] || MONTHLY_THEME_FOCUS.general
  const sunSignName = input.sunSign ? ZODIAC_NAMES_DE[input.sunSign] || input.sunSign : null
  const moonSignName = input.moonSign ? ZODIAC_NAMES_DE[input.moonSign] || input.moonSign : null
  const targetLanguage = LANGUAGE_NAMES[input.language] || 'Deutsch'
  const focusOrientation = input.focusReversed ? 'reversed' : 'upright'
  const challengeOrientation = input.challengeReversed ? 'reversed' : 'upright'
  const randomKeyword = themeConfig.keywords[Math.floor(rand() * themeConfig.keywords.length)]
  const focusName = majorName(input.focusCard, input.language)
  const challengeName = majorName(input.challengeCard, input.language)
  const personalization = personPersonalization(sunSignName, moonSignName)
  const themeInstruction = input.theme !== 'general' ? `The focus area is "${themeConfig.de}". ` : ''

  const prompt = `Create a profound monthly message (max 150 words) based on two Tarot cards:
- Focus card: "${focusName}" (${focusOrientation}) - represents the main theme of the month
- Challenge card: "${challengeName}" (${challengeOrientation}) - shows a growth opportunity

${themeInstruction}${personalization ? `${personalization} ` : ''}Include the theme of "${randomKeyword}".

IMPORTANT: Write ALL content in ${targetLanguage}. Keep the format labels (BOTSCHAFT:, FOKUS_IMPULS:, HERAUSFORDERUNGS_IMPULS:) unchanged.

The tone should be warm, mystical but grounded. No predictions, but impulses for self-reflection and personal growth.

Respond EXACTLY in the following format:
BOTSCHAFT: [Overall monthly message connecting both cards, in ${targetLanguage}]
FOKUS_IMPULS: [Concrete, practical impulse for the focus card in ${targetLanguage}, max 2 sentences]
HERAUSFORDERUNGS_IMPULS: [Concrete impulse for the challenge card in ${targetLanguage}, max 2 sentences]`

  return {
    system: `You are an empathetic tarot reader who crafts deep monthly messages. Connect two cards into a coherent message. Write ALL content values strictly in ${targetLanguage}. Keep ONLY the format labels (BOTSCHAFT:, FOKUS_IMPULS:, HERAUSFORDERUNGS_IMPULS:) unchanged.`,
    user: prompt,
    model: PREVIEW_MODEL,
    temperature: 0.8,
  }
}

export function parseMonthlyMessage(content: string): { message: string; focusAdvice: string; challengeAdvice: string } | null {
  const messageMatch = content.match(/BOTSCHAFT:\s*(.+?)(?=FOKUS_IMPULS:|$)/s)
  const focusMatch = content.match(/FOKUS_IMPULS:\s*(.+?)(?=HERAUSFORDERUNGS_IMPULS:|$)/s)
  const challengeMatch = content.match(/HERAUSFORDERUNGS_IMPULS:\s*(.+?)$/s)
  if (messageMatch && focusMatch && challengeMatch) {
    return { message: messageMatch[1].trim(), focusAdvice: focusMatch[1].trim(), challengeAdvice: challengeMatch[1].trim() }
  }
  return null
}

/** v1 language-aware fallback without AI. */
export function monthlyMessageFallback(input: Pick<MonthlyMessagePromptInput, 'focusCard' | 'focusReversed' | 'challengeCard' | 'challengeReversed' | 'language'>) {
  const f = majorName(input.focusCard, input.language)
  const c = majorName(input.challengeCard, input.language)
  const fr = input.focusReversed
  const cr = input.challengeReversed
  const FALLBACK: Record<string, { message: string; focusAdvice: string; challengeAdvice: string }> = {
    de: {
      message: `Die Energie von "${f}" (${fr ? 'umgekehrt' : 'aufrecht'}) begleitet dich als Fokus dieses Monats. "${c}" (${cr ? 'umgekehrt' : 'aufrecht'}) zeigt dir eine Wachstumschance. Öffne dich für die Botschaft dieser Karten.`,
      focusAdvice: `Nimm dir Zeit, die Symbolik von "${f}" zu meditieren. Was spricht dich besonders an?`,
      challengeAdvice: `"${c}" lädt dich ein, über deine Komfortzone hinauszuwachsen. Welche Bereiche rufen nach Veränderung?`,
    },
    en: {
      message: `The energy of "${f}" (${fr ? 'reversed' : 'upright'}) accompanies you as this month's focus. "${c}" (${cr ? 'reversed' : 'upright'}) shows you a growth opportunity. Open yourself to the message of these cards.`,
      focusAdvice: `Take time to meditate on the symbolism of "${f}". What speaks to you most?`,
      challengeAdvice: `"${c}" invites you to grow beyond your comfort zone. Which areas call for change?`,
    },
    es: {
      message: `La energía de "${f}" (${fr ? 'invertida' : 'derecha'}) te acompaña como enfoque de este mes. "${c}" (${cr ? 'invertida' : 'derecha'}) te muestra una oportunidad de crecimiento. Ábrete al mensaje de estas cartas.`,
      focusAdvice: `Tómate tiempo para meditar sobre el simbolismo de "${f}". ¿Qué te habla más?`,
      challengeAdvice: `"${c}" te invita a crecer más allá de tu zona de confort. ¿Qué áreas piden cambio?`,
    },
    fr: {
      message: `L'énergie de "${f}" (${fr ? 'inversée' : 'droite'}) vous accompagne comme focus de ce mois. "${c}" (${cr ? 'inversée' : 'droite'}) vous montre une opportunité de croissance. Ouvrez-vous au message de ces cartes.`,
      focusAdvice: `Prenez le temps de méditer sur le symbolisme de "${f}". Qu'est-ce qui vous parle le plus?`,
      challengeAdvice: `"${c}" vous invite à grandir au-delà de votre zone de confort. Quels domaines appellent au changement?`,
    },
    it: {
      message: `L'energia di "${f}" (${fr ? 'invertita' : 'dritta'}) ti accompagna come focus di questo mese. "${c}" (${cr ? 'invertita' : 'dritta'}) ti mostra un'opportunità di crescita. Apriti al messaggio di queste carte.`,
      focusAdvice: `Prenditi del tempo per meditare sul simbolismo di "${f}". Cosa ti parla di più?`,
      challengeAdvice: `"${c}" ti invita a crescere oltre la tua zona di comfort. Quali aree chiedono cambiamento?`,
    },
    tr: {
      message: `"${f}" (${fr ? 'ters' : 'düz'}) enerjisi bu ayın odağı olarak seninle. "${c}" (${cr ? 'ters' : 'düz'}) sana bir büyüme fırsatı gösteriyor. Bu kartların mesajına açıl.`,
      focusAdvice: `"${f}" sembolizmi üzerine meditasyon yapmak için zaman ayır. Sana en çok ne konuşuyor?`,
      challengeAdvice: `"${c}" seni konfor alanının ötesine büyümeye davet ediyor. Hangi alanlar değişim çağrısında?`,
    },
  }
  return FALLBACK[input.language] || FALLBACK.de
}

export async function generateMonthlyMessageText(input: MonthlyMessagePromptInput, ai: AiChat) {
  try {
    const res = await ai(buildMonthlyMessagePrompt(input))
    const parsed = parseMonthlyMessage(res.content)
    if (parsed) return { ...parsed, model: res.model as string | null }
  } catch (error) {
    if (isFatalAiError(error)) throw error
  }
  return { ...monthlyMessageFallback(input), model: null }
}

/** "2026-11" → "2026-11-01" (falls back to the month of `now`). */
export const monthStartFromKey = (periodKey: string, now: Date) =>
  /^\d{4}-\d{2}$/.test(periodKey) ? `${periodKey}-01` : monthStartKey(now)

export const monthlyMessage: PersonalGenerator = {
  type: 'monthlyMessage',
  access: 'premium',
  periodKey: (now) => monthKey(now),
  async generate(input, ai) {
    const sunSign = input.signs.sun
    const moonSign = input.signs.moon
    const theme = input.user.weeklyImpulseTheme || 'general'
    const cards = drawMonthlyCards()
    const text = await generateMonthlyMessageText({ ...cards, sunSign, moonSign, theme, language: input.locale }, ai)
    return {
      data: {
        month_start: monthStartFromKey(input.periodKey, input.now),
        sun_sign: sunSign,
        moon_sign: moonSign,
        focus_card_id: cards.focusCard,
        focus_card_reversed: cards.focusReversed,
        challenge_card_id: cards.challengeCard,
        challenge_card_reversed: cards.challengeReversed,
        message: text.message,
        focus_advice: text.focusAdvice,
        challenge_advice: text.challengeAdvice,
        theme,
      },
      sunSign,
      moonSign,
      model: text.model,
    }
  },
}
