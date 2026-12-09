/**
 * Prompt builders, response parsing and code output of the tarot variant generator.
 * Ports of v1 supabase/functions/generate-tarot-variants (de), generate-tarot-variants-tr (tr)
 * and hooks/useTarotVariantGenerator (generateCodeOutput). Pure: no fetch, no DB.
 */

export const VARIANT_LANGUAGES = ['de', 'tr'] as const
export type VariantLanguage = (typeof VARIANT_LANGUAGES)[number]

export const VARIANT_FIELDS = ['upright', 'reversed', 'advice', 'loveContext', 'careerContext', 'spiritualContext'] as const
export type VariantField = (typeof VARIANT_FIELDS)[number]
export type CardVariants = Record<VariantField, string[]>

/** Number of cards in the deck; v1 always generated ids 0…77. */
export const DECK_SIZE = 78
/** v1 waited 1.5 s between cards to stay below the rate limit. */
export const DELAY_BETWEEN_CARDS_MS = 1500
/** Turkish answers must have exactly this many variants per field (v1 validateVariants). */
export const TR_VARIANT_COUNT = 5

/** The German base texts (variant 0 of each field) the prompts are built from. */
export interface VariantCardInput {
  id: number
  name: string
  /** Turkish name / keywords (tr only; v1 fell back to the German ones). */
  nameTr?: string
  keywords: string[]
  keywordsTr?: string[]
  upright: string
  reversed: string
  advice: string
  loveContext: string
  careerContext: string
  spiritualContext: string
}

export interface VariantResult {
  cardId: number
  cardName: string
  /** Name + keywords of the target table (written into the generated code). */
  name: string
  keywords: string[]
  variants: CardVariants
}

export interface VariantPrompt {
  system: string
  user: string
}

/** v1 getStringValue: arrays → first entry. */
export function firstVariant(field: string | readonly string[] | undefined): string {
  if (Array.isArray(field)) return (field[0] as string | undefined) ?? ''
  return (field as string | undefined) ?? ''
}

export function buildDePrompt(card: VariantCardInput): VariantPrompt {
  const system = `Du bist ein erfahrener Tarot-Experte und spiritueller Schriftsteller. Deine Aufgabe ist es, für eine Tarotkarte 6 verschiedene Textvarianten für jedes der 6 Interpretationsfelder zu erstellen.

Wichtige Regeln:
1. Jede Variante muss inhaltlich die gleiche Bedeutung transportieren, aber mit unterschiedlichen Worten und Perspektiven
2. Schreibe auf Deutsch in einem mystischen, aber zugänglichen Stil und sprich die Lesenden immer mit „du“ an (nie „Sie“)
3. Varianten sollten sich in Formulierung, Metaphern und Betonung unterscheiden
4. Behalte die Länge ähnlich zum Original (2-3 Sätze pro Feld)
5. Variante 1 soll direkter und handlungsorientierter sein (Direkt)
6. Variante 2 soll poetischer und bildhafter sein (Fließend)
7. Variante 3 soll tiefer und philosophischer sein (Reflektiv)
8. Variante 4 soll geheimnisvoll und orakelhaft sein (Mystisch)
9. Variante 5 soll modern und alltagsnah formuliert sein (Zeitgenössisch)
10. Variante 6 soll einfühlsam, fürsorglich und emotional stützend sein (Empathisch)

Antworte NUR mit einem JSON-Objekt im exakten Format:
{
  "upright": ["Variante 1", "Variante 2", "Variante 3", "Variante 4", "Variante 5", "Variante 6"],
  "reversed": ["Variante 1", "Variante 2", "Variante 3", "Variante 4", "Variante 5", "Variante 6"],
  "advice": ["Variante 1", "Variante 2", "Variante 3", "Variante 4", "Variante 5", "Variante 6"],
  "loveContext": ["Variante 1", "Variante 2", "Variante 3", "Variante 4", "Variante 5", "Variante 6"],
  "careerContext": ["Variante 1", "Variante 2", "Variante 3", "Variante 4", "Variante 5", "Variante 6"],
  "spiritualContext": ["Variante 1", "Variante 2", "Variante 3", "Variante 4", "Variante 5", "Variante 6"]
}`

  const user = `Erstelle 5 Textvarianten für die Tarotkarte "${card.name}".

Originaltexte als Basis:
- Schlüsselwörter: ${card.keywords.join(', ')}
- Aufrecht: ${card.upright}
- Umgekehrt: ${card.reversed}
- Ratschlag: ${card.advice}
- Liebe-Kontext: ${card.loveContext}
- Karriere-Kontext: ${card.careerContext}
- Spiritueller Kontext: ${card.spiritualContext}

Erstelle jetzt 6 unterschiedliche Varianten (Direkt, Fließend, Reflektiv, Mystisch, Zeitgenössisch, Empathisch) für jedes der 6 Felder.`

  return { system, user }
}

export function buildTrPrompt(card: VariantCardInput): VariantPrompt {
  const nameTr = card.nameTr || card.name
  const keywordsTr = card.keywordsTr?.length ? card.keywordsTr : card.keywords
  const system = `Deneyimli bir Tarot uzmanı ve ruhani yazarsınız. Göreviniz, bir Tarot kartı için 6 yorum alanının her biri için 5 farklı Türkçe metin varyantı oluşturmaktır.

Önemli kurallar:
1. Her varyant aynı anlamı taşımalı, ancak farklı kelimeler ve bakış açılarıyla ifade edilmeli
2. Türkçe'de mistik ama erişilebilir bir üslupla yazın - şiirsel ve derin
3. Varyantlar ifade, metafor ve vurgu açısından belirgin şekilde farklı olmalıdır
4. Her alan için 2-3 cümle uzunluğunda yazın (30-50 kelime)
5. Varyant 1: Doğrudan ve eylem odaklı - pratik tavsiyeler verin (Doğrudan)
6. Varyant 2: Şiirsel ve imgelem dolu - metaforlar ve sembolik dil kullanın (Akıcı)
7. Varyant 3: Derin ve felsefi - evrensel gerçeklere ve içsel bilgeliğe değinin (Düşünsel)
8. Varyant 4: Gizemli ve kehanet tarzında - orakelvari ve sırlarla dolu (Mistik)
9. Varyant 5: Modern ve günlük hayata yakın - çağdaş bir dille ifade edin (Çağdaş)

Okura her zaman samimi "sen" diliyle hitap edin (örn. "İçgüdülerine güven", "önünde yeni bir başlangıç var"); "siz" hitabını yalnızca bir çiftten söz ederken kullanın.
Alman referans metinlerinin kalitesini ve derinliğini Türkçe'ye aktarın; kelimesi kelimesine çevirmeyin, doğal ve akıcı bir Türkçe yazın. Kültürel olarak uygun mistik terimler kullanın; küçük arkana takımları için Asalar, Kupalar, Kılıçlar ve Tılsımlar adlarını kullanın.

SADECE aşağıdaki JSON formatında yanıt verin:
{
  "upright": ["Varyant 1", "Varyant 2", "Varyant 3", "Varyant 4", "Varyant 5"],
  "reversed": ["Varyant 1", "Varyant 2", "Varyant 3", "Varyant 4", "Varyant 5"],
  "advice": ["Varyant 1", "Varyant 2", "Varyant 3", "Varyant 4", "Varyant 5"],
  "loveContext": ["Varyant 1", "Varyant 2", "Varyant 3", "Varyant 4", "Varyant 5"],
  "careerContext": ["Varyant 1", "Varyant 2", "Varyant 3", "Varyant 4", "Varyant 5"],
  "spiritualContext": ["Varyant 1", "Varyant 2", "Varyant 3", "Varyant 4", "Varyant 5"]
}`

  const user = `"${nameTr}" (${card.name}) Tarot kartı için 5 Türkçe metin varyantı oluşturun.

Türkçe anahtar kelimeler: ${keywordsTr.join(', ')}

Alman referans metinleri (kalite standardı olarak kullanın):
- Düz (Upright): ${card.upright}
- Ters (Reversed): ${card.reversed}
- Tavsiye (Advice): ${card.advice}
- Aşk Bağlamı (Love): ${card.loveContext}
- Kariyer Bağlamı (Career): ${card.careerContext}
- Ruhani Bağlam (Spiritual): ${card.spiritualContext}

Şimdi her 6 alan için 5 farklı Türkçe varyant oluşturun (Doğrudan, Akıcı, Düşünsel, Mistik, Çağdaş). Metinler Alman referanslar kadar uzun ve detaylı olmalıdır.`

  return { system, user }
}

/** Temperature per attempt: v1 tr retried once with a lower temperature; de made one call at 0.8. */
export function attemptTemperatures(language: VariantLanguage): number[] {
  return language === 'tr' ? [0.8, 0.5] : [0.8]
}

/** The JSON body of an AI answer (it may be wrapped in a ``` / ```json code block). */
export function extractJson(content: string): string {
  const match = content.match(/```(?:json)?\s*([\s\S]*?)```/)
  return match ? match[1].trim() : content
}

/** v1 repairJson (tr): fixes common AI formatting slips before JSON.parse. */
export function repairJson(json: string): string {
  return (
    json
      // trailing commas before closing brackets
      .replace(/,(\s*[\]}])/g, '$1')
      // double/multiple commas
      .replace(/,,+/g, ',')
      // missing commas between array strings (newline between quotes)
      .replace(/"\s*\n\s*"/g, '",\n"')
      // missing commas between array end and next key
      .replace(/\]\s*\n\s*"/g, '],\n"')
      // missing comma after closing bracket followed by quote
      .replace(/\](\s*)"([a-zA-Z])/g, '],$1"$2')
      // BOM / zero-width characters
      .replace(/[​-‍﻿]/g, '')
  )
}

/**
 * Every field is an array of non-empty strings; with `count`, exactly that many
 * (v1 tr required 5; v1 de accepted any JSON — v2 at least requires the six arrays).
 */
export function validateVariants(value: unknown, count?: number): value is CardVariants {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  for (const field of VARIANT_FIELDS) {
    const list = (value as Record<string, unknown>)[field]
    if (!Array.isArray(list) || list.length === 0) return false
    if (count !== undefined && list.length !== count) return false
    if (!list.every((item) => typeof item === 'string' && item.trim().length > 0)) return false
  }
  return true
}

export type ParseOutcome = { ok: true; variants: CardVariants } | { ok: false; reason: 'empty' | 'json' | 'shape' }

/** Parses one AI answer. tr repairs the JSON first and requires exactly 5 variants per field. */
export function parseVariantResponse(content: string, language: VariantLanguage): ParseOutcome {
  if (!content.trim()) return { ok: false, reason: 'empty' }
  let json = extractJson(content)
  if (language === 'tr') json = repairJson(json)
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return { ok: false, reason: 'json' }
  }
  if (!validateVariants(parsed, language === 'tr' ? TR_VARIANT_COUNT : undefined)) return { ok: false, reason: 'shape' }
  const variants = {} as CardVariants
  for (const field of VARIANT_FIELDS) variants[field] = parsed[field].map((s) => s.trim())
  return { ok: true, variants }
}

/** v1 estimate shown during generation: ~2 s per remaining card, rounded up to minutes. */
export function estimatedMinutes(total: number, completed: number): number {
  return Math.ceil(((total - completed) * 2) / 60)
}

/** Progress in percent (0…100) for completed / total cards. */
export function progressPercent(completed: number, total: number): number {
  return total > 0 ? (completed / total) * 100 : 0
}

function sectionComment(cardId: number): string {
  switch (cardId) {
    case 22:
      return '\n  // Minor Arcana - Wands (22-35)\n'
    case 36:
      return '\n  // Minor Arcana - Cups (36-49)\n'
    case 50:
      return '\n  // Minor Arcana - Swords (50-63)\n'
    case 64:
      return '\n  // Minor Arcana - Pentacles (64-77)\n'
    default:
      return ''
  }
}

/** Export name of the target table (src/data/tarotTranslations/<lang>.ts in v1). */
export function exportNameFor(language: VariantLanguage): string {
  return language === 'tr' ? 'trTarotTranslations' : 'tarotDE'
}

/** v1 generateCodeOutput: the TypeScript source of the translation table for the results. */
export function buildCodeOutput(results: VariantResult[], language: VariantLanguage): string {
  let output = `import { TarotCardTranslation } from './types';

export const ${exportNameFor(language)}: Record<number, TarotCardTranslation> = {
  // Major Arcana (0-21)
`
  const sorted = [...results].sort((a, b) => a.cardId - b.cardId)
  for (const result of sorted) {
    output += sectionComment(result.cardId)
    output += `  ${result.cardId}: {
    name: "${result.name}",
    keywords: ${JSON.stringify(result.keywords)},
    upright: ${JSON.stringify(result.variants.upright)},
    reversed: ${JSON.stringify(result.variants.reversed)},
    advice: ${JSON.stringify(result.variants.advice)},
    loveContext: ${JSON.stringify(result.variants.loveContext)},
    careerContext: ${JSON.stringify(result.variants.careerContext)},
    spiritualContext: ${JSON.stringify(result.variants.spiritualContext)},
  },
`
  }
  output += `};
`
  return output
}

/** File name for the download button (same file v1 told the admin to replace). */
export function outputFileName(language: VariantLanguage): string {
  return `${language}.ts`
}
