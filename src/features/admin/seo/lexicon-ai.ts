/**
 * Prompt and response parser of the lexicon generator — port of v1
 * supabase/functions/generate-lexicon-entry (pure: the AI call is done by the action).
 */
import type { Locale } from '@/routes/locales'
import { clampMeta, toStringList } from './text'

const LANGUAGE_PROMPTS: Record<Locale, string> = {
  de: 'Du bist ein erfahrener Tarot-Experte und Psychologe. Schreibe auf Deutsch.',
  en: 'You are an experienced Tarot expert and psychologist. Write in English.',
  es: 'Eres un experto en Tarot y psicólogo experimentado. Escribe en español.',
  fr: 'Tu es un expert du Tarot et psychologue expérimenté. Écris en français.',
  it: 'Sei un esperto di Tarocchi e psicologo esperto. Scrivi in italiano.',
  tr: 'Deneyimli bir Tarot uzmanı ve psikologsun. Türkçe yaz.',
}

// The instructions are German; without an explicit lock the model answered in German for
// every language (v1: 390 en/es/it/fr/tr lexicon pages went live with German text).
const LANGUAGE_LOCK: Record<Locale, string> = {
  de: 'Schreibe ALLE Textwerte im JSON auf Deutsch.',
  en: 'OUTPUT LANGUAGE: English. Every text value in the JSON (including questions, meta_description and keywords) MUST be written in English. Do not use any German.',
  es: 'IDIOMA DE SALIDA: español. Todos los textos del JSON (incluidas las preguntas, meta_description y keywords) DEBEN estar en español. No uses alemán.',
  it: 'LINGUA DI OUTPUT: italiano. Tutti i testi del JSON (incluse domande, meta_description e keywords) DEVONO essere in italiano. Non usare il tedesco.',
  fr: 'LANGUE DE SORTIE : français. Tous les textes du JSON (y compris les questions, meta_description et keywords) DOIVENT être en français. N’utilise pas l’allemand.',
  tr: 'ÇIKTI DİLİ: Türkçe. JSON içindeki tüm metinler (sorular, meta_description ve keywords dahil) Türkçe OLMALIDIR. Almanca kullanma.',
}

export function buildLexiconPrompt(cardName: string, lang: Locale): { system: string; user: string } {
  const system = `${LANGUAGE_PROMPTS[lang] ?? LANGUAGE_PROMPTS.en}

Du erstellst Einträge für ein Tarotkarten-Lexikon. Jeder Eintrag hat 4 Ebenen:

1. **Kernbedeutung** (2-3 Sätze): Die essentielle, zeitlose Bedeutung der Karte. Klar und prägnant.

2. **Reflexionsbedeutung** (4-6 Sätze): Die psychologische Tiefendimension. Welche inneren Prozesse, Schattenaspekte oder Wachstumspotenziale spiegelt diese Karte? Beziehe dich auf Archetypen und Selbstreflexion.

3. **Typische Fragestellungen** (4-5 Fragen): Konkrete Reflexionsfragen, bei denen diese Karte besonders aufschlussreich ist. Formuliere als Fragen, die sich der Leser selbst stellen kann.

4. **Abgrenzung** (3-4 Sätze): Was diese Karte NICHT bedeutet. Welche Missverständnisse oder Fehlinterpretationen sollte man vermeiden? Grenze klar ab von esoterischem Aberglauben oder Wahrsagerei.

WICHTIG:
- Wissenschaftlich fundiert und psychologisch tiefgründig
- KEINE Zukunftsvorhersagen oder magischen Versprechungen
- Fokus auf Selbstreflexion und persönliches Wachstum
- Respektvoller, nicht-wertender Ton

${LANGUAGE_LOCK[lang] ?? LANGUAGE_LOCK.en}`

  const user = `Erstelle einen Lexikon-Eintrag für die Tarotkarte "${cardName}".

Antworte NUR mit einem validen JSON-Objekt in exakt diesem Format:
{
  "core_meaning": "Die Kernbedeutung...",
  "reflection_meaning": "Die psychologische Reflexionsbedeutung...",
  "typical_questions": [
    "Frage 1?",
    "Frage 2?",
    "Frage 3?",
    "Frage 4?"
  ],
  "delimitation": "Was diese Karte NICHT bedeutet...",
  "meta_description": "SEO-optimierte Beschreibung für ${cardName} im Tarot-Lexikon (max 160 Zeichen)",
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
}`
  return { system, user }
}

export interface LexiconAiFields {
  coreMeaning: string
  reflectionMeaning: string
  typicalQuestions: string[]
  delimitation: string
  metaDescription: string | null
  keywords: string[]
}

/** Thrown for an unusable AI answer; `reason` is logged, the user sees a generic code. */
export class AiParseError extends Error {
  constructor(
    public reason: string,
    /** Admin error code (adminv2.error.<code>). */
    public code: 'seo_ai_invalid' | 'seo_ai_incomplete' | 'seo_ai_too_short' = 'seo_ai_invalid',
  ) {
    super(reason)
    this.name = 'AiParseError'
  }
}

/**
 * v1 parsing: strip a ```json fence, JSON.parse, require core_meaning / reflection_meaning /
 * typical_questions / delimitation, wrap a single question in an array.
 */
export function parseLexiconResponse(content: string | null | undefined): LexiconAiFields {
  if (!content?.trim()) throw new AiParseError('No content in AI response')
  let json = content
  const fenced = content.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fenced) json = fenced[1].trim()
  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(json) as Record<string, unknown>
  } catch {
    throw new AiParseError('Failed to parse AI response as JSON')
  }
  if (!parsed || typeof parsed !== 'object') throw new AiParseError('AI response is not an object')
  for (const field of ['core_meaning', 'reflection_meaning', 'typical_questions', 'delimitation']) {
    if (!parsed[field]) throw new AiParseError(`Missing required field: ${field}`)
  }
  const questions = Array.isArray(parsed.typical_questions) ? parsed.typical_questions : [parsed.typical_questions]
  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : String(v ?? '').trim())
  const fields: LexiconAiFields = {
    coreMeaning: text(parsed.core_meaning),
    reflectionMeaning: text(parsed.reflection_meaning),
    typicalQuestions: toStringList(questions),
    delimitation: text(parsed.delimitation),
    metaDescription: clampMeta(typeof parsed.meta_description === 'string' ? parsed.meta_description : null),
    keywords: toStringList(parsed.keywords),
  }
  if (!fields.coreMeaning || !fields.reflectionMeaning || !fields.delimitation || fields.typicalQuestions.length === 0) {
    throw new AiParseError('Required field is empty')
  }
  return fields
}
