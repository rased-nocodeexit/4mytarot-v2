/**
 * Personal weekly horoscope (v1 supabase/functions/generate-weekly-horoscope, table
 * weekly_horoscopes). Prompts, per-language labels, parser and fallback theme are v1
 * verbatim. v1 defaulted the sun sign to aries when the profile had none.
 */
import { isoWeekKey, mondayOfIsoWeek, weekStartKey } from '../period'
import { ZODIAC_CHARACTERISTICS } from './dailyHoroscope'
import { LANGUAGE_NAMES } from './sharedA'
import type { AiRequest, PersonalGenerator } from './types'
import { PREVIEW_MODEL } from './types'

const DEFAULT_LANGUAGE = 'de'

export const ZODIAC_NAMES_I18N: Record<string, Record<string, string>> = {
  de: {
    aries: 'Widder', taurus: 'Stier', gemini: 'Zwillinge', cancer: 'Krebs',
    leo: 'Löwe', virgo: 'Jungfrau', libra: 'Waage', scorpio: 'Skorpion',
    sagittarius: 'Schütze', capricorn: 'Steinbock', aquarius: 'Wassermann', pisces: 'Fische',
  },
  en: {
    aries: 'Aries', taurus: 'Taurus', gemini: 'Gemini', cancer: 'Cancer',
    leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Scorpio',
    sagittarius: 'Sagittarius', capricorn: 'Capricorn', aquarius: 'Aquarius', pisces: 'Pisces',
  },
  es: {
    aries: 'Aries', taurus: 'Tauro', gemini: 'Géminis', cancer: 'Cáncer',
    leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Escorpio',
    sagittarius: 'Sagitario', capricorn: 'Capricornio', aquarius: 'Acuario', pisces: 'Piscis',
  },
  fr: {
    aries: 'Bélier', taurus: 'Taureau', gemini: 'Gémeaux', cancer: 'Cancer',
    leo: 'Lion', virgo: 'Vierge', libra: 'Balance', scorpio: 'Scorpion',
    sagittarius: 'Sagittaire', capricorn: 'Capricorne', aquarius: 'Verseau', pisces: 'Poissons',
  },
  it: {
    aries: 'Ariete', taurus: 'Toro', gemini: 'Gemelli', cancer: 'Cancro',
    leo: 'Leone', virgo: 'Vergine', libra: 'Bilancia', scorpio: 'Scorpione',
    sagittarius: 'Sagittario', capricorn: 'Capricorno', aquarius: 'Acquario', pisces: 'Pesci',
  },
  tr: {
    aries: 'Koç', taurus: 'Boğa', gemini: 'İkizler', cancer: 'Yengeç',
    leo: 'Aslan', virgo: 'Başak', libra: 'Terazi', scorpio: 'Akrep',
    sagittarius: 'Yay', capricorn: 'Oğlak', aquarius: 'Kova', pisces: 'Balık',
  },
}

const DAY_NAMES: Record<string, string[]> = {
  de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  fr: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  it: ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'],
  tr: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
}

interface WeeklyLabels {
  theme: string
  challenges: string
  opportunities: string
  advice: string
  luckyDays: string
  focus: string
}

export const WEEKLY_LABELS: Record<string, WeeklyLabels> = {
  de: { theme: 'THEMA', challenges: 'HERAUSFORDERUNGEN', opportunities: 'CHANCEN', advice: 'RATSCHLAG', luckyDays: 'GÜNSTIGE_TAGE', focus: 'FOKUS' },
  en: { theme: 'THEME', challenges: 'CHALLENGES', opportunities: 'OPPORTUNITIES', advice: 'ADVICE', luckyDays: 'LUCKY_DAYS', focus: 'FOCUS' },
  es: { theme: 'TEMA', challenges: 'DESAFIOS', opportunities: 'OPORTUNIDADES', advice: 'CONSEJO', luckyDays: 'DIAS_FAVORABLES', focus: 'ENFOQUE' },
  fr: { theme: 'THEME', challenges: 'DEFIS', opportunities: 'OPPORTUNITES', advice: 'CONSEIL', luckyDays: 'JOURS_FAVORABLES', focus: 'FOCUS' },
  it: { theme: 'TEMA', challenges: 'SFIDE', opportunities: 'OPPORTUNITA', advice: 'CONSIGLIO', luckyDays: 'GIORNI_FAVOREVOLI', focus: 'FOCUS' },
  tr: { theme: 'TEMA', challenges: 'ZORLUKLAR', opportunities: 'FIRSATLAR', advice: 'TAVSIYE', luckyDays: 'SANSLI_GUNLER', focus: 'ODAK' },
}

const WEEKLY_TEXTS: Record<string, { focusExample: string; fallbackTheme: string }> = {
  de: { focusExample: 'Kommunikation, Selbstfürsorge', fallbackTheme: 'Eine Woche voller Möglichkeiten erwartet dich.' },
  en: { focusExample: 'Communication, self-care', fallbackTheme: 'A week full of possibilities is waiting for you.' },
  es: { focusExample: 'Comunicación, autocuidado', fallbackTheme: 'Te espera una semana llena de posibilidades.' },
  fr: { focusExample: 'Communication, soin de soi', fallbackTheme: "Une semaine pleine de possibilités t'attend." },
  it: { focusExample: 'Comunicazione, cura di sé', fallbackTheme: 'Ti aspetta una settimana ricca di possibilità.' },
  tr: { focusExample: 'İletişim, öz bakım', fallbackTheme: 'Olanaklarla dolu bir hafta seni bekliyor.' },
}

export function buildWeeklyHoroscopePrompt(sunSign: string, moonSign: string | null, language: string, weekStartStr: string): AiRequest {
  const zodiacNames = ZODIAC_NAMES_I18N[language] || ZODIAC_NAMES_I18N[DEFAULT_LANGUAGE]
  const sunSignName = zodiacNames[sunSign] || sunSign
  const moonSignName = moonSign ? zodiacNames[moonSign] || moonSign : null
  const zodiacChar = ZODIAC_CHARACTERISTICS[sunSign]
  const targetLanguage = LANGUAGE_NAMES[language] || LANGUAGE_NAMES[DEFAULT_LANGUAGE]
  const labels = WEEKLY_LABELS[language] || WEEKLY_LABELS[DEFAULT_LANGUAGE]
  const texts = WEEKLY_TEXTS[language] || WEEKLY_TEXTS[DEFAULT_LANGUAGE]
  const dayNames = DAY_NAMES[language] || DAY_NAMES[DEFAULT_LANGUAGE]

  let zodiacContext = ''
  if (zodiacChar) {
    zodiacContext = `
The zodiac sign ${sunSignName} is characterized by (reference notes in German):
- Core energy: ${zodiacChar.core}
- Strengths: ${zodiacChar.strengths}
- Shadow: ${zodiacChar.shadow}
- Life areas: ${zodiacChar.focus}
`
  }

  const systemPrompt = `You are an experienced astrologer creating personalized weekly horoscopes.
Your texts are empathetic, inspiring and practically applicable.
Consider the specific characteristics and tendencies of the zodiac sign in your interpretation.

IMPORTANT: Write ALL content in ${targetLanguage} — including the weekday names and the focus areas. Keep the section labels below exactly as given.

ALWAYS answer in the following format (use EXACTLY these labels):

${labels.theme}: [Central theme of the week in 2-3 sentences, fitting the sign's energy, in ${targetLanguage}]
${labels.challenges}: [Potential challenges in 3-4 sentences matching the shadow aspect, in ${targetLanguage}]
${labels.opportunities}: [Opportunities in 3-4 sentences leveraging the strengths, in ${targetLanguage}]
${labels.advice}: [Inspiring advice for the week in 2-3 sentences, in ${targetLanguage}]
${labels.luckyDays}: [Exactly 2-3 weekday names in ${targetLanguage}, comma separated, e.g. "${dayNames[2]}, ${dayNames[4]}"]
${labels.focus}: [1-2 focus areas in ${targetLanguage}, comma separated, e.g. "${texts.focusExample}"]`

  const userPrompt = `Create a personalized weekly horoscope for a person with:
- Sun sign: ${sunSignName}
${moonSignName ? `- Moon sign: ${moonSignName}` : ''}
- Week starting: ${weekStartStr}
${zodiacContext}

Consider the current cosmic energy and the specific characteristics of the zodiac sign.
Write ALL content in ${targetLanguage}.`

  return { system: systemPrompt, user: userPrompt, model: PREVIEW_MODEL }
}

export interface WeeklyHoroscopeText {
  theme: string
  challenges: string | null
  opportunities: string | null
  advice: string | null
  lucky_days: string[] | null
  focus_areas: string[] | null
}

/** v1 parser: each section stops at the next label of THIS language; empty → v1 defaults. */
export function parseWeeklyHoroscope(content: string, language: string): WeeklyHoroscopeText {
  const labels = WEEKLY_LABELS[language] || WEEKLY_LABELS[DEFAULT_LANGUAGE]
  const texts = WEEKLY_TEXTS[language] || WEEKLY_TEXTS[DEFAULT_LANGUAGE]
  const allLabels = [labels.theme, labels.challenges, labels.opportunities, labels.advice, labels.luckyDays, labels.focus]
  const parseSection = (text: string, section: string): string => {
    const others = allLabels.filter((label) => label !== section)
    const regex = new RegExp(`${section}:\\s*([\\s\\S]+?)(?=\\n\\s*(?:${others.join('|')}):|$)`)
    const match = text.match(regex)
    return match ? match[1].trim() : ''
  }
  const theme = parseSection(content, labels.theme)
  const challenges = parseSection(content, labels.challenges)
  const opportunities = parseSection(content, labels.opportunities)
  const advice = parseSection(content, labels.advice)
  const luckyDays = parseSection(content, labels.luckyDays).split(',').map((d) => d.trim()).filter(Boolean)
  const focusAreas = parseSection(content, labels.focus).split(',').map((f) => f.trim()).filter(Boolean)
  return {
    theme: theme || texts.fallbackTheme,
    challenges: challenges || null,
    opportunities: opportunities || null,
    advice: advice || null,
    lucky_days: luckyDays.length > 0 ? luckyDays : null,
    focus_areas: focusAreas.length > 0 ? focusAreas : null,
  }
}

export const weeklyHoroscope: PersonalGenerator = {
  type: 'weeklyHoroscope',
  // v1 only required a signed-in account here, but the UI locks it behind premium (as the
  // sibling generators that v1 later gated); v2 enforces the paywall server-side.
  access: 'premium',
  periodKey: (now) => isoWeekKey(now),
  async generate(input, ai) {
    const weekStartStr = mondayOfIsoWeek(input.periodKey) ?? weekStartKey(input.now)
    const sunSign = input.signs.sun || 'aries'
    const moonSign = input.signs.moon || null
    // v1 had no fallback for AI failures here: every ai() error propagates.
    const res = await ai(buildWeeklyHoroscopePrompt(sunSign, moonSign, input.locale, weekStartStr))
    const text = parseWeeklyHoroscope(res.content, input.locale)
    return {
      data: { week_start: weekStartStr, sun_sign: sunSign, moon_sign: moonSign, ...text },
      sunSign,
      moonSign,
      model: res.model,
    }
  },
}

