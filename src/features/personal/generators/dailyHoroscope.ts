/**
 * Personal daily horoscope (v1 supabase/functions/generate-daily-horoscope, table
 * daily_horoscopes). Prompt, labels, parsing and per-language fallbacks are v1 verbatim.
 */
import { dayKey, zurichDay } from '../period'
import { LANGUAGE_NAMES, SIGN_ELEMENTS, ZODIAC_NAMES_DE, isFatalAiError, personalization } from './sharedA'
import type { AiChat, AiRequest, PersonalGenerator } from './types'

const ELEMENT_QUALITIES: Record<string, string> = {
  fire: 'Leidenschaft, Mut und Initiative',
  earth: 'Stabilität, Geduld und Praktisches',
  air: 'Kommunikation, Ideen und Flexibilität',
  water: 'Intuition, Gefühle und Tiefe',
}

const ELEMENT_QUALITIES_EN: Record<string, string> = {
  fire: 'passion, courage, and initiative',
  earth: 'stability, patience, and practicality',
  air: 'communication, ideas, and flexibility',
  water: 'intuition, feelings, and depth',
}

/** Zodiac sign characteristics for personalized AI prompts (v1, German reference notes). */
export const ZODIAC_CHARACTERISTICS: Record<string, { core: string; strengths: string; shadow: string; focus: string }> = {
  aries: {
    core: 'Pioniergeist, Mut, dynamische Energie',
    strengths: 'Entschlossenheit, Führungsstärke, Ehrlichkeit',
    shadow: 'Ungeduld, Impulsivität, Rücksichtslosigkeit',
    focus: 'Neue Anfänge, sportliche Aktivitäten, Wettkampf',
  },
  taurus: {
    core: 'Beständigkeit, Sinnlichkeit, Wertschätzung',
    strengths: 'Geduld, Zuverlässigkeit, praktischer Sinn',
    shadow: 'Sturheit, Materialismus, Bequemlichkeit',
    focus: 'Finanzen, Genuss, langfristige Projekte',
  },
  gemini: {
    core: 'Kommunikation, Vielseitigkeit, Neugier',
    strengths: 'Eloquenz, Anpassungsfähigkeit, schnelles Denken',
    shadow: 'Oberflächlichkeit, Unbeständigkeit, Nervosität',
    focus: 'Lernen, Networking, schriftliche Projekte',
  },
  cancer: {
    core: 'Emotionale Tiefe, Fürsorge, Intuition',
    strengths: 'Empathie, schützende Natur, Einfühlungsvermögen',
    shadow: 'Stimmungsschwankungen, Überempfindlichkeit, Klammern',
    focus: 'Familie, Zuhause, emotionale Heilung',
  },
  leo: {
    core: 'Selbstausdruck, Kreativität, Großzügigkeit',
    strengths: 'Führungsqualität, Wärme, Loyalität',
    shadow: 'Eitelkeit, Sturheit, Aufmerksamkeitsbedürfnis',
    focus: 'Kreative Projekte, Romanzen, Selbstverwirklichung',
  },
  virgo: {
    core: 'Analyse, Perfektionismus, Hilfsbereitschaft',
    strengths: 'Auge fürs Detail, praktische Intelligenz, Ordnungssinn',
    shadow: 'Überkritisch, Sorgen, Selbstzweifel',
    focus: 'Gesundheit, Arbeit, Alltagsoptimierung',
  },
  libra: {
    core: 'Harmonie, Gerechtigkeit, ästhetisches Empfinden',
    strengths: 'Diplomatie, Charme, Fairness',
    shadow: 'Unentschlossenheit, Konfliktvermeidung, Abhängigkeit',
    focus: 'Beziehungen, Kunst, Verhandlungen',
  },
  scorpio: {
    core: 'Transformation, Intensität, Tiefgründigkeit',
    strengths: 'Leidenschaft, Intuition, Regenerationskraft',
    shadow: 'Eifersucht, Kontrollbedürfnis, Rachsucht',
    focus: 'Psychologie, geteilte Ressourcen, tiefe Verbindungen',
  },
  sagittarius: {
    core: 'Expansion, Optimismus, Wahrheitssuche',
    strengths: 'Großzügigkeit, Abenteuerlust, philosophischer Geist',
    shadow: 'Übertreibung, Rastlosigkeit, Taktlosigkeit',
    focus: 'Reisen, Bildung, spirituelles Wachstum',
  },
  capricorn: {
    core: 'Ambition, Verantwortung, Struktur',
    strengths: 'Disziplin, Ausdauer, Zuverlässigkeit',
    shadow: 'Pessimismus, Starrheit, Workaholic-Tendenz',
    focus: 'Karriere, langfristige Ziele, öffentliches Ansehen',
  },
  aquarius: {
    core: 'Innovation, Individualität, humanitäre Vision',
    strengths: 'Originalität, Unabhängigkeit, Progressivität',
    shadow: 'Emotionale Distanz, Exzentrik, Rebellion',
    focus: 'Gruppenaktivitäten, technische Projekte, soziale Anliegen',
  },
  pisces: {
    core: 'Spiritualität, Mitgefühl, künstlerische Sensibilität',
    strengths: 'Intuition, Empathie, kreative Vorstellungskraft',
    shadow: 'Realitätsflucht, Überempfindlichkeit, Opferhaltung',
    focus: 'Kreativität, spirituelle Praktiken, Heilung',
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

export interface DailyHoroscopeText {
  theme: string
  challenges: string
  opportunities: string
  advice: string
}

export const DAILY_FALLBACKS: Record<string, DailyHoroscopeText> = {
  de: {
    theme: 'Heute lädt dich die kosmische Energie ein, auf deine innere Stimme zu hören und offen für neue Perspektiven zu sein.',
    challenges: 'Achte darauf, dich nicht in Details zu verlieren. Manchmal ist es wichtiger, das große Ganze im Blick zu behalten.',
    opportunities: 'Begegnungen und Gespräche können heute besonders bereichernd sein. Sei offen für unerwartete Impulse.',
    advice: 'Nimm dir einen Moment der Stille, bevor du wichtige Entscheidungen triffst. Deine Intuition ist heute besonders stark.',
  },
  en: {
    theme: 'Today, cosmic energy invites you to listen to your inner voice and stay open to new perspectives.',
    challenges: 'Try not to get lost in details. Sometimes it is more important to keep the bigger picture in view.',
    opportunities: 'Encounters and conversations can be especially rewarding today. Stay open to unexpected ideas.',
    advice: 'Take a quiet moment before making important decisions. Your intuition is especially strong today.',
  },
  es: {
    theme: 'Hoy la energía cósmica te invita a escuchar tu voz interior y a abrirte a nuevas perspectivas.',
    challenges: 'Procura no perderte en los detalles. A veces es más importante mantener una visión global.',
    opportunities: 'Hoy los encuentros y las conversaciones pueden ser especialmente enriquecedores. Déjate sorprender por ideas inesperadas.',
    advice: 'Date un momento de calma antes de tomar decisiones importantes: hoy tu intuición es especialmente fuerte.',
  },
  fr: {
    theme: 'Aujourd’hui, l’énergie cosmique t’invite à écouter ta voix intérieure et à t’ouvrir à de nouvelles perspectives.',
    challenges: 'Veille à ne pas te perdre dans les détails. Parfois, il est plus important de garder une vue d’ensemble.',
    opportunities: 'Les rencontres et les échanges peuvent être particulièrement enrichissants aujourd’hui. Laisse-toi surprendre par des idées inattendues.',
    advice: 'Prends un moment de calme avant de prendre des décisions importantes. Ton intuition est particulièrement forte aujourd’hui.',
  },
  it: {
    theme: 'Oggi l’energia cosmica ti invita ad ascoltare la tua voce interiore e ad aprirti a nuove prospettive.',
    challenges: 'Cerca di non perderti nei dettagli. A volte è più importante mantenere una visione d’insieme.',
    opportunities: 'Oggi incontri e conversazioni possono rivelarsi particolarmente arricchenti. Lasciati sorprendere da spunti inattesi.',
    advice: 'Prenditi un momento di quiete prima di prendere decisioni importanti: oggi la tua intuizione è particolarmente forte.',
  },
  tr: {
    theme: 'Bugün kozmik enerji seni iç sesini dinlemeye ve yeni bakış açılarına açık olmaya davet ediyor.',
    challenges: 'Ayrıntılarda kaybolmamaya dikkat et. Bazen büyük resmi görmek daha önemlidir.',
    opportunities: 'Karşılaşmalar ve sohbetler bugün sana özellikle iyi gelebilir. Beklenmedik ilhamlara açık ol.',
    advice: 'Önemli kararlar vermeden önce kendine kısa bir sessizlik anı tanı. Sezgilerin bugün özellikle güçlü.',
  },
}

export function buildDailyHoroscopePrompt(sunSign: string | null, moonSign: string | null, language: string, now: Date): AiRequest {
  const sunSignName = sunSign ? ZODIAC_NAMES_DE[sunSign] || sunSign : null
  const moonSignName = moonSign ? ZODIAC_NAMES_DE[moonSign] || moonSign : null
  const targetLanguage = LANGUAGE_NAMES[language] || 'Deutsch'
  const sunElement = sunSign ? SIGN_ELEMENTS[sunSign] : null
  const moonElement = moonSign ? SIGN_ELEMENTS[moonSign] : null

  let elementContext = ''
  if (sunElement) {
    elementContext += `The Sun element brings ${ELEMENT_QUALITIES_EN[sunElement] || ELEMENT_QUALITIES[sunElement]}. `
  }
  if (moonElement && moonElement !== sunElement) {
    elementContext += `The Moon element brings ${ELEMENT_QUALITIES_EN[moonElement] || ELEMENT_QUALITIES[moonElement]}.`
  }

  const zodiacChar = sunSign ? ZODIAC_CHARACTERISTICS[sunSign] : null
  let zodiacContext = ''
  if (zodiacChar && sunSignName) {
    zodiacContext = `
The zodiac sign ${sunSignName} is characterized by:
- Core energy: ${zodiacChar.core}
- Strengths: ${zodiacChar.strengths}
- Shadow: ${zodiacChar.shadow}
- Life areas: ${zodiacChar.focus}
`
  }

  const dayNames = DAY_NAMES[language] || DAY_NAMES.en
  const dayOfWeek = dayNames[zurichDay(now).getUTCDay()]

  const prompt = `Create a personal daily horoscope ${personalization(sunSignName, moonSignName)} for today (${dayOfWeek}).
${zodiacContext}
${elementContext}

IMPORTANT: Write ALL content in ${targetLanguage}. Keep the format labels (THEMA:, HERAUSFORDERUNGEN:, CHANCEN:, RATSCHLAG:) unchanged.

The horoscope should be warm, mystical but grounded. No concrete predictions, but impulses for self-reflection.
Consider the specific characteristics and tendencies of the zodiac sign.

Respond exactly in this format:
THEMA: [The central theme of the day in 1-2 sentences, fitting the sign's energy, in ${targetLanguage}]
HERAUSFORDERUNGEN: [Potential challenges in 2-3 sentences matching the shadow aspect, in ${targetLanguage}]
CHANCEN: [Opportunities in 2-3 sentences leveraging strengths, in ${targetLanguage}]
RATSCHLAG: [A concrete, inspiring piece of advice for the day in 2 sentences, in ${targetLanguage}]`

  return {
    system: `You are a compassionate astrologer writing personal daily horoscopes. Write ALL content values strictly in ${targetLanguage}. Keep ONLY the format labels (THEMA:, HERAUSFORDERUNGEN:, CHANCEN:, RATSCHLAG:) unchanged.`,
    user: prompt,
    maxTokens: 800,
    temperature: 0.8,
  }
}

/** v1 regexes; null when any section is missing (→ fallback). */
export function parseDailyHoroscope(content: string): DailyHoroscopeText | null {
  const themeMatch = content.match(/THEMA:\s*(.+?)(?=HERAUSFORDERUNGEN:|$)/s)
  const challengesMatch = content.match(/HERAUSFORDERUNGEN:\s*(.+?)(?=CHANCEN:|$)/s)
  const opportunitiesMatch = content.match(/CHANCEN:\s*(.+?)(?=RATSCHLAG:|$)/s)
  const adviceMatch = content.match(/RATSCHLAG:\s*(.+?)$/s)
  if (themeMatch && challengesMatch && opportunitiesMatch && adviceMatch) {
    return {
      theme: themeMatch[1].trim(),
      challenges: challengesMatch[1].trim(),
      opportunities: opportunitiesMatch[1].trim(),
      advice: adviceMatch[1].trim(),
    }
  }
  return null
}

export async function generateDailyHoroscopeText(
  sunSign: string | null,
  moonSign: string | null,
  language: string,
  now: Date,
  ai: AiChat,
): Promise<{ text: DailyHoroscopeText; model: string | null }> {
  try {
    const res = await ai(buildDailyHoroscopePrompt(sunSign, moonSign, language, now))
    const parsed = parseDailyHoroscope(res.content)
    if (parsed) return { text: parsed, model: res.model }
  } catch (error) {
    if (isFatalAiError(error)) throw error
  }
  return { text: DAILY_FALLBACKS[language] || DAILY_FALLBACKS.de, model: null }
}

export const dailyHoroscope: PersonalGenerator = {
  type: 'dailyHoroscope',
  access: 'premium',
  periodKey: (now) => dayKey(now),
  async generate(input, ai) {
    const sunSign = input.signs.sun
    const moonSign = input.signs.moon
    const { text, model } = await generateDailyHoroscopeText(sunSign, moonSign, input.locale, input.now, ai)
    return {
      data: { date: input.periodKey, sun_sign: sunSign, moon_sign: moonSign, ...text },
      sunSign,
      moonSign,
      model,
    }
  },
}
