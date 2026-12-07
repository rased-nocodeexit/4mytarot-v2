/**
 * Prompts and response parsers of the card-article generators — ports of v1
 * supabase/functions/generate-seo-article and update-seo-modules (pure; the AI call and
 * the database write live in article-actions.ts).
 */
import { cleanArticleMarkdown, unpackJsonContent } from '@core/utils/articleContent'
import type { Locale } from '@/routes/locales'
import { AiParseError } from './lexicon-ai'
import { ARTICLE_CONTEXT_LABELS, type ArticleContext } from './slug'
import { clampMeta, toStringList, wordCount } from './text'

export { AiParseError }

export interface ArticleCardInfo {
  name: string
  keywords: string[]
  meaning: string
  meaningReversed: string
  loveInterpretation?: string
  careerInterpretation?: string
  spiritualInterpretation?: string
}

const LANGUAGE_LOCK: Record<Locale, string> = {
  de: 'Schreibe ALLE Textwerte (title, metaDescription, content, keywords, alle Arrays) auf Deutsch.',
  en: 'OUTPUT LANGUAGE: English. Every text value (title, metaDescription, content, keywords and all arrays) MUST be in English. Do not use any German.',
  es: 'IDIOMA DE SALIDA: español. Todos los textos (title, metaDescription, content, keywords y todos los arrays) DEBEN estar en español. No uses alemán.',
  it: 'LINGUA DI OUTPUT: italiano. Tutti i testi (title, metaDescription, content, keywords e tutti gli array) DEVONO essere in italiano. Non usare il tedesco.',
  fr: 'LANGUE DE SORTIE : français. Tous les textes (title, metaDescription, content, keywords et tous les tableaux) DOIVENT être en français. N’utilise pas l’allemand.',
  tr: 'ÇIKTI DİLİ: Türkçe. Tüm metinler (title, metaDescription, content, keywords ve tüm diziler) Türkçe OLMALIDIR. Almanca kullanma.',
}

// Quality rules from the Oct 2026 article audit (v1 docs/seo/SEO-TRACKER.md).
const QUALITY_RULES = `Qualitätsregeln für content:
- Mindestens 850 Wörter (Türkisch: mindestens 600), vollständig, endet mit einem abgeschlossenen Satz.
- Nenne den Kartennamen im Titel und im ersten Absatz.
- Mindestens 5 Abschnitte mit ## Überschriften; darunter je ein eigener Abschnitt "aufrecht" und "umgekehrt" mit mindestens 120 Wörtern.
- Konkrete Bildsymbolik der Karte (Figuren, Farben, Zahl, Element) mindestens zweimal erklären – nichts, was auf jede Karte passen würde.
- Schreibe ausschließlich über diesen Lebensbereich; wiederhole keine allgemeinen Kartenbeschreibungen, die genauso in einem Artikel über einen anderen Lebensbereich stehen könnten.
- Ein Abschnitt mit konkretem Rat für die Situation des Lesers.
- Keine Heils-, Geld- oder Rechtsversprechen; Tarot als Impuls zur Selbstreflexion, nicht als sichere Vorhersage.
- Keine Floskeln wie "Als KI", "Zusammenfassend lässt sich sagen", keine Platzhalter.
- Antworte NUR mit dem JSON-Objekt, ohne Codeblock und ohne Text davor oder danach.`

const CONTEXT_STRUCTURE: Record<ArticleContext, string> = {
  love: 'Pflichtabschnitte für Liebe: Für Singles, In einer Partnerschaft, Gefühle (was die Person für dich empfindet), umgekehrt in der Liebe, Rat für dein Liebesleben.',
  career: 'Pflichtabschnitte für Beruf: Jobsuche und Bewerbung, im aktuellen Job, Finanzen und Geld, umgekehrt im Beruf, Rat für deine Karriere.',
  spirituality:
    'Pflichtabschnitte für Spiritualität: die spirituelle Lektion der Karte, Praxis (Meditation, Ritual oder Journaling-Übung), umgekehrt auf dem spirituellen Weg, Rat für deine innere Entwicklung.',
  decision:
    'Pflichtabschnitte für Entscheidungen: Ja/Nein-Tendenz der Karte mit Begründung, aufrecht bei einer Entscheidung, umgekehrt bei einer Entscheidung, typische Entscheidungssituationen, Rat für deine Entscheidung.',
}

const ARTICLE_PROMPTS: Record<Locale, string> = {
  de: `Du bist ein erfahrener Tarot-Experte und SEO-Texter. Erstelle einen umfassenden Artikel über die Bedeutung der Tarotkarte "{cardName}" im Kontext von {context}.

Kartendaten:
- Name: {cardName}
- Schlüsselwörter: {keywords}
- Allgemeine Bedeutung: {meaning}
- Bedeutung umgekehrt: {meaningReversed}
- {context}-Interpretation: {contextMeaning}

Erstelle einen SEO-optimierten Artikel mit:
1. Einem einprägsamen Titel (max 60 Zeichen)
2. Einer Meta-Description (max 155 Zeichen)
3. Einem strukturierten Artikel (800-1200 Wörter) mit:
   - Einleitung zum Thema
   - Die Karte im Überblick
   - Bedeutung im Kontext {context} (aufrecht)
   - Bedeutung im Kontext {context} (umgekehrt)
   - Praktische Tipps und Reflexionsfragen
   - Fazit
4. 3-5 tiefgreifende Reflexionsfragen zur Selbsterkenntnis (z.B. "Wo in meinem Leben stehe ich am Anfang?")
5. 3 klare Abgrenzungen "Was diese Karte NICHT bedeutet" (z.B. "Kein blindes Risiko")
6. 3-5 typische Lebenssituationen wo diese Karte relevant ist (z.B. "Jobwechsel ohne klare Perspektive")
7. 3-5 wichtige Karten-Kombinationen mit kurzer Beschreibung (Format: cardId, cardName, description)

Formatiere den Artikel in Markdown. Verwende H2 und H3 Überschriften. Sei einfühlsam aber nicht esoterisch-überladen.`,

  en: `You are an experienced tarot expert and SEO copywriter. Create a comprehensive article about the meaning of the tarot card "{cardName}" in the context of {context}.

Card data:
- Name: {cardName}
- Keywords: {keywords}
- General meaning: {meaning}
- Reversed meaning: {meaningReversed}
- {context} interpretation: {contextMeaning}

Create an SEO-optimized article with:
1. A catchy title (max 60 characters)
2. A meta description (max 155 characters)
3. A structured article (800-1200 words) with:
   - Introduction to the topic
   - Card overview
   - Meaning in {context} context (upright)
   - Meaning in {context} context (reversed)
   - Practical tips and reflection questions
   - Conclusion
4. 3-5 deep reflection questions for self-discovery (e.g., "Where in my life am I at the beginning?")
5. 3 clear distinctions "What this card does NOT mean" (e.g., "Not blind risk-taking")
6. 3-5 typical life situations where this card is relevant (e.g., "Career change without clear direction")
7. 3-5 important card combinations with brief description (Format: cardId, cardName, description)

Format the article in Markdown. Use H2 and H3 headings. Be empathetic but not overly esoteric.`,

  es: `Eres un experto en tarot y redactor SEO experimentado. Crea un artículo completo sobre el significado de la carta del tarot "{cardName}" en el contexto de {context}.

Datos de la carta:
- Nombre: {cardName}
- Palabras clave: {keywords}
- Significado general: {meaning}
- Significado invertido: {meaningReversed}
- Interpretación de {context}: {contextMeaning}

Crea un artículo optimizado para SEO con:
1. Un título atractivo (máximo 60 caracteres)
2. Una meta descripción (máximo 155 caracteres)
3. Un artículo estructurado (800-1200 palabras)
4. 3-5 preguntas de reflexión profunda para el autoconocimiento
5. 3 aclaraciones claras "Lo que esta carta NO significa"
6. 3-5 situaciones de vida típicas donde esta carta es relevante
7. 3-5 combinaciones importantes de cartas con breve descripción (Formato: cardId, cardName, description)

Formatea el artículo en Markdown. Usa encabezados H2 y H3. Sé empático pero no excesivamente esotérico.`,

  it: `Sei un esperto di tarocchi e copywriter SEO esperto. Crea un articolo completo sul significato della carta dei tarocchi "{cardName}" nel contesto di {context}.

Dati della carta:
- Nome: {cardName}
- Parole chiave: {keywords}
- Significato generale: {meaning}
- Significato al rovescio: {meaningReversed}
- Interpretazione {context}: {contextMeaning}

Crea un articolo ottimizzato per SEO con:
1. Un titolo accattivante (massimo 60 caratteri)
2. Una meta descrizione (massimo 155 caratteri)
3. Un articolo strutturato (800-1200 parole)
4. 3-5 domande di riflessione profonda per la consapevolezza di sé
5. 3 chiarimenti "Cosa questa carta NON significa"
6. 3-5 situazioni di vita tipiche dove questa carta è rilevante
7. 3-5 combinazioni importanti di carte con breve descrizione (Formato: cardId, cardName, description)

Formatta l'articolo in Markdown. Usa intestazioni H2 e H3. Sii empatico ma non eccessivamente esoterico.`,

  fr: `Vous êtes un expert en tarot et rédacteur SEO expérimenté. Créez un article complet sur la signification de la carte de tarot "{cardName}" dans le contexte de {context}.

Données de la carte:
- Nom: {cardName}
- Mots-clés: {keywords}
- Signification générale: {meaning}
- Signification inversée: {meaningReversed}
- Interprétation {context}: {contextMeaning}

Créez un article optimisé pour le SEO avec:
1. Un titre accrocheur (maximum 60 caractères)
2. Une méta description (maximum 155 caractères)
3. Un article structuré (800-1200 mots)
4. 3-5 questions de réflexion profonde pour la découverte de soi
5. 3 clarifications "Ce que cette carte NE signifie PAS"
6. 3-5 situations de vie typiques où cette carte est pertinente
7. 3-5 combinaisons importantes de cartes avec brève description (Format: cardId, cardName, description)

Formatez l'article en Markdown. Utilisez des titres H2 et H3. Soyez empathique mais pas trop ésotérique.`,

  tr: `Deneyimli bir tarot uzmanı ve SEO metin yazarısınız. "{cardName}" tarot kartının {context} bağlamındaki anlamı hakkında kapsamlı bir makale oluşturun.

Kart verileri:
- İsim: {cardName}
- Anahtar kelimeler: {keywords}
- Genel anlam: {meaning}
- Ters anlam: {meaningReversed}
- {context} yorumu: {contextMeaning}

SEO için optimize edilmiş bir makale oluşturun:
1. Dikkat çekici bir başlık (maksimum 60 karakter)
2. Meta açıklama (maksimum 155 karakter)
3. Yapılandırılmış bir makale (800-1200 kelime)
4. Kendini keşfetme için 3-5 derin düşünce sorusu
5. "Bu kartın anlamı DEĞİLDİR" için 3 net açıklama
6. Bu kartın alakalı olduğu 3-5 tipik yaşam durumu
7. Kısa açıklamalı 3-5 önemli kart kombinasyonu (Format: cardId, cardName, description)

Makaleyi Markdown formatında yazın. H2 ve H3 başlıkları kullanın. Empatik olun ama aşırı ezoterik olmayın.`,
}

export function buildArticlePrompt(card: ArticleCardInfo, context: ArticleContext, lang: Locale): { system: string; user: string } {
  const contextLabel = ARTICLE_CONTEXT_LABELS[context]?.[lang] ?? context
  const contextMeaning =
    context === 'love'
      ? card.loveInterpretation
      : context === 'career'
        ? card.careerInterpretation
        : context === 'spirituality'
          ? card.spiritualInterpretation
          : card.meaning
  // Function replacers: card texts may contain "$&"-style sequences.
  const user = (ARTICLE_PROMPTS[lang] ?? ARTICLE_PROMPTS.en)
    .replace(/{cardName}/g, () => card.name)
    .replace(/{context}/g, () => contextLabel)
    .replace(/{keywords}/g, () => card.keywords.join(', '))
    .replace(/{meaning}/g, () => card.meaning)
    .replace(/{meaningReversed}/g, () => card.meaningReversed)
    .replace(/{contextMeaning}/g, () => contextMeaning || card.meaning)

  const system = `Du bist ein professioneller SEO-Texter und Tarot-Experte. Antworte immer im JSON-Format mit diesen Feldern:
- title: String (max 60 Zeichen)
- metaDescription: String (max 155 Zeichen)
- content: String (Markdown, 800-1200 Wörter)
- keywords: Array von Strings
- reflectionQuestions: Array von 3-5 tiefgreifenden Selbstreflexionsfragen
- notMeanings: Array von 3 klaren Abgrenzungen was die Karte NICHT bedeutet
- lifeSituations: Array von 3-5 typischen Lebenssituationen
- cardCombinations: Array von Objekten mit {cardId: number, cardName: string, description: string} für 3-5 wichtige Kombinationen

Für cardCombinations verwende diese IDs: Der Narr=0, Der Magier=1, Die Hohepriesterin=2, Die Herrscherin=3, Der Herrscher=4, Der Hierophant=5, Die Liebenden=6, Der Wagen=7, Die Kraft=8, Der Eremit=9, Rad des Schicksals=10, Die Gerechtigkeit=11, Der Gehängte=12, Der Tod=13, Die Mäßigung=14, Der Teufel=15, Der Turm=16, Der Stern=17, Der Mond=18, Die Sonne=19, Das Gericht=20, Die Welt=21.

${QUALITY_RULES}
${CONTEXT_STRUCTURE[context] ?? ''}

${LANGUAGE_LOCK[lang] ?? LANGUAGE_LOCK.en}`
  return { system, user }
}

export interface CardCombination {
  cardId: number
  cardName: string
  description: string
  [key: string]: unknown
}

export interface ArticleAiFields {
  title: string
  metaDescription: string | null
  content: string
  keywords: string[]
  reflectionQuestions: string[]
  notMeanings: string[]
  lifeSituations: string[]
  cardCombinations: CardCombination[]
}

/** Minimum words of a generated article (v1: 650, Turkish 450). */
export const minArticleWords = (lang: Locale) => (lang === 'tr' ? 450 : 650)

/** AI combinations → {cardId, cardName, description}; entries without a valid card id are dropped. */
export function toCombinations(value: unknown): CardCombination[] {
  if (!Array.isArray(value)) return []
  const out: CardCombination[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const raw = item as Record<string, unknown>
    const id = typeof raw.cardId === 'number' ? raw.cardId : Number(raw.cardId ?? raw.card_id)
    if (!Number.isInteger(id) || id < 0 || id > 77) continue
    const name = String(raw.cardName ?? raw.card_name ?? '').trim()
    const description = String(raw.description ?? '').trim()
    if (!description) continue
    out.push({ cardId: id, cardName: name, description })
  }
  return out
}

/**
 * v1 generate-seo-article parsing: JSON.parse; when that fails or `content` itself holds
 * JSON, unpack it (common/articleContent.ts). Nothing that is not a complete article is
 * accepted (v1 once stored raw JSON as the article on 80 live pages).
 */
export function parseArticleResponse(
  raw: string | null | undefined,
  lang: Locale,
  fallback: { title: string; keywords: string[] },
): ArticleAiFields {
  if (!raw?.trim()) throw new AiParseError('No content received from AI')
  let data: Record<string, unknown> | null = null
  try {
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed as Record<string, unknown>
  } catch {
    data = null
  }
  if (!data || typeof data.content !== 'string' || /^\s*[{`]/.test(data.content)) {
    const unpacked = unpackJsonContent(typeof data?.content === 'string' ? data.content : raw)
    if (!unpacked?.content || unpacked.truncated) {
      throw new AiParseError('AI response was not a complete article (unparseable or cut off); nothing saved', 'seo_ai_incomplete')
    }
    data = { ...(data ?? {}), ...unpacked, content: unpacked.content }
  }
  const content = cleanArticleMarkdown(String(data.content))
  const words = wordCount(content)
  if (words < minArticleWords(lang)) {
    throw new AiParseError(`AI article too short (${words} words, need ${minArticleWords(lang)}); nothing saved`, 'seo_ai_too_short')
  }
  const title = typeof data.title === 'string' && data.title.trim() ? data.title.trim() : fallback.title
  const meta =
    typeof data.metaDescription === 'string'
      ? data.metaDescription
      : typeof data.meta_description === 'string'
        ? data.meta_description
        : null
  const keywords = toStringList(data.keywords)
  return {
    title,
    metaDescription: clampMeta(meta),
    content,
    keywords: keywords.length ? keywords : fallback.keywords,
    reflectionQuestions: toStringList(data.reflectionQuestions),
    notMeanings: toStringList(data.notMeanings),
    lifeSituations: toStringList(data.lifeSituations),
    cardCombinations: toCombinations(data.cardCombinations),
  }
}

// ── update-seo-modules ─────────────────────────────────────────────────────

const MODULE_SYSTEM: Record<Locale, string> = {
  de: 'Du bist ein Experte für Tarot und spirituelle Beratung. Generiere präzise, suchmaschinenoptimierte Inhalte auf Deutsch. Antworte ausschließlich mit validem JSON.',
  en: 'You are an expert in tarot and spiritual guidance. Generate precise, SEO-optimized content in English. Respond only with valid JSON.',
  es: 'Eres un experto en tarot y orientación espiritual. Genera contenido preciso y optimizado para SEO en español. Responde solo con JSON válido.',
  fr: 'Vous êtes un expert en tarot et guidance spirituelle. Générez du contenu précis et optimisé SEO en français. Répondez uniquement avec du JSON valide.',
  it: 'Sei un esperto di tarocchi e guida spirituale. Genera contenuti precisi e ottimizzati SEO in italiano. Rispondi solo con JSON valido.',
  tr: 'Tarot ve ruhani rehberlik konusunda uzmansınız. Türkçe olarak kesin, SEO için optimize edilmiş içerik oluşturun. Yalnızca geçerli JSON ile yanıt verin.',
}

const MODULE_CONTEXT_LABELS: Record<Locale, Record<ArticleContext, string>> = {
  de: { love: 'Liebe & Beziehungen', career: 'Beruf & Karriere', spirituality: 'Spiritualität & Selbsterkenntnis', decision: 'Entscheidungen & Lebensweg' },
  en: { love: 'Love & Relationships', career: 'Career & Work', spirituality: 'Spirituality & Self-Discovery', decision: 'Decisions & Life Path' },
  es: { love: 'Amor y Relaciones', career: 'Carrera y Trabajo', spirituality: 'Espiritualidad y Autoconocimiento', decision: 'Decisiones y Camino de Vida' },
  fr: { love: 'Amour et Relations', career: 'Carrière et Travail', spirituality: 'Spiritualité et Connaissance de Soi', decision: 'Décisions et Chemin de Vie' },
  it: { love: 'Amore e Relazioni', career: 'Carriera e Lavoro', spirituality: 'Spiritualità e Conoscenza di Sé', decision: 'Decisioni e Percorso di Vita' },
  tr: { love: 'Aşk ve İlişkiler', career: 'Kariyer ve İş', spirituality: 'Maneviyat ve Kendini Keşfetme', decision: 'Kararlar ve Yaşam Yolu' },
}

export function buildModulesPrompt(cardName: string, context: ArticleContext, lang: Locale): { system: string; user: string } {
  const label = MODULE_CONTEXT_LABELS[lang]?.[context] ?? MODULE_CONTEXT_LABELS.en[context] ?? context
  const prompts: Record<Locale, string> = {
    de: `Generiere für die Tarotkarte "${cardName}" im Kontext "${label}" folgende SEO-Module:

1. **reflection_questions**: 3-5 tiefgründige Reflexionsfragen, die zur Selbsterkenntnis einladen. Formuliere sie so, dass sie zum Nachdenken anregen und persönliche Einsichten fördern.

2. **not_meanings**: Genau 3 klare Abgrenzungen im Format "Was diese Karte NICHT bedeutet". Räume mit typischen Missverständnissen auf.

3. **life_situations**: 3-5 typische Lebenssituationen, in denen diese Karte erscheinen könnte. Sei spezifisch und alltagsnah.

4. **card_combinations**: 3-5 bedeutungsvolle Kartenkombinationen. Wähle Karten, die interessante Synergien oder Kontraste erzeugen. Verwende die korrekten deutschen Kartennamen.

Antworte NUR mit diesem JSON-Format:
{
  "reflection_questions": ["Frage 1", "Frage 2", "Frage 3"],
  "not_meanings": ["Bedeutet nicht X", "Bedeutet nicht Y", "Bedeutet nicht Z"],
  "life_situations": ["Situation 1", "Situation 2", "Situation 3"],
  "card_combinations": [
    {"cardId": 0, "cardName": "Der Narr", "description": "Kombinationsbeschreibung"},
    {"cardId": 1, "cardName": "Der Magier", "description": "Kombinationsbeschreibung"}
  ]
}`,
    en: `Generate the following SEO modules for the tarot card "${cardName}" in the context of "${label}":

1. **reflection_questions**: 3-5 deep reflection questions that invite self-discovery. Formulate them to encourage contemplation and personal insights.

2. **not_meanings**: Exactly 3 clear delineations in the format "What this card does NOT mean". Clear up common misconceptions.

3. **life_situations**: 3-5 typical life situations where this card might appear. Be specific and relatable.

4. **card_combinations**: 3-5 meaningful card combinations. Choose cards that create interesting synergies or contrasts.

Respond ONLY with this JSON format:
{
  "reflection_questions": ["Question 1", "Question 2", "Question 3"],
  "not_meanings": ["Does not mean X", "Does not mean Y", "Does not mean Z"],
  "life_situations": ["Situation 1", "Situation 2", "Situation 3"],
  "card_combinations": [
    {"cardId": 0, "cardName": "The Fool", "description": "Combination description"},
    {"cardId": 1, "cardName": "The Magician", "description": "Combination description"}
  ]
}`,
    es: `Genera los siguientes módulos SEO para la carta del tarot "${cardName}" en el contexto de "${label}":

1. **reflection_questions**: 3-5 preguntas profundas de reflexión que inviten al autodescubrimiento.

2. **not_meanings**: Exactamente 3 delimitaciones claras en formato "Lo que esta carta NO significa".

3. **life_situations**: 3-5 situaciones de vida típicas donde podría aparecer esta carta.

4. **card_combinations**: 3-5 combinaciones significativas de cartas.

Responde SOLO con este formato JSON:
{
  "reflection_questions": ["Pregunta 1", "Pregunta 2", "Pregunta 3"],
  "not_meanings": ["No significa X", "No significa Y", "No significa Z"],
  "life_situations": ["Situación 1", "Situación 2", "Situación 3"],
  "card_combinations": [
    {"cardId": 0, "cardName": "El Loco", "description": "Descripción de combinación"},
    {"cardId": 1, "cardName": "El Mago", "description": "Descripción de combinación"}
  ]
}`,
    fr: `Génère les modules SEO suivants pour la carte de tarot "${cardName}" dans le contexte "${label}":

1. **reflection_questions**: 3-5 questions de réflexion profondes invitant à la découverte de soi.

2. **not_meanings**: Exactement 3 délimitations claires au format "Ce que cette carte NE signifie PAS".

3. **life_situations**: 3-5 situations de vie typiques où cette carte pourrait apparaître.

4. **card_combinations**: 3-5 combinaisons de cartes significatives.

Réponds UNIQUEMENT avec ce format JSON:
{
  "reflection_questions": ["Question 1", "Question 2", "Question 3"],
  "not_meanings": ["Ne signifie pas X", "Ne signifie pas Y", "Ne signifie pas Z"],
  "life_situations": ["Situation 1", "Situation 2", "Situation 3"],
  "card_combinations": [
    {"cardId": 0, "cardName": "Le Mat", "description": "Description de combinaison"},
    {"cardId": 1, "cardName": "Le Bateleur", "description": "Description de combinaison"}
  ]
}`,
    it: `Genera i seguenti moduli SEO per la carta dei tarocchi "${cardName}" nel contesto "${label}":

1. **reflection_questions**: 3-5 domande di riflessione profonde che invitino all'autoconoscenza.

2. **not_meanings**: Esattamente 3 delimitazioni chiare nel formato "Cosa questa carta NON significa".

3. **life_situations**: 3-5 situazioni di vita tipiche in cui questa carta potrebbe apparire.

4. **card_combinations**: 3-5 combinazioni di carte significative.

Rispondi SOLO con questo formato JSON:
{
  "reflection_questions": ["Domanda 1", "Domanda 2", "Domanda 3"],
  "not_meanings": ["Non significa X", "Non significa Y", "Non significa Z"],
  "life_situations": ["Situazione 1", "Situazione 2", "Situazione 3"],
  "card_combinations": [
    {"cardId": 0, "cardName": "Il Matto", "description": "Descrizione combinazione"},
    {"cardId": 1, "cardName": "Il Mago", "description": "Descrizione combinazione"}
  ]
}`,
    tr: `"${cardName}" tarot kartı için "${label}" bağlamında aşağıdaki SEO modüllerini oluştur:

1. **reflection_questions**: Kendini keşfetmeye davet eden 3-5 derin düşünce sorusu.

2. **not_meanings**: "Bu kartın NE anlama GELMEDİĞİ" formatında tam olarak 3 net sınırlama.

3. **life_situations**: Bu kartın görünebileceği 3-5 tipik yaşam durumu.

4. **card_combinations**: 3-5 anlamlı kart kombinasyonu.

YALNIZCA bu JSON formatıyla yanıt ver:
{
  "reflection_questions": ["Soru 1", "Soru 2", "Soru 3"],
  "not_meanings": ["X anlamına gelmez", "Y anlamına gelmez", "Z anlamına gelmez"],
  "life_situations": ["Durum 1", "Durum 2", "Durum 3"],
  "card_combinations": [
    {"cardId": 0, "cardName": "Deli", "description": "Kombinasyon açıklaması"},
    {"cardId": 1, "cardName": "Sihirbaz", "description": "Kombinasyon açıklaması"}
  ]
}`,
  }
  return { system: MODULE_SYSTEM[lang] ?? MODULE_SYSTEM.en, user: prompts[lang] ?? prompts.en }
}

// v1 update-seo-modules: robust JSON extraction from LLM output.

function extractBalancedJsonObject(text: string): string {
  const start = text.indexOf('{')
  if (start === -1) throw new AiParseError('No JSON object found in AI response')
  let depth = 0
  let inString = false
  let escape = false
  for (let i = start; i < text.length; i++) {
    const ch = text[i]
    if (inString) {
      if (escape) escape = false
      else if (ch === '\\') escape = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') {
      inString = true
      continue
    }
    if (ch === '{') depth++
    if (ch === '}') {
      depth--
      if (depth === 0) return text.slice(start, i + 1)
    }
  }
  throw new AiParseError('Unterminated JSON object in AI response')
}

function escapeRawControlCharsInsideStrings(json: string): string {
  let out = ''
  let inString = false
  let escape = false
  for (const ch of json) {
    if (inString) {
      if (escape) {
        out += ch
        escape = false
      } else if (ch === '\\') {
        out += ch
        escape = true
      } else if (ch === '"') {
        out += ch
        inString = false
      } else if (ch === '\n' || ch === ' ' || ch === ' ') out += '\\n'
      else if (ch === '\r') out += '\\r'
      else if (ch === '\t') out += '\\t'
      else if (ch.charCodeAt(0) >= 0x20) out += ch
      continue
    }
    if (ch === '"') inString = true
    out += ch
  }
  return out
}

function repairCommonJsonIssues(json: string): string {
  let fixed = json.replace(/[“”]/g, '"')
  fixed = escapeRawControlCharsInsideStrings(fixed)
  fixed = fixed.replace(/,\s*}/g, '}').replace(/,\s*]/g, ']')
  // LLM output carries stray C0/DEL bytes; in-string ones were escaped above.
  fixed = fixed.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
  return fixed
}

export function parseModulesJson(content: string): Record<string, unknown> {
  const stripped = content
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .replace(/^﻿/, '')
    .trim()
  const obj = extractBalancedJsonObject(stripped)
  try {
    return JSON.parse(obj) as Record<string, unknown>
  } catch {
    try {
      return JSON.parse(repairCommonJsonIssues(obj)) as Record<string, unknown>
    } catch {
      throw new AiParseError('Failed to parse AI response as JSON')
    }
  }
}

export interface ModuleAiFields {
  reflectionQuestions: string[]
  notMeanings: string[]
  lifeSituations: string[]
  cardCombinations: CardCombination[]
}

/** Parse + v1 validation (≥3 questions, exactly 3 not-meanings, ≥3 situations, ≥3 combinations). */
export function parseModulesResponse(content: string | null | undefined): ModuleAiFields {
  if (!content?.trim()) throw new AiParseError('No content received from AI')
  const m = parseModulesJson(content)
  const reflectionQuestions = toStringList(m.reflection_questions)
  const notMeanings = toStringList(m.not_meanings)
  const lifeSituations = toStringList(m.life_situations)
  const cardCombinations = toCombinations(m.card_combinations)
  if (reflectionQuestions.length < 3) throw new AiParseError('Invalid reflection_questions format')
  if (notMeanings.length !== 3) throw new AiParseError('Invalid not_meanings format')
  if (lifeSituations.length < 3) throw new AiParseError('Invalid life_situations format')
  if (cardCombinations.length < 3) throw new AiParseError('Invalid card_combinations format')
  return { reflectionQuestions, notMeanings, lifeSituations, cardCombinations }
}
