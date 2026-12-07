/**
 * Weekly energy (v1 supabase/functions/generate-weekly-energy, table weekly_energy). Focus
 * card (random 0–77, 30 % reversed), prompt, parser, default scores and fallbacks are v1
 * verbatim, including the English/German default strings v1 stored.
 */
import { isoWeekKey, mondayOfIsoWeek, weekStartKey } from '../period'
import { LANGUAGE_NAMES, SIGN_ELEMENTS, ZODIAC_NAMES_DE, isFatalAiError, personalization } from './sharedA'
import type { AiChat, AiRequest, PersonalGenerator } from './types'

export interface DailyScore {
  day: string
  score: number
  label: string
}

export interface WeeklyEnergyResult {
  overview: string
  actionDays: string[]
  restDays: string[]
  focusArea: string
  dailyScores: DailyScore[]
  focusCardId: number
  focusCardReversed: boolean
  focusCardMessage: string
}

/** German card names v1 put into the prompt (deck order 0–77). */
export const TAROT_CARDS: string[] = [
  'Der Narr', 'Der Magier', 'Die Hohepriesterin', 'Die Herrscherin', 'Der Herrscher', 'Der Hierophant',
  'Die Liebenden', 'Der Wagen', 'Die Kraft', 'Der Eremit', 'Das Rad des Schicksals', 'Die Gerechtigkeit',
  'Der Gehängte', 'Der Tod', 'Die Mäßigkeit', 'Der Teufel', 'Der Turm', 'Der Stern', 'Der Mond', 'Die Sonne',
  'Das Gericht', 'Die Welt',
  'Ass der Stäbe', 'Zwei der Stäbe', 'Drei der Stäbe', 'Vier der Stäbe', 'Fünf der Stäbe', 'Sechs der Stäbe',
  'Sieben der Stäbe', 'Acht der Stäbe', 'Neun der Stäbe', 'Zehn der Stäbe', 'Page der Stäbe', 'Ritter der Stäbe',
  'Königin der Stäbe', 'König der Stäbe',
  'Ass der Kelche', 'Zwei der Kelche', 'Drei der Kelche', 'Vier der Kelche', 'Fünf der Kelche', 'Sechs der Kelche',
  'Sieben der Kelche', 'Acht der Kelche', 'Neun der Kelche', 'Zehn der Kelche', 'Page der Kelche', 'Ritter der Kelche',
  'Königin der Kelche', 'König der Kelche',
  'Ass der Schwerter', 'Zwei der Schwerter', 'Drei der Schwerter', 'Vier der Schwerter', 'Fünf der Schwerter',
  'Sechs der Schwerter', 'Sieben der Schwerter', 'Acht der Schwerter', 'Neun der Schwerter', 'Zehn der Schwerter',
  'Page der Schwerter', 'Ritter der Schwerter', 'Königin der Schwerter', 'König der Schwerter',
  'Ass der Münzen', 'Zwei der Münzen', 'Drei der Münzen', 'Vier der Münzen', 'Fünf der Münzen', 'Sechs der Münzen',
  'Sieben der Münzen', 'Acht der Münzen', 'Neun der Münzen', 'Zehn der Münzen', 'Page der Münzen', 'Ritter der Münzen',
  'Königin der Münzen', 'König der Münzen',
]

export function buildWeeklyEnergyPrompt(
  sunSign: string | null,
  moonSign: string | null,
  language: string,
  focusCardId: number,
  focusCardReversed: boolean,
): AiRequest {
  const sunSignName = sunSign ? ZODIAC_NAMES_DE[sunSign] || sunSign : null
  const moonSignName = moonSign ? ZODIAC_NAMES_DE[moonSign] || moonSign : null
  const targetLanguage = LANGUAGE_NAMES[language] || 'Deutsch'
  const focusCardName = TAROT_CARDS[focusCardId]
  const cardOrientation = focusCardReversed ? '(reversed)' : '(upright)'

  const sunElement = sunSign ? SIGN_ELEMENTS[sunSign] : null
  let elementHint = ''
  if (sunElement === 'fire') elementHint = 'Fire element: energy, initiative, passion'
  else if (sunElement === 'earth') elementHint = 'Earth element: stability, practicality, endurance'
  else if (sunElement === 'air') elementHint = 'Air element: communication, ideas, flexibility'
  else if (sunElement === 'water') elementHint = 'Water element: intuition, feelings, depth'

  const prompt = `Create a personalized weekly energy analysis ${personalization(sunSignName, moonSignName)}.
${elementHint ? `Consider: ${elementHint}` : ''}

The Tarot focus card for this week is: ${focusCardName} ${cardOrientation}

IMPORTANT: Write ALL content in ${targetLanguage}. Keep the format labels (ÜBERBLICK:, AKTIONSTAGE:, RUHETAGE:, FOKUSBEREICH:, TAGESWERTE:, TAROTKARTE:) unchanged.

The analysis should reveal the overarching themes of the upcoming week and provide practical guidance. Integrate the focus card's meaning as the week's guiding motif.

Respond exactly in this format:
ÜBERBLICK: [An inspiring overview of the week's energy in 3-4 sentences, in ${targetLanguage}]
AKTIONSTAGE: [2-3 weekdays that are particularly good for initiative, with brief reasoning. Use localized day names for ${targetLanguage}. Format: "Tuesday: good for conversations", "Thursday: ideal for new projects"]
RUHETAGE: [1-2 weekdays suitable for retreat, with brief reasoning. Use localized day names for ${targetLanguage}]
FOKUSBEREICH: [The most important focus area for this week in 1-2 sentences, in ${targetLanguage}]
TAGESWERTE: [For each weekday an energy value from 0-100 and a short label in ${targetLanguage}. Format: "Mo:65:Calm|Tu:80:Active|We:70:Creative|Th:85:Powerful|Fr:75:Social|Sa:60:Relaxed|Su:55:Reflective"]
TAROTKARTE: [An inspiring message from the focus card ${focusCardName} for this week in 2-3 sentences in ${targetLanguage}. Explain how it supports the week's energy as a guiding motif.]`

  return {
    system: `You are an experienced astrologer providing practical weekly energy guidance. Write ALL content values strictly in ${targetLanguage}. Keep ONLY the format labels (ÜBERBLICK:, AKTIONSTAGE:, RUHETAGE:, FOKUSBEREICH:, TAGESWERTE:, TAROTKARTE:) unchanged.`,
    user: prompt,
    temperature: 0.8,
  }
}

/** v1 parser; null when overview or focus area is missing (→ fallback). */
export function parseWeeklyEnergy(content: string, focusCardId: number, focusCardReversed: boolean): WeeklyEnergyResult | null {
  const focusCardName = TAROT_CARDS[focusCardId]
  const overviewMatch = content.match(/ÜBERBLICK:\s*(.+?)(?=AKTIONSTAGE:|$)/s)
  const actionDaysMatch = content.match(/AKTIONSTAGE:\s*(.+?)(?=RUHETAGE:|$)/s)
  const restDaysMatch = content.match(/RUHETAGE:\s*(.+?)(?=FOKUSBEREICH:|$)/s)
  const focusAreaMatch = content.match(/FOKUSBEREICH:\s*(.+?)(?=TAGESWERTE:|$)/s)
  const dailyValuesMatch = content.match(/TAGESWERTE:\s*(.+?)(?=TAROTKARTE:|$)/s)
  const tarotCardMatch = content.match(/TAROTKARTE:\s*(.+?)$/s)
  if (!overviewMatch || !focusAreaMatch) return null

  const lines = (text: string) =>
    text
      .split('\n')
      .filter((d) => d.trim())
      .map((d) => d.trim().replace(/^[-•]\s*/, ''))
  const actionDays = lines(actionDaysMatch ? actionDaysMatch[1].trim() : '')
  const restDays = lines(restDaysMatch ? restDaysMatch[1].trim() : '')

  let dailyScores: DailyScore[] = []
  if (dailyValuesMatch) {
    dailyScores = dailyValuesMatch[1]
      .trim()
      .split('|')
      .map((part) => {
        const [day, scoreStr, label] = part.split(':')
        return {
          day: day?.trim() || 'Mo',
          score: Math.min(100, Math.max(0, parseInt(scoreStr) || 50)),
          label: label?.trim() || '',
        }
      })
      .filter((d) => d.day)
  }
  if (dailyScores.length < 7) {
    dailyScores = [
      { day: 'Mo', score: 65, label: 'Ruhiger Start' },
      { day: 'Di', score: 75, label: 'Aufbauend' },
      { day: 'Mi', score: 80, label: 'Aktiv' },
      { day: 'Do', score: 85, label: 'Kraftvoll' },
      { day: 'Fr', score: 70, label: 'Gesellig' },
      { day: 'Sa', score: 60, label: 'Entspannt' },
      { day: 'So', score: 55, label: 'Besinnlich' },
    ]
  }

  return {
    overview: overviewMatch[1].trim(),
    actionDays: actionDays.length > 0 ? actionDays : ['Tuesday: good energy for new things', 'Thursday: ideal for important conversations'],
    restDays: restDays.length > 0 ? restDays : ['Sunday: time for regeneration'],
    focusArea: focusAreaMatch[1].trim(),
    dailyScores,
    focusCardId,
    focusCardReversed,
    focusCardMessage: tarotCardMatch
      ? tarotCardMatch[1].trim()
      : `${focusCardName} accompanies you this week as a guiding motif and invites you to integrate its energy into your daily life.`,
  }
}

const FALLBACK_OVERVIEW: Record<string, string> = {
  de: 'Diese Woche trägt eine Energie der Transformation in sich. Du darfst alte Muster hinterfragen und neue Wege erkunden. Vertraue auf deinen inneren Kompass.',
  en: 'This week carries an energy of transformation. You may question old patterns and explore new paths. Trust your inner compass.',
  es: 'Esta semana lleva una energía de transformación. Puedes cuestionar viejos patrones y explorar nuevos caminos. Confía en tu brújula interior.',
  fr: 'Cette semaine porte une énergie de transformation. Remettez en question les anciens schémas et explorez de nouvelles voies. Faites confiance à votre boussole intérieure.',
  it: "Questa settimana porta un'energia di trasformazione. Puoi mettere in discussione vecchi schemi ed esplorare nuovi percorsi. Fidati della tua bussola interiore.",
  tr: 'Bu hafta dönüşüm enerjisi taşıyor. Eski kalıpları sorgulayabilir ve yeni yollar keşfedebilirsin. İç pusulanına güven.',
}
const FALLBACK_FOCUS: Record<string, string> = {
  de: 'Selbstreflexion und bewusste Entscheidungen stehen diese Woche im Vordergrund.',
  en: 'Self-reflection and conscious decisions are in the foreground this week.',
  es: 'La autorreflexión y las decisiones conscientes están en primer plano esta semana.',
  fr: "L'autoreflexion et les décisions conscientes sont au premier plan cette semaine.",
  it: "L'autoriflessione e le decisioni consapevoli sono in primo piano questa settimana.",
  tr: 'Bu hafta öz düşünme ve bilinçli kararlar ön planda.',
}

export function weeklyEnergyFallback(language: string, focusCardId: number, focusCardReversed: boolean): WeeklyEnergyResult {
  return {
    overview: FALLBACK_OVERVIEW[language] || FALLBACK_OVERVIEW.de,
    actionDays: ['Tuesday: good energy for new projects', 'Thursday: ideal for important conversations'],
    restDays: ['Sunday: time for inner reflection'],
    focusArea: FALLBACK_FOCUS[language] || FALLBACK_FOCUS.de,
    dailyScores: [
      { day: 'Mo', score: 60, label: 'Calm' },
      { day: 'Di', score: 75, label: 'Building' },
      { day: 'Mi', score: 70, label: 'Creative' },
      { day: 'Do', score: 80, label: 'Powerful' },
      { day: 'Fr', score: 65, label: 'Social' },
      { day: 'Sa', score: 55, label: 'Relaxed' },
      { day: 'So', score: 50, label: 'Reflective' },
    ],
    focusCardId,
    focusCardReversed,
    focusCardMessage: `${TAROT_CARDS[focusCardId]} accompanies you as the week's guiding motif and invites you to consciously perceive its energy.`,
  }
}

async function generateResult(sunSign: string | null, moonSign: string | null, language: string, ai: AiChat) {
  const focusCardId = Math.floor(Math.random() * 78)
  const focusCardReversed = Math.random() < 0.3
  try {
    const res = await ai(buildWeeklyEnergyPrompt(sunSign, moonSign, language, focusCardId, focusCardReversed))
    const parsed = parseWeeklyEnergy(res.content, focusCardId, focusCardReversed)
    if (parsed) return { result: parsed, model: res.model as string | null }
  } catch (error) {
    if (isFatalAiError(error)) throw error
  }
  return { result: weeklyEnergyFallback(language, focusCardId, focusCardReversed), model: null }
}

export const weeklyEnergy: PersonalGenerator = {
  type: 'weeklyEnergy',
  access: 'premium',
  periodKey: (now) => isoWeekKey(now),
  async generate(input, ai) {
    const weekStart = mondayOfIsoWeek(input.periodKey) ?? weekStartKey(input.now)
    const sunSign = input.signs.sun
    const moonSign = input.signs.moon
    const { result: r, model } = await generateResult(sunSign, moonSign, input.locale, ai)
    return {
      data: {
        week_start: weekStart,
        sun_sign: sunSign,
        moon_sign: moonSign,
        overview: r.overview,
        action_days: r.actionDays,
        rest_days: r.restDays,
        focus_area: r.focusArea,
        daily_scores: r.dailyScores,
        focus_card_id: r.focusCardId,
        focus_card_reversed: r.focusCardReversed,
        focus_card_message: r.focusCardMessage,
      },
      sunSign,
      moonSign,
      model,
    }
  },
}
