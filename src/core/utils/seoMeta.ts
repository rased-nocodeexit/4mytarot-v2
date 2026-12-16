/**
 * <title> / meta description for the database-driven card pages (lexicon entries, card
 * articles). Shared by the React pages and scripts/prerender-db-pages.ts so the snapshot
 * and the hydrated page say the same thing.
 *
 * Database text is used when it is usable: in the page's language (see looksGerman.ts) and
 * long enough to be a real snippet. Otherwise a localized template built around the query
 * people type ("Der Mond Tarot Bedeutung im Beruf") takes its place, so no page ships a
 * 20-character title or a German description under an Italian URL.
 *
 * Pure module.
 */
import type { Language } from '../i18n/types'
import type { CardContext } from './cardLinks'
import { cardNumeral } from './cardNumerals'
import { looksGerman } from './looksGerman'

/** Google shows roughly 60 characters of a title and 155–160 of a description. */
export const TITLE_MAX = 60
export const DESCRIPTION_MAX = 160
const DESCRIPTION_MIN = 90

// Titles are short, so they are judged on fewer words ("Der Magier im Tarot: Kluge
// Entscheidungen treffen" sat on an English page).
const usable = (language: Language, text: string | null | undefined, minWords = 8): text is string =>
  !!text && (language === 'de' || !looksGerman(text, minWords))

/** Strip markdown and collapse whitespace. */
export function plainText(markdown: string | null | undefined): string {
  return (markdown || '')
    .replace(/^#{1,6}\s+.*$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>|]/g, '')
    .replace(/^\s*[-+]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Shorten to at most `max` characters: whole sentences when they fit, otherwise whole words.
 */
export function clampText(text: string, max = DESCRIPTION_MAX): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
  if (sentenceEnd >= DESCRIPTION_MIN - 10) return cut.slice(0, sentenceEnd + 1)
  const wordEnd = cut.lastIndexOf(' ')
  return `${cut.slice(0, wordEnd > 0 ? wordEnd : max - 1).replace(/[,;:–-]+$/, '')}…`
}

// ── Lexicon ─────────────────────────────────────────────────────────────────

/**
 * Lexicon title variants, longest first; the first that fits TITLE_MAX is used. Each one leads
 * with the card and the word people type after it in that language (market research 2026-12-14:
 * "meaning", "significado", "significato", "signification", "anlamı", "Bedeutung").
 */
const LEXICON_TITLES: Record<Language, ((card: string) => string)[]> = {
  de: [
    (c) => `${c} Tarot Bedeutung: aufrecht, umgekehrt, Liebe & Ja/Nein`,
    (c) => `${c} Tarot Bedeutung: umgekehrt, Liebe & Ja/Nein`,
    (c) => `${c} Tarot Bedeutung: umgekehrt & Liebe`,
    (c) => `${c} Tarot Bedeutung`,
  ],
  en: [
    (c) => `${c} Tarot Card Meaning: Reversed, Love & Yes or No`,
    (c) => `${c} Tarot Meaning: Reversed, Love & Yes or No`,
    (c) => `${c} Tarot Meaning: Reversed & Love`,
    (c) => `${c} Tarot Card Meaning`,
  ],
  es: [
    (c) => `${c} tarot: significado, invertida, amor y sí o no`,
    (c) => `${c} tarot: significado, invertida y amor`,
    (c) => `${c} tarot: significado`,
  ],
  it: [
    (c) => `${c} tarocchi: significato, rovesciata, amore e sì o no`,
    (c) => `${c} tarocchi: significato, amore e sì o no`,
    (c) => `${c} tarocchi: significato e amore`,
    (c) => `${c} tarocchi: significato`,
  ],
  fr: [
    (c) => `${c} tarot : signification, à l'envers, amour, oui ou non`,
    (c) => `${c} tarot : signification, amour, oui ou non`,
    (c) => `${c} tarot : signification et amour`,
    (c) => `${c} tarot : signification`,
  ],
  tr: [
    (c) => `${c} Tarot Kartı Anlamı: Ters, Aşk, Evet Hayır`,
    (c) => `${c} Tarot Anlamı: Ters, Aşk, Evet Hayır`,
    (c) => `${c} Tarot Anlamı: Ters ve Aşk`,
    (c) => `${c} Tarot Kartı Anlamı`,
  ],
}

/**
 * The names people type for a card when the deck's name differs (market research TR, T1):
 * "joker kartı anlamı", "azize tarot", "aziz tarot", "araba tarot". Keyed by card id.
 */
export const CARD_ALIASES: Partial<Record<Language, Partial<Record<number, string>>>> = {
  tr: { 0: 'Joker', 2: 'Azize', 5: 'Aziz', 7: 'Araba' },
}

/** "Deli (Joker)" where people search for another name, else the card name. */
export function cardWithAlias(language: Language, card: string, cardId?: number): string {
  const alias = cardId === undefined ? undefined : CARD_ALIASES[language]?.[cardId]
  return alias && !card.includes(alias) ? `${card} (${alias})` : card
}

/**
 * Titles of the cards Two to Ten: always the name, its digit form and the meaning word, then as
 * much of the promise as fits ("Vier der Kelche (4 Kelche) Tarot Bedeutung: umgekehrt, Liebe").
 */
const NUMERAL_TITLES: Record<Language, { base: string; tails: string[] }> = {
  de: { base: ' Tarot Bedeutung', tails: [': umgekehrt & Liebe', ': umgekehrt, Liebe', ': umgekehrt', ''] },
  en: { base: ' Tarot Meaning', tails: [': Reversed & Love', ': Reversed, Love', ': Reversed', ''] },
  es: { base: ' tarot: significado', tails: [', invertida y amor', ' e invertida', ' y amor', ''] },
  it: { base: ' tarocchi: significato', tails: [', rovesciata e amore', ' e amore', ''] },
  fr: { base: ' tarot : signification', tails: [", à l'envers, amour", ' et amour', ''] },
  tr: { base: ' Tarot Anlamı', tails: [': Ters ve Aşk', ': Ters, Aşk', ': Ters', ''] },
}

/** The longest lexicon title variant that fits TITLE_MAX (with the digit form or the search alias of the card, if any). */
export function lexiconTitle(language: Language, card: string, cardId?: number): string {
  const numeral = cardId === undefined ? null : cardNumeral(language, cardId)
  if (numeral) {
    const { base, tails } = NUMERAL_TITLES[language]
    const title = tails.map((tail) => `${card} (${numeral})${base}${tail}`).find((v) => v.length <= TITLE_MAX)
    if (title) return title
  }
  const name = cardWithAlias(language, card, cardId)
  const variants = [...LEXICON_TITLES[language].map((f) => f(name)), ...(name === card ? [] : LEXICON_TITLES[language].map((f) => f(card)))]
  return variants.find((v) => v.length <= TITLE_MAX) ?? variants[variants.length - 1]
}

/** The word people type after a card name, per language: a lexicon title must contain it. */
export const MEANING_WORD: Record<Language, string> = {
  de: 'Bedeutung',
  en: 'Meaning',
  es: 'significado',
  it: 'significato',
  fr: 'signification',
  tr: 'Anlamı',
}

/**
 * A hand-written title (the deep dive's front matter) is kept when it already has the meaning
 * word (and the digit form or the search alias of the card, if it has one) and fits; otherwise the
 * template above is used.
 */
export function lexiconTitleFor(language: Language, card: string, cardId: number, written?: string | null): string {
  const w = written?.replace(/\s+/g, ' ').trim()
  const alias = cardNumeral(language, cardId) ?? CARD_ALIASES[language]?.[cardId]
  const fits = !!w && w.length <= TITLE_MAX && w.toLowerCase().includes(MEANING_WORD[language].toLowerCase())
  if (fits && (!alias || w.includes(alias))) return w
  return lexiconTitle(language, card, cardId)
}

const LEXICON_DESCRIPTION_LEAD: Record<Language, (card: string) => string> = {
  de: (c) => `${c} im Tarot: Bedeutung aufrecht und umgekehrt, in Liebe und Beruf und als Ja/Nein-Antwort.`,
  en: (c) => `${c} in tarot: upright and reversed meaning, love and career, and yes/no answer.`,
  es: (c) => `${c} en el tarot: significado al derecho e invertida, amor, trabajo y respuesta de sí o no.`,
  it: (c) => `${c} nei tarocchi: significato dritto e rovesciato, amore, lavoro e risposta sì o no.`,
  fr: (c) => `${c} au tarot : signification à l'endroit et inversée, en amour, au travail et en réponse oui ou non.`,
  tr: (c) => `${c} tarot kartı: düz ve ters anlamı, aşk, kariyer ve evet/hayır cevabı.`,
}

/**
 * Meta description of a lexicon entry. `dbDescription` is the row's meta_description,
 * `fallbackText` the first paragraph the page shows.
 */
export function lexiconDescription(
  language: Language,
  card: string,
  dbDescription: string | null | undefined,
  fallbackText: string | null | undefined
): string {
  if (usable(language, dbDescription) && dbDescription.length >= DESCRIPTION_MIN)
    return clampText(dbDescription)
  const lead = LEXICON_DESCRIPTION_LEAD[language](card)
  const tail = usable(language, fallbackText) ? fallbackText : ''
  return clampText(tail ? `${lead} ${tail}` : lead)
}

// ── Card articles ───────────────────────────────────────────────────────────

/**
 * Title-tag variants per area, longest first; the first that fits TITLE_MAX is used. Built
 * on the Google autocomplete phrasing of Oct 2026 ("der turm tarot liebe", "the tower tarot
 * reversed", "la torre tarot significado amor", "la torre tarocchi rovescio", "la maison
 * dieu tarot à l'envers", "kule tarot aşk anlamı"): card + "Tarot" + area first, then the
 * upright/reversed promise every article keeps.
 */
const ARTICLE_TITLES: Record<Language, Record<CardContext, ((card: string) => string)[]>> = {
  de: {
    love: [(c) => `${c} Tarot Liebe: Bedeutung aufrecht & umgekehrt`, (c) => `${c} Tarot Liebe: Bedeutung & Deutung`, (c) => `${c} Tarot Liebe Bedeutung`],
    career: [(c) => `${c} Tarot Beruf: Bedeutung aufrecht & umgekehrt`, (c) => `${c} Tarot Beruf: Bedeutung & Deutung`, (c) => `${c} Tarot Beruf Bedeutung`],
    spirituality: [(c) => `${c} Tarot: spirituelle Bedeutung aufrecht & umgekehrt`, (c) => `${c} Tarot: spirituelle Bedeutung`],
    decision: [(c) => `${c} Tarot Entscheidung: Bedeutung aufrecht & umgekehrt`, (c) => `${c} Tarot Entscheidung: Bedeutung`, (c) => `${c} Tarot Entscheidung`],
  },
  en: {
    love: [(c) => `${c} Tarot Love Meaning: Upright & Reversed`, (c) => `${c} Tarot Love Meaning`],
    career: [(c) => `${c} Tarot Career Meaning: Upright & Reversed`, (c) => `${c} Tarot Career Meaning`],
    spirituality: [(c) => `${c} Tarot Spiritual Meaning: Upright & Reversed`, (c) => `${c} Tarot Spiritual Meaning`],
    decision: [(c) => `${c} Tarot in Decisions: Upright & Reversed Meaning`, (c) => `${c} Tarot Decision Meaning`],
  },
  es: {
    love: [(c) => `${c} tarot: significado en el amor, también invertida`, (c) => `${c} tarot: significado en el amor e invertida`, (c) => `${c} tarot: significado en el amor`, (c) => `${c} tarot amor`],
    career: [(c) => `${c} tarot: significado en el trabajo, también invertida`, (c) => `${c} tarot: significado en el trabajo e invertida`, (c) => `${c} tarot: significado en el trabajo`, (c) => `${c} tarot trabajo`],
    spirituality: [(c) => `${c} tarot: significado espiritual, también invertida`, (c) => `${c} tarot: significado espiritual e invertida`, (c) => `${c} tarot: significado espiritual`],
    decision: [(c) => `${c} tarot: significado en las decisiones, también invertida`, (c) => `${c} tarot: significado en las decisiones e invertida`, (c) => `${c} tarot: significado en las decisiones`, (c) => `${c} tarot decisiones`],
  },
  it: {
    love: [(c) => `${c} nei tarocchi: significato in amore, dritta e rovesciata`, (c) => `${c} nei tarocchi: significato in amore`, (c) => `${c} tarocchi: significato in amore`, (c) => `${c} tarocchi amore`],
    career: [(c) => `${c} nei tarocchi: significato nel lavoro, dritta e rovesciata`, (c) => `${c} nei tarocchi: significato nel lavoro`, (c) => `${c} tarocchi: significato nel lavoro`, (c) => `${c} tarocchi lavoro`],
    spirituality: [(c) => `${c} nei tarocchi: significato spirituale, dritta e rovesciata`, (c) => `${c} nei tarocchi: significato spirituale`, (c) => `${c} tarocchi: significato spirituale`],
    decision: [(c) => `${c} nei tarocchi: significato nelle decisioni, dritta e rovesciata`, (c) => `${c} nei tarocchi: significato nelle decisioni`, (c) => `${c} tarocchi: significato nelle decisioni`, (c) => `${c} tarocchi decisioni`],
  },
  fr: {
    love: [(c) => `${c} tarot : signification en amour, aussi à l'envers`, (c) => `${c} tarot : signification en amour`, (c) => `${c} tarot amour`],
    career: [(c) => `${c} tarot : signification au travail, aussi à l'envers`, (c) => `${c} tarot : signification au travail`, (c) => `${c} tarot travail`],
    spirituality: [(c) => `${c} tarot : signification spirituelle, aussi à l'envers`, (c) => `${c} tarot : signification spirituelle`],
    decision: [(c) => `${c} tarot : signification face à une décision`, (c) => `${c} tarot décision`],
  },
  tr: {
    love: [(c) => `${c} Tarot Aşk Anlamı: Düz ve Ters`, (c) => `${c} Tarot Aşk Anlamı`],
    career: [(c) => `${c} Tarot Kariyer Anlamı: Düz ve Ters`, (c) => `${c} Tarot Kariyer Anlamı`],
    spirituality: [(c) => `${c} Tarot Manevi Anlamı: Düz ve Ters`, (c) => `${c} Tarot Manevi Anlamı`],
    decision: [(c) => `${c} Tarot Karar Anlamı: Düz ve Ters`, (c) => `${c} Tarot Karar Anlamı`],
  },
}

const articleTitle = (language: Language, context: CardContext, card: string) => {
  const variants = ARTICLE_TITLES[language][context].map((f) => f(card))
  return variants.find((v) => v.length <= TITLE_MAX) ?? variants[variants.length - 1]
}

const ARTICLE_DESCRIPTIONS: Record<Language, (title: string) => string> = {
  de: (t) => `${t}: aufrecht und umgekehrt, die Botschaft der Karte und konkrete Impulse für deine Situation.`,
  en: (t) => `${t}: upright and reversed, the card's message and practical guidance for your situation.`,
  es: (t) => `${t}. El mensaje de la carta al derecho e invertida, con consejos concretos para tu situación.`,
  it: (t) => `${t}: dritta e rovesciata, il messaggio della carta e consigli concreti per la tua situazione.`,
  fr: (t) => `${t} : à l'endroit et inversée, le message de la carte et des pistes concrètes pour ta situation.`,
  tr: (t) => `${t}: düz ve ters anlamı, kartın mesajı ve durumun için somut öneriler.`,
}

/**
 * <title> of a card article. Always the keyword template (the page's h1 keeps the
 * article's own headline): the stored titles are creative ("Transformation und
 * Erneuerung"), use other card names ("Dos de Vasos") or were German placeholders.
 */
export function cardArticleTitle(language: Language, card: string, context: CardContext): string {
  return articleTitle(language, context, card)
}

/** Meta description of a card article: database text, the article's opening, or the template. */
export function cardArticleDescription(
  language: Language,
  card: string,
  context: CardContext,
  dbDescription: string | null | undefined,
  content: string | null | undefined
): string {
  if (usable(language, dbDescription) && dbDescription.length >= DESCRIPTION_MIN)
    return clampText(dbDescription)
  const opening = plainText(content)
  if (usable(language, opening) && opening.length >= DESCRIPTION_MIN) return clampText(opening)
  return clampText(ARTICLE_DESCRIPTIONS[language](articleTitle(language, context, card)))
}

const TEASER_AREAS: Record<Language, Record<CardContext, string>> = {
  de: { love: 'in der Liebe', career: 'im Beruf', spirituality: 'auf deinem spirituellen Weg', decision: 'bei Entscheidungen' },
  en: { love: 'in love', career: 'in your career', spirituality: 'on your spiritual path', decision: 'in decisions' },
  es: { love: 'en el amor', career: 'en el trabajo', spirituality: 'en lo espiritual', decision: 'en las decisiones' },
  it: { love: 'in amore', career: 'nel lavoro', spirituality: 'nella spiritualità', decision: 'nelle decisioni' },
  fr: { love: 'en amour', career: 'au travail', spirituality: 'sur le plan spirituel', decision: 'face à une décision' },
  tr: { love: 'aşkta', career: 'kariyerde', spirituality: 'maneviyatta', decision: 'kararlarda' },
}

const ARTICLE_TEASERS: Record<Language, (card: string, area: string) => string> = {
  de: (c, a) => `Was ${c} ${a} bedeutet – aufrecht und umgekehrt, mit konkreten Impulsen für deine Situation.`,
  en: (c, a) => `What ${c} means ${a}: upright and reversed, with practical guidance for your situation.`,
  es: (c, a) => `Qué significa ${c} ${a}: al derecho e invertida, con consejos concretos para tu situación.`,
  it: (c, a) => `Cosa significa ${c} ${a}: dritta e rovesciata, con consigli concreti per la tua situazione.`,
  fr: (c, a) => `Ce que signifie ${c} ${a} : à l'endroit et inversée, avec des pistes concrètes pour ta situation.`,
  tr: (c, a) => `${c} ${a} ne anlama gelir? Düz ve ters anlamı, durumun için somut önerilerle.`,
}

/**
 * Short teaser for an article card on a hub page: the row's meta_description when it is in
 * the page's language, otherwise a localized line. Several non-German rows were stored with
 * the generator's German placeholder ("Erfahre die Bedeutung von Le Soleil für Amour").
 * Judged on few words, since the placeholder is a single short sentence.
 */
export function cardArticleTeaser(
  language: Language,
  card: string,
  context: CardContext,
  dbDescription: string | null | undefined
): string {
  if (usable(language, dbDescription, 4)) return dbDescription
  return ARTICLE_TEASERS[language](card, TEASER_AREAS[language][context])
}

// ── Guide articles ──────────────────────────────────────────────────────────

const GUIDE_SUFFIX: Record<Language, string> = {
  de: 'Tarot-Ratgeber | 4mytarot',
  en: 'Tarot Guide | 4mytarot',
  es: 'Guía de tarot | 4mytarot',
  it: 'Guida ai tarocchi | 4mytarot',
  fr: 'Guide du tarot | 4mytarot',
  tr: 'Tarot Rehberi | 4mytarot',
}

/** <title> of a guide article: short titles ("Was ist Tarot?") get the section name. */
export function guideTitle(language: Language, title: string): string {
  const long = `${title} – ${GUIDE_SUFFIX[language]}`
  return title.length < 40 && long.length <= TITLE_MAX + 5 ? long : title
}
