/**
 * Personal life-area horoscope (v1 supabase/functions/generate-life-area-horoscope, table
 * life_area_horoscopes). German prompt and JSON mode as in v1; one per user/day/area.
 * v1 took the answer language from profiles.preferred_language; v2 uses the requested
 * locale (the cache key carries the language).
 */
import { z } from 'zod'
import { LIFE_AREAS, type LifeArea } from '@/routes/astro'
import { dayKey } from '../period'
import { AiError, type AiRequest, type PersonalGenerator } from './types'

const ZODIAC_CHARACTERISTICS: Record<string, { core: string; strengths: string; shadows: string }> = {
  aries: { core: 'Pioniergeist, Mut, Initiative', strengths: 'Führungsstärke, Direktheit, Energie', shadows: 'Ungeduld, Impulsivität, Aggression' },
  taurus: { core: 'Beständigkeit, Sinnlichkeit, Wertebewusstsein', strengths: 'Loyalität, Ausdauer, Verlässlichkeit', shadows: 'Sturheit, Besitzdenken, Trägheit' },
  gemini: { core: 'Kommunikation, Vielseitigkeit, Neugierde', strengths: 'Anpassungsfähigkeit, Witz, Vernetzung', shadows: 'Oberflächlichkeit, Unentschlossenheit, Rastlosigkeit' },
  cancer: { core: 'Fürsorge, Intuition, emotionale Tiefe', strengths: 'Empathie, Schutzinstinkt, Erinnerungsvermögen', shadows: 'Überempfindlichkeit, Stimmungsschwankungen, Rückzug' },
  leo: { core: 'Selbstausdruck, Kreativität, Großzügigkeit', strengths: 'Wärme, Führungsqualität, Begeisterungsfähigkeit', shadows: 'Eitelkeit, Dramatik, Dominanz' },
  virgo: { core: 'Analyse, Dienst, Perfektion', strengths: 'Praktischer Verstand, Hilfsbereitschaft, Präzision', shadows: 'Überkritisch, Sorgen, Perfektionismus' },
  libra: { core: 'Harmonie, Ästhetik, Partnerschaft', strengths: 'Diplomatie, Charme, Fairness', shadows: 'Unentschlossenheit, Konfliktscheu, Abhängigkeit' },
  scorpio: { core: 'Transformation, Intensität, Tiefe', strengths: 'Willenskraft, Loyalität, Durchdringungsvermögen', shadows: 'Kontrollbedürfnis, Eifersucht, Rachsucht' },
  sagittarius: { core: 'Freiheit, Vision, Expansion', strengths: 'Optimismus, Ehrlichkeit, Abenteuerlust', shadows: 'Übertreibung, Taktlosigkeit, Bindungsangst' },
  capricorn: { core: 'Ambition, Struktur, Meisterschaft', strengths: 'Disziplin, Verantwortung, Ausdauer', shadows: 'Workaholic, Pessimismus, emotionale Kälte' },
  aquarius: { core: 'Innovation, Freiheit, Humanität', strengths: 'Originalität, Unabhängigkeit, Zukunftsorientierung', shadows: 'Distanziertheit, Rebellion, Exzentrik' },
  pisces: { core: 'Empathie, Spiritualität, Kreativität', strengths: 'Mitgefühl, Intuition, künstlerische Begabung', shadows: 'Realitätsflucht, Überempfindlichkeit, Opferhaltung' },
}

const LIFE_AREA_PROMPTS: Record<LifeArea, { focus: string; aspects: string }> = {
  love: { focus: 'Liebe, Beziehungen und Herzensangelegenheiten', aspects: 'romantische Energie, Partnerdynamik, emotionale Bedürfnisse, Intimität' },
  career: { focus: 'Beruf, Karriere und berufliche Entwicklung', aspects: 'berufliche Energie, Führungsqualitäten, Teamdynamik, Wachstumschancen' },
  finance: { focus: 'Finanzen, Wohlstand und materielle Sicherheit', aspects: 'finanzielle Energie, Investitionsmöglichkeiten, Sparverhalten, Überfluss-Mentalität' },
  health: { focus: 'Gesundheit, Vitalität und Wohlbefinden', aspects: 'körperliche Energie, mentale Gesundheit, Selbstfürsorge, Lebensgewohnheiten' },
}

const ANSWER_LANGUAGE: Record<string, string> = { de: 'Deutsch', en: 'English', es: 'Español', fr: 'Français', it: 'Italiano' }

export function buildLifeAreaPrompt(sunSign: string, moonSign: string | null, lifeArea: LifeArea, language: string): AiRequest {
  const zodiacChar = ZODIAC_CHARACTERISTICS[sunSign] || ZODIAC_CHARACTERISTICS.aries
  const areaPrompt = LIFE_AREA_PROMPTS[lifeArea]
  const prompt = `Erstelle ein persönliches ${areaPrompt.focus}-Horoskop für heute.

Sternzeichen: ${sunSign}${moonSign ? ` (Mond in ${moonSign})` : ''}
Charakteristik: ${zodiacChar.core}
Stärken: ${zodiacChar.strengths}
Schatten: ${zodiacChar.shadows}
Bereich: ${areaPrompt.focus}
Aspekte: ${areaPrompt.aspects}

Erstelle ein Horoskop mit:
- theme: Kernbotschaft für diesen Lebensbereich heute (1-2 Sätze)
- current_energy: Aktuelle Energie in diesem Bereich (2-3 Sätze)
- opportunities: Chancen und positive Aspekte (2-3 Sätze)
- challenges: Mögliche Herausforderungen (1-2 Sätze)
- advice: Praktischer Rat (1 Satz)

Antworte in ${ANSWER_LANGUAGE[language] ?? 'Türkçe'}.
Format: JSON mit den Feldern theme, current_energy, opportunities, challenges, advice.`
  return { user: prompt, json: true }
}

export interface LifeAreaText {
  theme: string
  current_energy: string | null
  opportunities: string | null
  challenges: string | null
  advice: string | null
}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)

/** v1 JSON.parse'd the answer (no fallback); an unusable answer is an error. */
export function parseLifeArea(content: string): LifeAreaText {
  let raw: unknown
  try {
    const match = content.match(/\{[\s\S]*\}/)
    raw = JSON.parse(match ? match[0] : content)
  } catch {
    throw new AiError('AI_PARSE_ERROR', 'Invalid AI response format')
  }
  const o = (raw ?? {}) as Record<string, unknown>
  const theme = str(o.theme)
  if (!theme) throw new AiError('AI_PARSE_ERROR', 'Invalid AI response format')
  return {
    theme,
    current_energy: str(o.current_energy),
    opportunities: str(o.opportunities),
    challenges: str(o.challenges),
    advice: str(o.advice),
  }
}

export const lifeAreaHoroscope: PersonalGenerator = {
  type: 'lifeAreaHoroscope',
  // v1 only required a signed-in account; the pages show it to premium users only.
  access: 'premium',
  periodKey: (now, { lifeArea }) => `${dayKey(now)}:${lifeArea ?? 'love'}`,
  extra: z.object({ lifeArea: z.enum(LIFE_AREAS).optional() }),
  async generate(input, ai) {
    const fromKey = input.periodKey.split(':')[1]
    const lifeArea = (input.lifeArea ?? (LIFE_AREAS as readonly string[]).find((a) => a === fromKey) ?? input.extra?.lifeArea) as LifeArea | undefined
    if (!lifeArea || !(LIFE_AREAS as readonly string[]).includes(lifeArea)) throw new Error('invalid_life_area')
    const sunSign = input.signs.sun || 'aries'
    const moonSign = input.signs.moon
    const res = await ai(buildLifeAreaPrompt(sunSign, moonSign, lifeArea, input.locale))
    const text = parseLifeArea(res.content)
    return {
      data: { date: input.periodKey.split(':')[0], life_area: lifeArea, sun_sign: sunSign, moon_sign: moonSign, ...text },
      sunSign,
      moonSign,
      model: res.model,
    }
  },
}
