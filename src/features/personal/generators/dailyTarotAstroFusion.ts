/**
 * Daily tarot-astro fusion (v1 supabase/functions/generate-daily-tarot-astro-fusion, table
 * daily_tarot_astro_fusion). Random card (30 % reversed), moon phase, element harmony and
 * the per-language prompts are v1 verbatim. The harmony scoring is the edge function's own
 * (missing sign = 50), which differs from @core/utils/elementHarmony, so it is kept here.
 */
import { z } from 'zod'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { dayKey } from '../period'
import { AiError, type AiRequest, type PersonalGenerator } from './types'

const SUIT_TO_ELEMENT: Record<string, string> = { wands: 'fire', cups: 'water', swords: 'air', pentacles: 'earth', major: 'universal' }

const SIGN_TO_ELEMENT: Record<string, string> = {
  aries: 'fire', leo: 'fire', sagittarius: 'fire',
  taurus: 'earth', virgo: 'earth', capricorn: 'earth',
  gemini: 'air', libra: 'air', aquarius: 'air',
  cancer: 'water', scorpio: 'water', pisces: 'water',
}

const ELEMENT_HARMONY: Record<string, string> = {
  'fire-fire': 'identical', 'earth-earth': 'identical', 'air-air': 'identical', 'water-water': 'identical',
  'fire-air': 'supportive', 'air-fire': 'supportive', 'water-earth': 'supportive', 'earth-water': 'supportive',
  'fire-earth': 'neutral', 'earth-fire': 'neutral', 'air-water': 'neutral', 'water-air': 'neutral',
  'fire-water': 'challenging', 'water-fire': 'challenging', 'earth-air': 'challenging', 'air-earth': 'challenging',
}

export function getMoonPhase(date: Date): { phase: string; isNewMoon: boolean } {
  const KNOWN_NEW_MOON = new Date('2000-01-06T18:14:00Z').getTime()
  const SYNODIC_MONTH_MS = 29.530588853 * 24 * 60 * 60 * 1000
  const daysSinceNewMoon = (date.getTime() - KNOWN_NEW_MOON) / SYNODIC_MONTH_MS
  const cyclePosition = daysSinceNewMoon - Math.floor(daysSinceNewMoon)
  const daysIntoLunarCycle = cyclePosition * 29.530588853
  let phase: string
  if (daysIntoLunarCycle < 1.85) phase = 'new_moon'
  else if (daysIntoLunarCycle < 7.38) phase = 'waxing_crescent'
  else if (daysIntoLunarCycle < 9.23) phase = 'first_quarter'
  else if (daysIntoLunarCycle < 14.77) phase = 'waxing_gibbous'
  else if (daysIntoLunarCycle < 16.61) phase = 'full_moon'
  else if (daysIntoLunarCycle < 22.15) phase = 'waning_gibbous'
  else if (daysIntoLunarCycle < 24) phase = 'last_quarter'
  else phase = 'waning_crescent'
  const isNewMoon = daysIntoLunarCycle < 1 || daysIntoLunarCycle > 28.53
  return { phase, isNewMoon }
}

function getCardSuit(cardId: number): string {
  if (cardId < 22) return 'major'
  if (cardId < 36) return 'wands'
  if (cardId < 50) return 'cups'
  if (cardId < 64) return 'swords'
  return 'pentacles'
}

export function calculateHarmony(cardId: number, sunSign: string | null, moonSign: string | null): { type: string; score: number } {
  const tarotElement = SUIT_TO_ELEMENT[getCardSuit(cardId)]
  if (tarotElement === 'universal') return { type: 'supportive', score: 75 }
  const sunElement = sunSign ? SIGN_TO_ELEMENT[sunSign.toLowerCase()] : null
  const moonElement = moonSign ? SIGN_TO_ELEMENT[moonSign.toLowerCase()] : null
  const score = (h: string) => (h === 'identical' ? 100 : h === 'supportive' ? 75 : h === 'neutral' ? 50 : 25)
  const sunScore = sunElement ? score(ELEMENT_HARMONY[`${tarotElement}-${sunElement}`] || 'neutral') : 50
  const moonScore = moonElement ? score(ELEMENT_HARMONY[`${tarotElement}-${moonElement}`] || 'neutral') : 50
  const combinedScore = Math.round(sunScore * 0.6 + moonScore * 0.4)
  let type: string
  if (combinedScore >= 90) type = 'identical'
  else if (combinedScore >= 65) type = 'supportive'
  else if (combinedScore >= 40) type = 'neutral'
  else type = 'challenging'
  return { type, score: combinedScore }
}

const MAJOR_ARCANA = [
  'The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor',
  'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit',
  'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance',
  'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World',
]
const MINOR_SUITS = ['Wands', 'Cups', 'Swords', 'Pentacles']
const MINOR_RANKS = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King']

export function getCardName(cardId: number): string {
  if (cardId < 22) return MAJOR_ARCANA[cardId]
  return `${MINOR_RANKS[(cardId - 22) % 14]} of ${MINOR_SUITS[Math.floor((cardId - 22) / 14)]}`
}

interface PromptParams {
  cardName: string
  isReversed: boolean
  sunSign: string | null
  moonSign: string | null
  harmonyType: string
  isNewMoon: boolean
  moonPhase: string
}

const PROMPTS: Record<string, { system: string; user: (p: PromptParams) => string }> = {
  de: {
    system: `Du bist ein erfahrener Tarot-Astrologe, der täglich kombinierte Tarot-Astro-Deutungen erstellt. Dein Stil ist warm, einfühlsam und inspirierend. Du verbindest die Weisheit der Tarot-Karten mit astrologischen Einflüssen zu einem harmonischen Narrativ. Antworte IMMER im JSON-Format.`,
    user: ({ cardName, isReversed, sunSign, moonSign, harmonyType, isNewMoon, moonPhase }) => `
Erstelle eine tägliche Tarot-Astro-Fusion für heute.

KARTE: ${cardName}${isReversed ? ' (umgekehrt)' : ''}
SONNENZEICHEN: ${sunSign || 'nicht angegeben'}
MONDZEICHEN: ${moonSign || 'nicht angegeben'}
ELEMENT-HARMONIE: ${harmonyType}
${isNewMoon ? 'NEUMOND HEUTE: Ja - bitte beziehe die Neumond-Energie mit ein' : ''}
MONDPHASE: ${moonPhase}

Erstelle ein JSON mit folgender Struktur:
{
  "fusion_narrative": "Ein zusammenhängendes Narrativ (150-200 Wörter), das erklärt, wie die Karte mit der heutigen astrologischen Energie zusammenspielt. Beziehe ${harmonyType === 'identical' ? 'die perfekte Resonanz' : harmonyType === 'supportive' ? 'die unterstützende Energie' : harmonyType === 'neutral' ? 'die neutrale Verbindung' : 'die transformative Spannung'} zwischen Karten- und Zodiac-Element mit ein.",
  "advice": "Ein konkreter, praktischer Tagesimpuls (2-3 Sätze), der aus der Kombination von Karte und Astro-Energie abgeleitet ist."
}

Antworte NUR mit dem JSON, keine Erklärungen.`,
  },
  en: {
    system: `You are an experienced tarot astrologer who creates daily combined tarot-astro readings. Your style is warm, empathetic, and inspiring. You weave the wisdom of tarot cards with astrological influences into a harmonious narrative. ALWAYS respond in JSON format.`,
    user: ({ cardName, isReversed, sunSign, moonSign, harmonyType, isNewMoon, moonPhase }) => `
Create a daily Tarot-Astro Fusion for today.

CARD: ${cardName}${isReversed ? ' (reversed)' : ''}
SUN SIGN: ${sunSign || 'not specified'}
MOON SIGN: ${moonSign || 'not specified'}
ELEMENT HARMONY: ${harmonyType}
${isNewMoon ? 'NEW MOON TODAY: Yes - please incorporate the new moon energy' : ''}
MOON PHASE: ${moonPhase}

Create a JSON with this structure:
{
  "fusion_narrative": "A cohesive narrative (150-200 words) explaining how the card interacts with today's astrological energy. Incorporate the ${harmonyType === 'identical' ? 'perfect resonance' : harmonyType === 'supportive' ? 'supportive energy' : harmonyType === 'neutral' ? 'neutral connection' : 'transformative tension'} between card and zodiac elements.",
  "advice": "A concrete, practical daily impulse (2-3 sentences) derived from the card and astro energy combination."
}

Respond ONLY with the JSON, no explanations.`,
  },
  es: {
    system: `Eres un astrólogo y tarotista experimentado que crea lecturas diarias que combinan tarot y astrología. Tu estilo es cálido, empático e inspirador; tuteas a la persona y escribes en un español neutro y natural. Entrelazas la sabiduría de las cartas del tarot con las influencias astrológicas en un relato armonioso. Responde SIEMPRE en formato JSON.`,
    user: ({ cardName, isReversed, sunSign, moonSign, harmonyType, isNewMoon, moonPhase }) => `
Crea una Fusión Tarot-Astro diaria para hoy.

CARTA: ${cardName}${isReversed ? ' (invertida)' : ''}
SIGNO SOLAR: ${sunSign || 'no especificado'}
SIGNO LUNAR: ${moonSign || 'no especificado'}
ARMONÍA ELEMENTAL: ${harmonyType}
${isNewMoon ? 'LUNA NUEVA HOY: Sí - por favor incorpora la energía de luna nueva' : ''}
FASE LUNAR: ${moonPhase}

Crea un JSON con esta estructura:
{
  "fusion_narrative": "Una narrativa cohesiva (150-200 palabras) explicando cómo la carta interactúa con la energía astrológica de hoy.",
  "advice": "Un impulso diario concreto y práctico (2-3 oraciones)."
}

Responde SOLO con el JSON, sin explicaciones.`,
  },
  fr: {
    system: `Tu es un astrologue et tarologue expérimenté qui rédige des lectures quotidiennes associant tarot et astrologie. Ton style est chaleureux, empathique et inspirant ; tu tutoies la personne et tu écris dans un français naturel. Réponds TOUJOURS au format JSON.`,
    user: ({ cardName, isReversed, sunSign, moonSign, harmonyType, isNewMoon }) => `
Rédige la fusion tarot-astro du jour.

CARTE : ${cardName}${isReversed ? ' (inversée)' : ''}
SIGNE SOLAIRE : ${sunSign || 'non renseigné'}
SIGNE LUNAIRE : ${moonSign || 'non renseigné'}
HARMONIE DES ÉLÉMENTS : ${harmonyType}
${isNewMoon ? "NOUVELLE LUNE AUJOURD'HUI : oui" : ''}

Crée un JSON avec cette structure :
{
  "fusion_narrative": "Un récit cohérent (150-200 mots).",
  "advice": "Un conseil concret pour la journée (2-3 phrases)."
}

Réponds UNIQUEMENT avec le JSON.`,
  },
  it: {
    system: `Sei un esperto tarologo astrologo che crea letture giornaliere combinate tarot-astro. Il tuo stile è caloroso, empatico e ispirante. Rispondi SEMPRE in formato JSON.`,
    user: ({ cardName, isReversed, sunSign, moonSign, harmonyType, isNewMoon }) => `
Crea una Fusione Tarot-Astro giornaliera per oggi.

CARTA: ${cardName}${isReversed ? ' (rovesciata)' : ''}
SEGNO SOLARE: ${sunSign || 'non specificato'}
SEGNO LUNARE: ${moonSign || 'non specificato'}
ARMONIA ELEMENTALE: ${harmonyType}
${isNewMoon ? 'LUNA NUOVA OGGI: Sì' : ''}

Crea un JSON con questa struttura:
{
  "fusion_narrative": "Una narrativa coesa (150-200 parole).",
  "advice": "Un impulso quotidiano concreto (2-3 frasi)."
}

Rispondi SOLO con il JSON.`,
  },
  tr: {
    system: `Tarot ile astrolojiyi birleştiren günlük yorumlar yazan deneyimli bir tarot astroloğusunuz. Tarzınız sıcak, empatik ve ilham verici. HER ZAMAN JSON formatında yanıt verin.`,
    user: ({ cardName, isReversed, sunSign, moonSign, harmonyType, isNewMoon }) => `
Bugün için günlük bir Tarot-Astro Füzyonu oluşturun.

KART: ${cardName}${isReversed ? ' (ters)' : ''}
GÜNEŞ BURCU: ${sunSign || 'belirtilmemiş'}
AY BURCU: ${moonSign || 'belirtilmemiş'}
ELEMENT UYUMU: ${harmonyType}
${isNewMoon ? 'BUGÜN YENİ AY: Evet' : ''}

Bu yapıda bir JSON oluşturun:
{
  "fusion_narrative": "Tutarlı bir anlatı (150-200 kelime).",
  "advice": "Gün için somut bir öneri (2-3 cümle)."
}

SADECE JSON ile yanıt verin.`,
  },
}

export function buildFusionPrompt(language: string, params: PromptParams): AiRequest {
  const prompts = PROMPTS[language] || PROMPTS.de
  return { system: prompts.system, user: prompts.user(params), temperature: 0.8 }
}

/** v1: first {...} block of the answer; no JSON → error (v1 had no fallback text). */
export function parseFusion(content: string): { fusion_narrative: string; advice: string | null } {
  if (!content) throw new AiError('AI_PARSE_ERROR', 'No content received from AI')
  let parsed: Record<string, unknown>
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON found in response')
    parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>
  } catch {
    throw new AiError('AI_PARSE_ERROR', 'Failed to parse AI response as JSON')
  }
  if (typeof parsed.fusion_narrative !== 'string' || !parsed.fusion_narrative.trim()) {
    throw new AiError('AI_PARSE_ERROR', 'Failed to parse AI response as JSON')
  }
  return { fusion_narrative: parsed.fusion_narrative, advice: typeof parsed.advice === 'string' ? parsed.advice : null }
}

const sign = z.enum(WESTERN_SIGNS).nullable().optional()

export const dailyTarotAstroFusion: PersonalGenerator = {
  type: 'dailyTarotAstroFusion',
  access: 'premium',
  periodKey: (now) => dayKey(now),
  // v1 sent the profile's manual signs in the body; they still win when given.
  extra: z.object({ sunSign: sign, moonSign: sign }),
  async generate(input, ai) {
    const extra = (input.extra ?? {}) as { sunSign?: WesternSign | null; moonSign?: WesternSign | null }
    const sunSign = (extra.sunSign ?? input.signs.sun) || null
    const moonSign = (extra.moonSign ?? input.signs.moon) || null
    const cardId = Math.floor(Math.random() * 78)
    const cardReversed = Math.random() < 0.3
    const { phase: moonPhase, isNewMoon } = getMoonPhase(input.now)
    const harmony = calculateHarmony(cardId, sunSign, moonSign)
    const res = await ai(
      buildFusionPrompt(input.locale, {
        cardName: getCardName(cardId),
        isReversed: cardReversed,
        sunSign,
        moonSign,
        harmonyType: harmony.type,
        isNewMoon,
        moonPhase,
      }),
    )
    const parsed = parseFusion(res.content)
    return {
      data: {
        date: input.periodKey,
        card_id: cardId,
        card_reversed: cardReversed,
        sun_sign: sunSign,
        moon_sign: moonSign,
        fusion_narrative: parsed.fusion_narrative,
        element_harmony: harmony.type,
        energy_score: harmony.score,
        advice: parsed.advice,
        is_new_moon: isNewMoon,
        moon_phase: moonPhase,
      },
      sunSign,
      moonSign,
      model: res.model,
    }
  },
}

