/**
 * Natal chart personality analysis (v1 supabase/functions/generate-astro-chart, table
 * astro_chart_analyses). Not a PersonalGenerator: the caller caches the result per user +
 * sun/moon/rising sign + language in astroCharts. Prompts are v1 verbatim.
 */
import type { AstroChartAnalysis } from '@core/types/personalContent'
import type { WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { AiError, type AiChat, type AiRequest, PREVIEW_MODEL } from './types'
import { ZODIAC_NAMES_I18N as ZODIAC_LABELS } from './weeklyHoroscope'

export const LANGUAGE_PROMPTS: Record<string, { systemPrompt: string; userPromptTemplate: string }> = {
  de: {
    systemPrompt: `Du bist ein erfahrener Astrologe mit tiefem Wissen über westliche Astrologie. Erstelle eine tiefgründige, aber zugängliche Persönlichkeitsanalyse. Tonfall: Warm, ermutigend, aber ehrlich. Vermeide Klischees und generische Aussagen. Sei spezifisch und nuanciert.`,
    userPromptTemplate: `Erstelle eine umfassende Persönlichkeitsanalyse für folgende kosmische Konstellation:

- Sonnenzeichen: {sunSign} (Kernidentität, Ego, bewusstes Selbst)
- Mondzeichen: {moonSign} (Emotionen, inneres Selbst, unbewusste Reaktionen)
- Aszendent: {risingSign} (äußere Erscheinung, erster Eindruck, Maske)

Antworte NUR mit einem validen JSON-Objekt in folgendem Format:
{
  "personalityAnalysis": "Ausführliche Persönlichkeitsanalyse (500-700 Wörter). Beschreibe die einzigartige Kombination dieser drei Zeichen, innere Spannungen, Synergie-Effekte und wie diese Person auf andere wirkt vs. wie sie wirklich ist.",
  "strengths": [
    {"title": "Stärke 1", "description": "Konkrete Beschreibung mit Beispielen aus dem Alltag"},
    {"title": "Stärke 2", "description": "..."},
    {"title": "Stärke 3", "description": "..."},
    {"title": "Stärke 4", "description": "..."},
    {"title": "Stärke 5", "description": "..."}
  ],
  "weaknesses": [
    {"title": "Schattenseite 1", "description": "Wie zeigt sich diese Schwäche?", "growth": "Wachstumspotenzial und konkreter Tipp"},
    {"title": "Schattenseite 2", "description": "...", "growth": "..."},
    {"title": "Schattenseite 3", "description": "...", "growth": "..."}
  ],
  "careerGuidance": "Berufseignung und Lebensausrichtung (200-300 Wörter). Welche Berufsfelder passen? Welche Arbeitsumgebung braucht diese Person? Was motiviert sie langfristig?",
  "relationshipInsights": "Beziehungsprofil (200-300 Wörter). Welche Zeichen passen gut als Partner? Welche Dynamiken entstehen? Was braucht diese Person in Beziehungen? Welche Herausforderungen gibt es?"
}`
  },
  en: {
    systemPrompt: `You are an experienced astrologer with deep knowledge of Western astrology. Create a profound yet accessible personality analysis. Tone: Warm, encouraging, but honest. Avoid clichés and generic statements. Be specific and nuanced.`,
    userPromptTemplate: `Create a comprehensive personality analysis for the following cosmic constellation:

- Sun Sign: {sunSign} (core identity, ego, conscious self)
- Moon Sign: {moonSign} (emotions, inner self, unconscious reactions)
- Rising Sign: {risingSign} (outer appearance, first impression, mask)

Respond ONLY with a valid JSON object in the following format:
{
  "personalityAnalysis": "Detailed personality analysis (500-700 words). Describe the unique combination of these three signs, inner tensions, synergy effects, and how this person appears to others vs. who they really are.",
  "strengths": [
    {"title": "Strength 1", "description": "Concrete description with everyday examples"},
    {"title": "Strength 2", "description": "..."},
    {"title": "Strength 3", "description": "..."},
    {"title": "Strength 4", "description": "..."},
    {"title": "Strength 5", "description": "..."}
  ],
  "weaknesses": [
    {"title": "Shadow 1", "description": "How does this weakness manifest?", "growth": "Growth potential and concrete tip"},
    {"title": "Shadow 2", "description": "...", "growth": "..."},
    {"title": "Shadow 3", "description": "...", "growth": "..."}
  ],
  "careerGuidance": "Career aptitude and life direction (200-300 words). Which career fields suit them? What work environment do they need? What motivates them long-term?",
  "relationshipInsights": "Relationship profile (200-300 words). Which signs make good partners? What dynamics arise? What do they need in relationships? What challenges exist?"
}`
  },
  fr: {
    systemPrompt: `Tu es un astrologue expérimenté qui connaît en profondeur l'astrologie occidentale. Rédige une analyse de personnalité approfondie mais accessible, en français naturel. Ton : chaleureux, encourageant, mais honnête. Évite les clichés et les généralités. Sois précis et nuancé.`,
    userPromptTemplate: `Rédige une analyse de personnalité complète pour la combinaison astrologique suivante :

- Signe solaire : {sunSign} (identité fondamentale, ego, moi conscient)
- Signe lunaire : {moonSign} (émotions, monde intérieur, réactions inconscientes)
- Ascendant : {risingSign} (image extérieure, première impression, masque)

Réponds UNIQUEMENT avec un objet JSON valide au format suivant :
{
  "personalityAnalysis": "Analyse de personnalité détaillée (500-700 mots). Décris la combinaison unique de ces trois signes, les tensions intérieures, les synergies, et la différence entre l'image que cette personne renvoie aux autres et ce qu'elle est vraiment.",
  "strengths": [
    {"title": "Force 1", "description": "Description concrète avec des exemples quotidiens"},
    {"title": "Force 2", "description": "..."},
    {"title": "Force 3", "description": "..."},
    {"title": "Force 4", "description": "..."},
    {"title": "Force 5", "description": "..."}
  ],
  "weaknesses": [
    {"title": "Ombre 1", "description": "Comment cette faiblesse se manifeste-t-elle ?", "growth": "Potentiel de croissance et conseil concret"},
    {"title": "Ombre 2", "description": "...", "growth": "..."},
    {"title": "Ombre 3", "description": "...", "growth": "..."}
  ],
  "careerGuidance": "Aptitudes professionnelles et orientation de vie (200-300 mots). Quels domaines professionnels conviennent à cette personne ? De quel environnement de travail a-t-elle besoin ? Qu'est-ce qui la motive sur la durée ?",
  "relationshipInsights": "Profil relationnel (200-300 mots). Quels signes font de bons partenaires ? Quelles dynamiques apparaissent ? De quoi cette personne a-t-elle besoin dans une relation ? Quels défis se présentent ?"
}`
  },
  es: {
    systemPrompt: `Eres un astrólogo experimentado con un profundo conocimiento de la astrología occidental. Crea un análisis de personalidad profundo pero accesible. Tono: cálido, alentador y honesto. Tutea a la persona y escribe en un español neutro y natural. Evita los clichés y las afirmaciones genéricas. Sé específico y matizado.`,
    userPromptTemplate: `Crea un análisis de personalidad completo para la siguiente constelación cósmica:

- Signo solar: {sunSign} (identidad central, ego, yo consciente)
- Signo lunar: {moonSign} (emociones, yo interior, reacciones inconscientes)
- Ascendente: {risingSign} (apariencia exterior, primera impresión, máscara)

Responde SOLO con un objeto JSON válido en el siguiente formato:
{
  "personalityAnalysis": "Análisis de personalidad detallado (500-700 palabras). Describe la combinación única de estos tres signos, tensiones internas, efectos de sinergia, y cómo esta persona aparece ante otros vs quién es realmente.",
  "strengths": [
    {"title": "Fortaleza 1", "description": "Descripción concreta con ejemplos cotidianos"},
    {"title": "Fortaleza 2", "description": "..."},
    {"title": "Fortaleza 3", "description": "..."},
    {"title": "Fortaleza 4", "description": "..."},
    {"title": "Fortaleza 5", "description": "..."}
  ],
  "weaknesses": [
    {"title": "Sombra 1", "description": "¿Cómo se manifiesta esta debilidad?", "growth": "Potencial de crecimiento y consejo concreto"},
    {"title": "Sombra 2", "description": "...", "growth": "..."},
    {"title": "Sombra 3", "description": "...", "growth": "..."}
  ],
  "careerGuidance": "Aptitud profesional y orientación de vida (200-300 palabras). ¿Qué campos profesionales les convienen? ¿Qué ambiente de trabajo necesitan? ¿Qué los motiva a largo plazo?",
  "relationshipInsights": "Perfil de relaciones (200-300 palabras). ¿Qué signos son buenos compañeros? ¿Qué dinámicas surgen? ¿Qué necesitan en las relaciones? ¿Qué desafíos existen?"
}`
  },
  it: {
    systemPrompt: `Sei un astrologo esperto con una profonda conoscenza dell'astrologia occidentale. Crea un'analisi della personalità profonda ma accessibile. Tono: Caldo, incoraggiante, ma onesto. Evita cliché e affermazioni generiche. Sii specifico e sfumato.`,
    userPromptTemplate: `Crea un'analisi completa della personalità per la seguente costellazione cosmica:

- Segno solare: {sunSign} (identità centrale, ego, sé cosciente)
- Segno lunare: {moonSign} (emozioni, sé interiore, reazioni inconsce)
- Ascendente: {risingSign} (aspetto esteriore, prima impressione, maschera)

Rispondi SOLO con un oggetto JSON valido nel seguente formato:
{
  "personalityAnalysis": "Analisi dettagliata della personalità (500-700 parole). Descrivi la combinazione unica di questi tre segni, tensioni interne, effetti di sinergia, e come questa persona appare agli altri vs chi è veramente.",
  "strengths": [
    {"title": "Forza 1", "description": "Descrizione concreta con esempi quotidiani"},
    {"title": "Forza 2", "description": "..."},
    {"title": "Forza 3", "description": "..."},
    {"title": "Forza 4", "description": "..."},
    {"title": "Forza 5", "description": "..."}
  ],
  "weaknesses": [
    {"title": "Ombra 1", "description": "Come si manifesta questa debolezza?", "growth": "Potenziale di crescita e consiglio concreto"},
    {"title": "Ombra 2", "description": "...", "growth": "..."},
    {"title": "Ombra 3", "description": "...", "growth": "..."}
  ],
  "careerGuidance": "Attitudine professionale e orientamento di vita (200-300 parole). Quali campi di carriera sono adatti? Di che ambiente lavorativo hanno bisogno? Cosa li motiva a lungo termine?",
  "relationshipInsights": "Profilo relazionale (200-300 parole). Quali segni sono buoni partner? Quali dinamiche sorgono? Di cosa hanno bisogno nelle relazioni? Quali sfide esistono?"
}`
  },
  tr: {
    systemPrompt: `Batı astrolojisi konusunda derin bilgiye sahip deneyimli bir astrologsunuz. Derin ama erişilebilir bir kişilik analizi oluşturun. Ton: Sıcak, cesaretlendirici ama dürüst. Klişelerden ve genel ifadelerden kaçının. Spesifik ve nüanslı olun.`,
    userPromptTemplate: `Aşağıdaki kozmik takımyıldız için kapsamlı bir kişilik analizi oluşturun:

- Güneş Burcu: {sunSign} (temel kimlik, ego, bilinçli benlik)
- Ay Burcu: {moonSign} (duygular, iç benlik, bilinçsiz tepkiler)
- Yükselen Burç: {risingSign} (dış görünüm, ilk izlenim, maske)

YALNIZCA aşağıdaki formatta geçerli bir JSON nesnesiyle yanıt verin:
{
  "personalityAnalysis": "Ayrıntılı kişilik analizi (500-700 kelime). Bu üç burcun benzersiz kombinasyonunu, iç gerilimleri, sinerji etkilerini ve bu kişinin başkalarına nasıl göründüğü vs gerçekte kim olduğunu açıklayın.",
  "strengths": [
    {"title": "Güç 1", "description": "Günlük örneklerle somut açıklama"},
    {"title": "Güç 2", "description": "..."},
    {"title": "Güç 3", "description": "..."},
    {"title": "Güç 4", "description": "..."},
    {"title": "Güç 5", "description": "..."}
  ],
  "weaknesses": [
    {"title": "Gölge 1", "description": "Bu zayıflık nasıl ortaya çıkıyor?", "growth": "Büyüme potansiyeli ve somut ipucu"},
    {"title": "Gölge 2", "description": "...", "growth": "..."},
    {"title": "Gölge 3", "description": "...", "growth": "..."}
  ],
  "careerGuidance": "Kariyer uygunluğu ve yaşam yönelimi (200-300 kelime). Hangi kariyer alanları uygundur? Hangi çalışma ortamına ihtiyaçları var? Onları uzun vadede ne motive ediyor?",
  "relationshipInsights": "İlişki profili (200-300 kelime). Hangi burçlar iyi partner olur? Hangi dinamikler ortaya çıkar? İlişkilerde neye ihtiyaçları var? Hangi zorluklar var?"
}`
  }
};

export interface AstroChartInput {
  sunSign: WesternSign
  moonSign: WesternSign
  risingSign: WesternSign | null
  locale: Locale
}

export function buildAstroChartPrompt(input: AstroChartInput): AiRequest {
  const language = input.locale
  const langConfig = LANGUAGE_PROMPTS[language] || LANGUAGE_PROMPTS.de
  const labels = ZODIAC_LABELS[language] || ZODIAC_LABELS.de
  const sunLabel = labels[input.sunSign] || input.sunSign
  const moonLabel = labels[input.moonSign] || input.moonSign
  const risingLabel = input.risingSign ? labels[input.risingSign] || input.risingSign : language === 'de' ? 'nicht angegeben' : 'not specified'
  const userPrompt = langConfig.userPromptTemplate
    .replace('{sunSign}', sunLabel)
    .replace('{moonSign}', moonLabel)
    .replace('{risingSign}', risingLabel)
  return { system: langConfig.systemPrompt, user: userPrompt, temperature: 0.7, model: PREVIEW_MODEL }
}

const text = (v: unknown) => (typeof v === 'string' ? v : '')

/** v1: JSON, optionally inside a markdown code fence; anything else is an error. */
export function parseAstroChart(content: string): AstroChartAnalysis {
  if (!content) throw new AiError('AI_PARSE_ERROR', 'Empty AI response')
  let data: Record<string, unknown>
  try {
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/)
    const jsonStr = jsonMatch ? jsonMatch[1].trim() : content.trim()
    data = JSON.parse(jsonStr) as Record<string, unknown>
  } catch {
    throw new AiError('AI_PARSE_ERROR', 'Invalid AI response format')
  }
  if (!data || typeof data !== 'object' || !text(data.personalityAnalysis)) {
    throw new AiError('AI_PARSE_ERROR', 'Invalid AI response format')
  }
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object') : [])
  return {
    personalityAnalysis: text(data.personalityAnalysis),
    strengths: list(data.strengths).map((s) => ({ title: text(s.title), description: text(s.description) })),
    weaknesses: list(data.weaknesses).map((w) => ({ title: text(w.title), description: text(w.description), growth: text(w.growth) })),
    careerGuidance: text(data.careerGuidance),
    relationshipInsights: text(data.relationshipInsights),
  }
}

/** Access in v1: requireEntitlement (premium). Cache key: user + sun + moon + rising ('' if none) + language. */
export async function generateAstroChart(input: AstroChartInput, ai: AiChat): Promise<{ analysis: AstroChartAnalysis; model: string | null }> {
  const res = await ai(buildAstroChartPrompt(input))
  return { analysis: { ...parseAstroChart(res.content), cached: false }, model: res.model }
}
