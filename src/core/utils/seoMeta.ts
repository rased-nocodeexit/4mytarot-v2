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
import { looksGerman } from './looksGerman'

/** Google shows roughly 60 characters of a title and 155–160 of a description. */
export const TITLE_MAX = 65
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

const LEXICON_TITLES: Record<Language, ((card: string) => string)[]> = {
  de: [
    (c) => `${c} Tarot Bedeutung: aufrecht, umgekehrt, Liebe & Ja/Nein`,
    (c) => `${c} Tarot Bedeutung: aufrecht, umgekehrt & Liebe`,
    (c) => `${c} Tarot Bedeutung`,
  ],
  en: [
    (c) => `${c} Tarot Card Meaning: Upright, Reversed, Love & Yes/No`,
    (c) => `${c} Tarot Meaning: Upright, Reversed & Love`,
    (c) => `${c} Tarot Card Meaning`,
  ],
  es: [
    (c) => `${c} en el Tarot: significado, invertida, amor y sí/no`,
    (c) => `${c} en el Tarot: significado, invertida y amor`,
    (c) => `${c}: significado en el Tarot`,
  ],
  it: [
    (c) => `${c} nei Tarocchi: significato, rovesciata, amore e sì/no`,
    (c) => `${c} nei Tarocchi: significato, rovesciata e amore`,
    (c) => `${c}: significato nei Tarocchi`,
  ],
  fr: [
    (c) => `${c} au Tarot : signification, inversée, amour et oui/non`,
    (c) => `${c} au Tarot : signification, inversée et amour`,
    (c) => `${c} : signification au Tarot`,
  ],
  tr: [
    (c) => `${c} Tarot Kartı Anlamı: Düz, Ters, Aşk ve Evet/Hayır`,
    (c) => `${c} Tarot Anlamı: Düz, Ters ve Aşk`,
    (c) => `${c} Tarot Kartı Anlamı`,
  ],
}

/** The longest lexicon title variant that fits TITLE_MAX. */
export function lexiconTitle(language: Language, card: string): string {
  const variants = LEXICON_TITLES[language].map((f) => f(card))
  return variants.find((v) => v.length <= TITLE_MAX) ?? variants[variants.length - 1]
}

const LEXICON_DESCRIPTION_LEAD: Record<Language, (card: string) => string> = {
  de: (c) => `${c} im Tarot: Bedeutung aufrecht und umgekehrt, in Liebe und Beruf und als Ja/Nein-Antwort.`,
  en: (c) => `${c} in tarot: upright and reversed meaning, love and career, and yes/no answer.`,
  es: (c) => `${c} en el tarot: significado al derecho e invertida, amor, trabajo y respuesta sí/no.`,
  it: (c) => `${c} nei tarocchi: significato dritto e rovesciato, amore, lavoro e risposta sì/no.`,
  fr: (c) => `${c} au tarot : signification à l'endroit et inversée, amour, travail et réponse oui/non.`,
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
    love: [(c) => `${c} Tarot: significado en el amor e invertida`, (c) => `${c} Tarot: significado en el amor`, (c) => `${c} Tarot amor`],
    career: [(c) => `${c} Tarot: significado en el trabajo e invertida`, (c) => `${c} Tarot: significado en el trabajo`, (c) => `${c} Tarot trabajo`],
    spirituality: [(c) => `${c} Tarot: significado espiritual e invertida`, (c) => `${c} Tarot: significado espiritual`],
    decision: [(c) => `${c} Tarot: significado en decisiones e invertida`, (c) => `${c} Tarot: significado en decisiones`, (c) => `${c} Tarot decisiones`],
  },
  it: {
    love: [(c) => `${c} Tarocchi: significato in amore, dritta e rovescio`, (c) => `${c} Tarocchi: significato in amore`, (c) => `${c} Tarocchi amore`],
    career: [(c) => `${c} Tarocchi: significato nel lavoro, dritta e rovescio`, (c) => `${c} Tarocchi: significato nel lavoro`, (c) => `${c} Tarocchi lavoro`],
    spirituality: [(c) => `${c} Tarocchi: significato spirituale, dritta e rovescio`, (c) => `${c} Tarocchi: significato spirituale`],
    decision: [(c) => `${c} Tarocchi: significato nelle decisioni e rovescio`, (c) => `${c} Tarocchi: significato nelle decisioni`, (c) => `${c} Tarocchi decisioni`],
  },
  fr: {
    love: [(c) => `${c} Tarot : signification en amour et à l'envers`, (c) => `${c} Tarot : signification en amour`, (c) => `${c} Tarot amour`],
    career: [(c) => `${c} Tarot : signification au travail et à l'envers`, (c) => `${c} Tarot : signification au travail`, (c) => `${c} Tarot travail`],
    spirituality: [(c) => `${c} Tarot : signification spirituelle et à l'envers`, (c) => `${c} Tarot : signification spirituelle`],
    decision: [(c) => `${c} Tarot : signification pour une décision`, (c) => `${c} Tarot décision`],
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
  es: (t) => `${t}: al derecho e invertida, el mensaje de la carta y consejos concretos para tu situación.`,
  it: (t) => `${t}: dritta e rovesciata, il messaggio della carta e consigli concreti per la tua situazione.`,
  fr: (t) => `${t} : à l'endroit et inversée, le message de la carte et des conseils concrets pour ta situation.`,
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
  fr: { love: 'en amour', career: 'au travail', spirituality: 'sur le plan spirituel', decision: 'dans une décision' },
  tr: { love: 'aşkta', career: 'kariyerde', spirituality: 'maneviyatta', decision: 'kararlarda' },
}

const ARTICLE_TEASERS: Record<Language, (card: string, area: string) => string> = {
  de: (c, a) => `Was ${c} ${a} bedeutet – aufrecht und umgekehrt, mit konkreten Impulsen für deine Situation.`,
  en: (c, a) => `What ${c} means ${a}: upright and reversed, with practical guidance for your situation.`,
  es: (c, a) => `Qué significa ${c} ${a}: al derecho e invertida, con consejos concretos para tu situación.`,
  it: (c, a) => `Cosa significa ${c} ${a}: dritta e rovesciata, con consigli concreti per la tua situazione.`,
  fr: (c, a) => `Ce que signifie ${c} ${a} : à l'endroit et inversée, avec des conseils concrets pour ta situation.`,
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
  es: 'Guía de Tarot | 4mytarot',
  it: 'Guida ai Tarocchi | 4mytarot',
  fr: 'Guide du Tarot | 4mytarot',
  tr: 'Tarot Rehberi | 4mytarot',
}

/** <title> of a guide article: short titles ("Was ist Tarot?") get the section name. */
export function guideTitle(language: Language, title: string): string {
  const long = `${title} – ${GUIDE_SUFFIX[language]}`
  return title.length < 40 && long.length <= TITLE_MAX + 5 ? long : title
}
