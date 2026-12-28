/**
 * One name per suit (client decision 2026-12-13): Spanish says "Bastos", never "Varas";
 * French says "Deniers", never "Pentacles". The repo's own texts were changed at the source;
 * this normaliser covers the texts stored in MongoDB (card articles, lexicon entries, CMS and
 * blog texts), which are not rewritten in the database but corrected when they are read.
 *
 * URLs are never touched: markdown link targets, bare URLs, href/src attributes and site paths
 * (/es/guia/cartas/diez-de-varas-tarot-amor/) keep their slugs, so no indexed URL changes.
 *
 * Spanish grammar: "Varas" is feminine, "Bastos" masculine, so the determiner in front of the
 * suit name changes with it ("las Varas" → "los Bastos", "estas Varas" → "estos Bastos").
 * Only the capitalised suit name and unambiguous lowercase suit phrases ("palo de varas",
 * "cinco de varas") change; lowercase "varas" on its own (the rods in the card image) stays.
 *
 * French: "Pentacles"/"Deniers" are both masculine plural (singular "pentacle"/"denier"), so a
 * plain word swap keeps the grammar; it covers the objects in the image too ("tient un denier").
 *
 * Turkish: the lexicon texts of four court cards still say "Değnek Uşağı" (page/servant) where the
 * card is called "Asaların Prensi" in its own heading and everywhere else, one of them with a stray
 * Chinese character inside the word. Two CMS phrases on the Turkish home page are corrected with
 * them: "dürtüler" (urges) for impulses, and the formal "siz" where the site says "sen".
 *
 * Pure module, no imports.
 */

type SuitLocale = 'es' | 'fr' | 'tr'

const isSuitLocale = (locale: string): locale is SuitLocale => locale === 'es' || locale === 'fr' || locale === 'tr'

/** Segments that are URLs or paths: left exactly as they are. */
const PROTECTED =
  /\]\([^)]*\)|\bhttps?:\/\/[^\s<>"')\]]+|\b(?:href|src)\s*=\s*(?:"[^"]*"|'[^']*')|(?<![\p{L}\p{N}])\/(?:es|fr|de|en|it|tr)\/[^\s<>"')\]]*/gu

/** No letter, digit or URL/slug character on either side. */
const B = '(?<![\\p{L}\\p{N}_./-])'
const E = '(?![\\p{L}\\p{N}_/-])'

/** Feminine plural determiner → masculine ("las" → "los", "Estas" → "Estos", "TODAS LAS" → "TODOS LOS"). */
const masculine = (det: string) => det.replace(/as(?![\p{L}])/gu, 'os').replace(/AS(?![\p{L}])/gu, 'OS')

/** Feminine plural determiners, lowercase, capitalised and upper case (the match is case-sensitive). */
const ES_DETERMINERS = `(?:${['todas las', 'las', 'estas', 'esas', 'aquellas', 'otras', 'algunas', 'muchas', 'pocas', 'unas', 'nuestras', 'vuestras']
  .flatMap((d) => [d, d[0].toUpperCase() + d.slice(1), d.toUpperCase()])
  .map((d) => d.replace(' ', '\\s+'))
  .join('|')})`
const ES_RANKS = '(?:as|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|sota|paje|caballero|reina|rey|\\d{1,2}|palo|cartas?|arcanos\\s+menores)'

/**
 * "<rank> de <suit> (<intro> <rank> de <suit|old>)": groups 1 = what stays, 2 = its rank,
 * 3 = the rank in the parenthesis. Case-insensitive.
 */
const dropRepeat = (suit: string, again: string, intro: string, article: string) =>
  new RegExp(`((?:(\\p{L}+)\\s+de\\s+)?${suit}(?:\\*\\*|_)?)\\s*\\(${intro}\\s+(?:(\\p{L}+)\\s+de\\s+)?(?:${article}\\s+)?${again}\\)`, 'giu')

/** Drops the parenthesis only when it names the same card ("As … (o As …)") or just the suit. */
const keepOtherRank = (match: string, head: string, rank?: string, altRank?: string) =>
  altRank && altRank.toLowerCase() !== rank?.toLowerCase() ? match : head

const ES_RULES: [RegExp, string | ((...m: string[]) => string)][] = [
  // "las Varas" → "los Bastos", "Estas **Varas**" → "Estos **Bastos**" (determiner agrees).
  [new RegExp(`${B}(${ES_DETERMINERS})(\\s+)(\\*\\*|_)?(Varas|VARAS)${E}`, 'gu'), (_m, det, sp, em = '', w) => `${masculine(det)}${sp}${em}${w === 'VARAS' ? 'BASTOS' : 'Bastos'}`],
  // The suit name everywhere else: "Diez de Varas", "palo de Varas", "Arcanos Menores Varas".
  [new RegExp(`${B}Varas${E}`, 'gu'), 'Bastos'],
  [new RegExp(`${B}VARAS${E}`, 'gu'), 'BASTOS'],
  // Lowercase only where it is clearly the suit: "palo de varas", "cartas de varas", "cinco de varas".
  [new RegExp(`${B}(${ES_RANKS}\\s+de\\s+)varas${E}`, 'giu'), (_m, head) => `${head}bastos`],
  // The old name given as an alternative is now the same word: "As de Bastos (o Varas)",
  // "As de Varas (también llamado As de Bastos)", "palo de varas (o bastos)" → drop the repeat.
  // A different rank stays: "Sota de Bastos (también conocida como Paje de Bastos)".
  [dropRepeat('bastos', '(?:bastos|varas)', '(?:o|también\\s+(?:llamad|conocid)[oa]s?(?:\\s+como)?)', 'los'), keepOtherRank],
  [new RegExp(`(bastos(?:\\*\\*|_)?)\\s+o\\s+(?:bastos|varas)${E}`, 'giu'), (_m, head) => head],
]

const FR_RULES: [RegExp, string | ((...m: string[]) => string)][] = [
  [new RegExp(`${B}PENTACLE(S?)${E}`, 'gu'), (_m, s) => `DENIER${s}`],
  [new RegExp(`${B}Pentacle(s?)${E}`, 'gu'), (_m, s) => `Denier${s}`],
  [new RegExp(`${B}pentacle(s?)${E}`, 'gu'), (_m, s) => `denier${s}`],
  // "Deniers (ou Pentacles)", "As de Pentacles (ou As de Deniers)", "Deniers (aussi appelés Pentacles)".
  [dropRepeat('deniers', 'deniers', '(?:ou|aussi\\s+appelés|appelés\\s+aussi|ou\\s+encore)', 'les'), keepOtherRank],
  [new RegExp(`(deniers(?:\\*\\*|_)?)\\s+ou\\s+deniers${E}`, 'giu'), (_m, head) => head],
  // "Les Pentacles, que l'on appelle aussi Deniers, relèvent…" → "Les Deniers relèvent…".
  [new RegExp(`(deniers),\\s+(?:qu['’]on|que\\s+l['’]on)\\s+(?:les\\s+)?appelle\\s+aussi\\s+(?:les\\s+)?deniers,?`, 'giu'), (_m, head) => head],
]

const TR_SUIT: Record<string, string> = { Değnek: 'Asaların', Asa: 'Asaların', Kupa: 'Kupaların', Kılıç: 'Kılıçların', Tılsım: 'Tılsımların' }
const TR_RULES: typeof ES_RULES = [
  // "Tılsım破uşağı" → "Tılsım Uşağı".
  [/(\p{L})[\u3400-\u9fff]+uşağı/gu, (_m, before) => `${before} Uşağı`],
  // "Değnek Uşağı" and "Asaların Uşağı" → "Asaların Prensi".
  [new RegExp(`${B}(Değnek|Asa|Kupa|Kılıç|Tılsım)(?:lerin|ların)?\\s+[Uu]şağı(?![\\p{L}\\p{N}_/-])`, 'gu'), (_m, suit) => `${TR_SUIT[suit]} Prensi`],
  [/tarot ve astroloji tabanlı dürtüler/gu, 'tarot ve astrolojiden ilhamlar'],
  [/Falınız için hazır mısınız\?/gu, 'Falın için hazır mısın?'],
  [/Kartların bilgeliğini keşfedin/gu, 'Kartların bilgeliğini keşfet'],
]

const RULES: Record<SuitLocale, { quick: RegExp; rules: typeof ES_RULES }> = {
  es: { quick: /varas/i, rules: ES_RULES },
  fr: { quick: /pentacle/i, rules: FR_RULES },
  tr: { quick: /uşağı|dürtüler|Falınız|keşfedin/i, rules: TR_RULES },
}

function applyRules(text: string, rules: typeof ES_RULES): string {
  let out = text
  for (const [re, to] of rules) out = out.replace(re, to as (substring: string, ...args: string[]) => string)
  return out
}

/** The text with the suit name the site uses in that language; other languages unchanged. */
export function normalizeSuitNames(locale: string, text: string): string {
  if (!isSuitLocale(locale) || !text) return text
  const { quick, rules } = RULES[locale]
  if (!quick.test(text)) return text
  let out = ''
  let last = 0
  for (const m of text.matchAll(PROTECTED)) {
    out += applyRules(text.slice(last, m.index), rules) + m[0]
    last = m.index! + m[0].length
  }
  return out + applyRules(text.slice(last), rules)
}

/** Keys whose values are identifiers or addresses, never display text. */
const SKIP_KEYS = new Set(['id', '_id', 'slug', 'lang', 'locale', 'context', 'href', 'url', 'path', 'imageUrl', 'featuredImageUrl', 'pageKey', 'sectionKey', 'contentType', 'category'])

/**
 * Every display string inside a content row (nested lists and objects included), for one
 * language. Returns the same reference when nothing changes; Dates and other class
 * instances are kept as they are.
 */
export function normalizeSuitNamesDeep<T>(locale: string, value: T): T {
  if (!isSuitLocale(locale)) return value
  return walk(locale, value) as T
}

function walk(locale: SuitLocale, value: unknown): unknown {
  if (typeof value === 'string') return normalizeSuitNames(locale, value)
  if (Array.isArray(value)) {
    let changed = false
    const out = value.map((v) => {
      const n = walk(locale, v)
      if (n !== v) changed = true
      return n
    })
    return changed ? out : value
  }
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    let changed = false
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) {
      const n = SKIP_KEYS.has(k) ? v : walk(locale, v)
      if (n !== v) changed = true
      out[k] = n
    }
    return changed ? out : value
  }
  return value
}
