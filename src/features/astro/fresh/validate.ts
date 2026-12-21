/**
 * Checks a generated horoscope before it is stored: strict JSON with the six sections,
 * lengths per section, the page language (and informal address), the editorial line
 * (no predictions or certainty, no health, investment, legal or pregnancy statements, no
 * fear words), the computed facts actually used, and no sentence copied from the previous
 * period or from another sign of the same period.
 *
 * Pure module: the job calls it, the tests feed it fixtures.
 */
import { looksGerman } from '@core/utils/looksGerman'
import type { Locale } from '@/routes/locales'
import { HOUSE_LABEL, SECTION_KEYS, factAnchors, type HoroscopeSections, type SectionKey } from './copy'
import type { HoroscopeFacts, HoroscopeKind } from './sky'

/** Character ranges per section (generous: the prompt asks for the middle of each range). */
export const SECTION_LENGTHS: Record<HoroscopeKind, Record<SectionKey, [number, number]>> = {
  daily: { overview: [220, 900], love: [100, 600], career: [100, 600], money: [80, 550], wellbeing: [80, 550], tip: [25, 260] },
  weekly: { overview: [350, 1400], love: [140, 800], career: [140, 800], money: [100, 700], wellbeing: [100, 700], tip: [25, 300] },
}

export type ParseResult = { ok: true; sections: HoroscopeSections } | { ok: false; error: string }

/** The model's answer → six trimmed strings, or why not. Tolerates a ```json fence. */
export function parseSections(content: string): ParseResult {
  const raw = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return { ok: false, error: 'invalid_json' }
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, error: 'not_an_object' }
  const out = {} as HoroscopeSections
  for (const key of SECTION_KEYS) {
    const value = (data as Record<string, unknown>)[key]
    if (typeof value !== 'string' || !value.trim()) return { ok: false, error: `missing_${key}` }
    out[key] = value.replace(/\s+/g, ' ').trim()
  }
  return { ok: true, sections: out }
}

// ---- language ---------------------------------------------------------------

const STOPWORDS: Record<Locale, Set<string>> = {
  de: new Set('der die das und ist nicht ein eine einen du dich dir dein deine mit auf für sich zu im den dem des wie auch wenn was es'.split(' ')),
  en: new Set('the and you your is to of in for with that it this can be on are what if may as'.split(' ')),
  fr: new Set('le la les et tu te ton ta tes de des du un une est pour avec dans que qui pas ce sur au toi'.split(' ')),
  it: new Set('il lo la le e di che per con un una ti tuo tua tuoi non è del della nel nella si ciò cosa'.split(' ')),
  es: new Set('el la los las y de que en un una tu te tus para con por es lo del se al ti qué'.split(' ')),
  tr: new Set('ve bir bu için ile sen seni sana senin daha gibi çok ama da de ne olarak kendi kendine her şey bugün'.split(' ')),
}

/** Share of stopwords per language; the highest wins. */
export function languageScores(text: string): Record<Locale, number> {
  // "İ".toLowerCase() is "i" + a combining dot: drop the dot so Turkish words match.
  const words = text.toLowerCase().replace(/̇/g, '').match(/\p{L}+/gu) ?? []
  const out = {} as Record<Locale, number>
  for (const [locale, set] of Object.entries(STOPWORDS) as [Locale, Set<string>][]) {
    out[locale] = words.length ? words.filter((w) => set.has(w)).length / words.length : 0
  }
  return out
}

export function isLanguage(text: string, locale: Locale): boolean {
  const scores = languageScores(text)
  const min = locale === 'tr' ? 0.03 : 0.08
  if (scores[locale] < min) return false
  if (locale !== 'de' && looksGerman(text)) return false
  return (Object.keys(scores) as Locale[]).every((l) => l === locale || scores[l] <= scores[locale])
}

/** Whole words (or word prefixes for entries ending in "*"), Unicode-aware. */
function wordList(list: string[], flags = 'iu'): RegExp {
  const parts = list.map((w) => (w.endsWith('*') ? `${escape(w.slice(0, -1))}` : `${escape(w)}(?![\\p{L}\\p{N}])`))
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${parts.join('|')})`, flags)
}
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Formal address in a text that must say du / tu / tú / sen. */
const FORMAL: Partial<Record<Locale, RegExp>> = {
  // Mid-sentence capitals: "Sie"/"Ihnen"/"Ihr…" after a lowercase word are the polite form.
  de: /(?<=\p{Ll}[,;:]? )(?:Sie|Ihnen|Ihre[mnrs]?|Ihr)(?![\p{L}])/u,
  fr: wordList(['vous', 'votre', 'vos']),
  es: wordList(['usted', 'ustedes']),
  it: /(?<=\p{Ll}[,;:]? )(?:Lei|Suo|Sua|Suoi|Sue)(?![\p{L}])/u,
  tr: /\p{L}(?:sınız|siniz|sunuz|sünüz)(?!\p{L})|(?<!\p{L})(?:siz|sizin|size|sizi|sizinle)(?!\p{L})/iu,
}

/**
 * Editorial red lines per language: predictions and certainty, health and medicine, money as
 * investment advice, legal matters, pregnancy, fear words. "*" = word prefix.
 */
export const BANNED: Record<Locale, string[]> = {
  de: [
    'wird passieren', 'wird geschehen', 'wird eintreffen', 'garantiert*', 'mit Sicherheit', 'ganz sicher', 'definitiv',
    'Arzt', 'Ärzt*', 'Therapie*', 'Diät*', 'Medikament*', 'Krankheit*', 'Diagnose*', 'Symptom*', 'Heilung*',
    'Aktie*', 'Krypto*', 'Börse*', 'Geldanlage*', 'Kredit*', 'Investment*', 'Anwalt*', 'Anwält*', 'Gericht*', 'Klage*',
    'schwanger*', 'Schwangerschaft*', 'Katastrophe*', 'Unglück*', 'Unfall*', 'Gefahr*', 'gefährlich*',
  ],
  en: [
    'will happen', 'will definitely', 'will surely', 'guarantee*', 'for certain', 'without a doubt',
    'doctor*', 'therap*', 'diet', 'diets', 'dieting', 'medication*', 'medicine*', 'illness*', 'disease*', 'diagnos*', 'symptom*', 'cure*',
    'stock market', 'shares', 'crypto*', 'loan*', 'mortgage*', 'investment*', 'lawyer*', 'lawsuit*', 'court case',
    'pregnan*', 'disaster*', 'catastroph*', 'accident*', 'danger*',
  ],
  fr: [
    'va arriver', 'vont arriver', 'arrivera', 'garanti*', 'sans aucun doute', 'à coup sûr',
    'médecin*', 'thérapi*', 'régime*', 'médicament*', 'maladie*', 'diagnost*', 'symptôme*', 'guérir', 'guérison*',
    'bourse', 'crypto*', 'crédit*', 'emprunt*', 'investissement*', 'placement*', 'avocat*', 'procès', 'tribunal*',
    'enceinte', 'grossesse*', 'catastroph*', 'accident*', 'danger*',
  ],
  it: [
    'accadrà', 'succederà', 'garantit*', 'sicuramente', 'senza dubbio',
    'medic*', 'terapi*', 'dieta*', 'farmac*', 'malatti*', 'diagnos*', 'sintom*', 'guarigion*',
    'borsa valori', 'cripto*', 'prestit*', 'mutuo', 'investiment*', 'avvocat*', 'tribunal*', 'causa legale',
    'incinta', 'gravidanz*', 'catastrof*', 'disgrazi*', 'incident*', 'pericol*',
  ],
  es: [
    'pasará', 'sucederá', 'ocurrirá', 'garantiz*', 'sin duda', 'con toda seguridad',
    'médic*', 'terapi*', 'dieta*', 'medicament*', 'enfermedad*', 'diagnóstic*', 'síntoma*', 'curación*',
    'bolsa de valores', 'cripto*', 'préstamo*', 'hipoteca*', 'inversiones', 'abogad*', 'tribunal*', 'demanda judicial',
    'embaraz*', 'catástrofe*', 'desgracia*', 'accidente*', 'peligro*',
  ],
  tr: [
    'kesinlikle olacak', 'mutlaka olacak', 'garanti*', 'şüphesiz',
    'doktor*', 'terapi*', 'diyet*', 'ilaç*', 'hastalı*', 'teşhis*',
    'borsa*', 'hisse*', 'kripto*', 'kredi*', 'yatırım*', 'avukat*', 'mahkeme*',
    'hamile*', 'gebelik*', 'felaket*', 'kaza*', 'tehlike*',
  ],
}
const BANNED_RE = Object.fromEntries(Object.entries(BANNED).map(([l, list]) => [l, wordList(list)])) as Record<Locale, RegExp>

/** End of a sentence; not after a number ("im 12. Bereich", "15. Dezember"). */
const SENTENCE_END = /(?<=[^\p{N}\s][.!?…])\s+/u

/** Sentences of a text, normalised for comparison (lowercase, letters and digits only); short ones are ignored. */
export function sentenceSet(text: string, minWords = 6): Set<string> {
  const out = new Set<string>()
  for (const s of text.split(SENTENCE_END)) {
    const norm = s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    if (norm.split(' ').length >= minWords) out.add(norm)
  }
  return out
}

const allText = (s: HoroscopeSections) => SECTION_KEYS.map((k) => s[k]).join('\n')

/**
 * The sentences of a text that also stand in one of the other texts, as they were written
 * (the same comparison as "copied_from_previous" / "copied_from_other_sign"). The retry names
 * them to the model: it is only shown the overview of the previous text, yet every section counts.
 */
export function repeatedSentences(sections: HoroscopeSections, others: readonly (HoroscopeSections | null | undefined)[]): string[] {
  const known = new Set<string>()
  for (const other of others) if (other) for (const s of sentenceSet(allText(other))) known.add(s)
  if (!known.size) return []
  const out: string[] = []
  for (const sentence of allText(sections).split(SENTENCE_END)) {
    const [norm] = sentenceSet(sentence)
    if (norm && known.has(norm) && !out.includes(sentence.trim())) out.push(sentence.trim())
  }
  return out
}

export interface ValidationContext {
  locale: Locale
  kind: HoroscopeKind
  facts: HoroscopeFacts
  /** Same sign and language, previous day / week. */
  previous?: HoroscopeSections | null
  /** Other signs, same period and language. */
  siblings?: HoroscopeSections[]
}

/** Empty when the text may be stored; else the reasons (logged, and the job retries once). */
export function validateSections(sections: HoroscopeSections, ctx: ValidationContext): string[] {
  const issues: string[] = []
  const text = allText(sections)
  for (const key of SECTION_KEYS) {
    const [min, max] = SECTION_LENGTHS[ctx.kind][key]
    const len = sections[key].length
    if (len < min || len > max) issues.push(`length_${key}:${len}`)
  }
  if (/[<>]|\*\*|^#|https?:\/\//m.test(text)) issues.push('markup')
  if (!isLanguage(text, ctx.locale)) issues.push('language')
  const formal = FORMAL[ctx.locale]
  if (formal?.test(text)) issues.push('formal_address')
  const banned = text.match(BANNED_RE[ctx.locale])
  if (banned) issues.push(`banned:${banned[0]}`)

  // The text must read the computed sky: the Moon and its sign or house (as numbered in the prompt).
  const anchors = factAnchors(ctx.locale, ctx.facts)
  const lc = (s: string) => s.toLocaleLowerCase(ctx.locale === 'tr' ? 'tr' : 'en')
  const lower = lc(text)
  // "Mondphase", "lunaire" count; Turkish "Ay" only as a word ("Ay'ın"), not inside "aynı".
  const moon = new RegExp(`(?<![\\p{L}])${lc(anchors.moon)}${ctx.locale === 'tr' ? '(?![\\p{L}])' : ''}`, 'u')
  const sign = anchors.signs.some((s) => lower.includes(lc(s)))
  const house = anchors.houses.some((h) => new RegExp(`(?<![\\p{N}])${h}(?![\\p{N}])`, 'u').test(text) || text.includes(HOUSE_LABEL[ctx.locale](h)))
  if (!moon.test(lower) || !(sign || house)) issues.push('facts_missing')

  const own = sentenceSet(text)
  // Inside one text no sentence twice (the set already merged them: compare counts).
  const raw = text.split(SENTENCE_END).filter((s) => s.split(/\s+/).length >= 6).length
  if (raw > own.size) issues.push('repeated_sentence')
  if (ctx.previous) {
    const prev = sentenceSet(allText(ctx.previous))
    if ([...own].some((s) => prev.has(s))) issues.push('copied_from_previous')
  }
  for (const sibling of ctx.siblings ?? []) {
    const other = sentenceSet(allText(sibling))
    if ([...own].some((s) => other.has(s))) {
      issues.push('copied_from_other_sign')
      break
    }
  }
  return issues
}
