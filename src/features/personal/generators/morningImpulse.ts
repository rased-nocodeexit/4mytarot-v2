/**
 * Morning impulse (v1 supabase/functions/generate-morning-impulse, table morning_impulses).
 * Prompt, labels, parser and per-language fallbacks are v1 verbatim.
 */
import { dayKey, zurichDay } from '../period'
import { LANGUAGE_NAMES, ZODIAC_NAMES_DE, isFatalAiError, personalization } from './sharedA'
import type { AiChat, AiRequest, PersonalGenerator } from './types'

const DAY_NAMES: Record<string, string[]> = {
  de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
  fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  it: ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'],
  tr: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
}

export interface MorningImpulseText {
  message: string
  focusWord: string
  affirmation: string
}

export const MORNING_FALLBACKS: Record<string, MorningImpulseText> = {
  de: {
    message:
      'Dieser Morgen trägt frische Energie in sich. Atme tief ein und spüre, wie du mit jedem Atemzug klarer wirst. Heute darfst du genau so sein, wie du bist.',
    focusWord: 'Präsenz',
    affirmation: 'Ich bin offen für alles Gute, das dieser Tag für mich bereithält.',
  },
  en: {
    message:
      'This morning carries fresh energy. Take a deep breath and feel how each breath brings you more clarity. Today, you are allowed to be exactly as you are.',
    focusWord: 'Presence',
    affirmation: 'I am open to all the good this day has in store for me.',
  },
  es: {
    message:
      'Esta mañana trae una energía renovada. Respira profundo y siente cómo cada respiración te aporta más claridad. Hoy puedes ser exactamente como eres.',
    focusWord: 'Presencia',
    affirmation: 'Estoy abierta a todo lo bueno que este día tiene para mí.',
  },
  fr: {
    message:
      'Ce matin apporte une énergie nouvelle. Respire profondément et sens comment chaque souffle t’apporte plus de clarté. Aujourd’hui, tu peux être exactement toi-même.',
    focusWord: 'Présence',
    affirmation: 'Je suis ouverte à tout le bon que cette journée m’apporte.',
  },
  it: {
    message:
      'Questa mattina porta con sé energia nuova. Respira profondamente e senti come ogni respiro ti dia più chiarezza. Oggi puoi essere esattamente come sei.',
    focusWord: 'Presenza',
    affirmation: 'Sono aperta a tutto il bene che questa giornata ha in serbo per me.',
  },
  tr: {
    message:
      'Bu sabah taze bir enerji taşıyor. Derin bir nefes al ve her nefesle daha da netleştiğini hisset. Bugün tam da olduğun gibi olabilirsin.',
    focusWord: 'Anda Kalmak',
    affirmation: 'Bugünün bana getirdiği tüm güzelliklere açığım.',
  },
}

export function buildMorningImpulsePrompt(sunSign: string | null, moonSign: string | null, language: string, now: Date): AiRequest {
  const sunSignName = sunSign ? ZODIAC_NAMES_DE[sunSign] || sunSign : null
  const moonSignName = moonSign ? ZODIAC_NAMES_DE[moonSign] || moonSign : null
  const targetLanguage = LANGUAGE_NAMES[language] || 'Deutsch'
  const dayNames = DAY_NAMES[language] || DAY_NAMES.de
  const dayOfWeek = dayNames[zurichDay(now).getUTCDay()]

  const prompt = `Create a short, powerful morning impulse ${personalization(sunSignName, moonSignName)} for today (${dayOfWeek}).

IMPORTANT: Write ALL content in ${targetLanguage}. Keep the format labels (BOTSCHAFT:, FOKUSWORT:, AFFIRMATION:) unchanged.

The morning impulse should be short, inspiring, and energizing. Maximum 3 sentences as the main message.

Respond exactly in this format:
BOTSCHAFT: [Your inspiring morning message in ${targetLanguage}, maximum 3 sentences]
FOKUSWORT: [A single powerful word for the day in ${targetLanguage}, e.g. "Clarity", "Courage", "Trust"]
AFFIRMATION: [A positive I-affirmation for the day in ${targetLanguage}, one sentence]`

  return {
    system: `You are a compassionate spiritual guide. Write ALL content values strictly in ${targetLanguage}. Keep ONLY the format labels (BOTSCHAFT:, FOKUSWORT:, AFFIRMATION:) unchanged. Tone: warm, motivating, and clear.`,
    user: prompt,
    temperature: 0.8,
  }
}

export function parseMorningImpulse(content: string): MorningImpulseText | null {
  const messageMatch = content.match(/BOTSCHAFT:\s*(.+?)(?=FOKUSWORT:|$)/s)
  const focusWordMatch = content.match(/FOKUSWORT:\s*(.+?)(?=AFFIRMATION:|$)/s)
  const affirmationMatch = content.match(/AFFIRMATION:\s*(.+?)$/s)
  if (messageMatch && focusWordMatch && affirmationMatch) {
    return { message: messageMatch[1].trim(), focusWord: focusWordMatch[1].trim(), affirmation: affirmationMatch[1].trim() }
  }
  return null
}

async function generateText(sunSign: string | null, moonSign: string | null, language: string, now: Date, ai: AiChat) {
  try {
    const res = await ai(buildMorningImpulsePrompt(sunSign, moonSign, language, now))
    const parsed = parseMorningImpulse(res.content)
    if (parsed) return { text: parsed, model: res.model as string | null }
  } catch (error) {
    if (isFatalAiError(error)) throw error
  }
  return { text: MORNING_FALLBACKS[language] || MORNING_FALLBACKS.de, model: null }
}

export const morningImpulse: PersonalGenerator = {
  type: 'morningImpulse',
  access: 'premium',
  periodKey: (now) => dayKey(now),
  async generate(input, ai) {
    const sunSign = input.signs.sun
    const moonSign = input.signs.moon
    const { text, model } = await generateText(sunSign, moonSign, input.locale, input.now, ai)
    return {
      data: {
        date: input.periodKey,
        sun_sign: sunSign,
        moon_sign: moonSign,
        message: text.message,
        focus_word: text.focusWord,
        affirmation: text.affirmation,
      },
      sunSign,
      moonSign,
      model,
    }
  },
}
