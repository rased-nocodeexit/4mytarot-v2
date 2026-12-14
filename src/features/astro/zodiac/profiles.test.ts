/**
 * Long western sign profiles (content/pages/<lang>/zodiac-<sign>.md) in en, es, fr, it, tr: every
 * language has all 12 signs with every section in the same order, the facts agree with
 * @core/data/zodiacSigns and with each other across languages (dates, element, modality, ruler,
 * opposite sign, Golden Dawn card), the 12-sign compatibility list repeats the comparison tool's
 * own ratings, every link resolves to a live route, and each text fits its market (length, title
 * and description, keyword, informal address, no German, no health or money advice, no paragraph
 * or long sentence shared between two signs).
 *
 * German keeps its essay (content/pages/de/zodiac-<sign>.md) and is not checked here.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ZODIAC_PROFILE_H1 } from '@core/data/astroSeoMeta'
import { ZODIAC_SIGNS, type ZodiacSign } from '@core/data/zodiacSigns'
import { en } from '@core/i18n/translations/en'
import { es } from '@core/i18n/translations/es'
import { fr } from '@core/i18n/translations/fr'
import { it as itTable } from '@core/i18n/translations/it'
import { tr } from '@core/i18n/translations/tr'
import { parseFrontMatter } from '@core/utils/frontMatter'
import { compatibilityMatrix } from '@/features/astro/compat/matrix'
import { WESTERN_SIGNS, WESTERN_SIGN_NAMES, type WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { href, resolvePath } from '@/routes/registry'

type Lang = Exclude<Locale, 'de'>
const LANGS: Lang[] = ['en', 'es', 'fr', 'it', 'tr']
const TABLES: Record<Lang, Record<string, unknown>> = { en, es, fr, it: itTable, tr }
const label = (l: Lang, key: string) => TABLES[l][key] as string

/** A missing file reads as empty, so every check of that sign fails instead of the whole suite. */
const read = (l: Lang, sign: WesternSign) => {
  let source = ''
  try {
    source = readFileSync(join(process.cwd(), 'content', 'pages', l, `zodiac-${sign}.md`), 'utf8')
  } catch {
    // reported by the checks below
  }
  const { meta, body } = parseFrontMatter(source.replace(/\r\n/g, '\n'))
  return { meta, body }
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// ---------------------------------------------------------------------------------------------
// Structure: the H2 sections in this order, with the strengths / challenges H3 inside "traits".
// {S} = the sign name (with an article or contracted preposition where the language needs one),
// {C} = the sign's tarot card under the site's name.
// ---------------------------------------------------------------------------------------------

type Section = 'glance' | 'traits' | 'woman' | 'man' | 'love' | 'friendship' | 'career' | 'compatibility' | 'tarot' | 'rising' | 'faq'
const SECTIONS: Section[] = ['glance', 'traits', 'woman', 'man', 'love', 'friendship', 'career', 'compatibility', 'tarot', 'rising', 'faq']

interface LangSpec {
  /** Optional article / contracted preposition before the sign name. */
  article: string
  /** Case-insensitive heading match (Turkish: exact case, İ/ı do not fold). */
  flags: string
  headings: Record<Section, string>
  strengths: string
  challenges: string
  /** "- **Label:** value" rows of the glance section. */
  glance: { dates: string; element: string; modality: string; ruler: string; symbol: string; opposite: string; card: string }
  /** Must appear in the <title>, the description and the H1 (with the sign name). */
  keyword: RegExp
  words: [number, number]
  informal: RegExp
  formal: RegExp | null
  banned: RegExp
  months: string[]
  /** Day and month of "March 21" / "21 de marzo" / "21 mars" / "21 marzo" / "21 Mart". */
  date: RegExp
  dayFirst: boolean
}

/** Whole words (or prefixes with `prefix`), Unicode-aware: \b only knows ASCII letters. */
const words = (list: string[], flags = 'giu', prefix = false) =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join('|')})${prefix ? '' : '(?![\\p{L}\\p{N}])'}`, flags)

const APOS = "['’]"

const SPEC: Record<Lang, LangSpec> = {
  en: {
    article: '(?:the )?',
    flags: 'iu',
    headings: {
      glance: '{S} at a glance',
      traits: '{S} personality traits',
      woman: 'The {S} woman',
      man: 'The {S} man',
      love: '{S} in love and relationships',
      friendship: '{S} as a friend',
      career: '{S} at work and with money',
      compatibility: '{S} compatibility with all 12 signs',
      tarot: '{S} in tarot: {C}',
      rising: '{S} rising and the Moon in {S}',
      faq: 'Frequently asked questions about {S}',
    },
    strengths: 'Strengths',
    challenges: 'Challenges',
    glance: { dates: 'Dates', element: 'Element', modality: 'Modality', ruler: 'Ruling planet', symbol: 'Symbol', opposite: 'Opposite sign', card: 'Tarot card' },
    keyword: /\btraits\b/i,
    words: [830, 1120],
    informal: words(['you', 'your', 'yours', 'yourself']),
    formal: null,
    banned: words(['doctor', 'therap', 'diet', 'illness', 'disease', 'cure', 'medic', 'diagnos', 'invest in', 'stocks', 'crypto', 'guarantee', 'will definitely'], 'giu', true),
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    date: /(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2})(?!\d)/g,
    dayFirst: false,
  },
  es: {
    article: '',
    flags: 'iu',
    headings: {
      glance: '{S} de un vistazo',
      traits: 'Características de {S}',
      woman: 'La mujer {S}',
      man: 'El hombre {S}',
      love: '{S} en el amor y la pareja',
      friendship: '{S} en la amistad',
      career: '{S} en el trabajo y el dinero',
      compatibility: 'Compatibilidad de {S} con los 12 signos',
      tarot: '{S} en el tarot: {C}',
      rising: 'Ascendente {S} y Luna en {S}',
      faq: 'Preguntas frecuentes sobre {S}',
    },
    strengths: 'Virtudes',
    challenges: 'Defectos',
    glance: { dates: 'Fechas', element: 'Elemento', modality: 'Modalidad', ruler: 'Planeta regente', symbol: 'Símbolo', opposite: 'Signo opuesto', card: 'Carta del tarot' },
    keyword: /características/i,
    words: [830, 1120],
    informal: words(['tú', 'tu', 'tus', 'te', 'ti', 'contigo']),
    formal: words(['usted', 'ustedes']),
    banned: words(['médic', 'terapi', 'dieta', 'enfermedad', 'diagnóstic', 'invierte en', 'invertir en', 'acciones de bolsa', 'criptomoneda', 'garantiz'], 'giu', true),
    months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    date: /(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/gi,
    dayFirst: true,
  },
  fr: {
    article: `(?:le |la |les |l${APOS}|du |des |de la |de l${APOS}|au |aux |à la |à l${APOS})?`,
    flags: 'iu',
    headings: {
      glance: '{S} en bref',
      traits: 'Caractère et personnalité {S}',
      woman: 'La femme {S}',
      man: `L${APOS}homme {S}`,
      love: '{S} en amour',
      friendship: '{S} en amitié',
      career: `{S} au travail et face à l${APOS}argent`,
      compatibility: 'Compatibilité {S} avec les 12 signes',
      tarot: '{S} dans le tarot : {C}',
      rising: 'Ascendant {S} et Lune en {S}',
      faq: 'Questions fréquentes sur {S}',
    },
    strengths: 'Qualités',
    challenges: 'Défauts',
    glance: { dates: 'Dates', element: 'Élément', modality: 'Modalité', ruler: 'Planète maîtresse', symbol: 'Symbole', opposite: 'Signe opposé', card: 'Carte du tarot' },
    keyword: /caractère|caractéristiques/i,
    words: [830, 1120],
    informal: words(['tu', 'te', 't', 'toi', 'ton', 'ta', 'tes']),
    formal: words(['vous', 'votre', 'vos']),
    banned: words(['médecin', 'thérapi', 'régime', 'maladie', 'diagnostic', 'investir en bourse', 'placements boursiers', 'crypto', 'garanti'], 'giu', true),
    months: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    date: /(\d{1,2})(?:er)? (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)/gi,
    dayFirst: true,
  },
  it: {
    article: `(?:il |lo |la |i |gli |l${APOS}|del |dello |della |dei |degli |dell${APOS}|nel |nello |nella |nei |negli |nell${APOS}|sul |sullo |sulla |sui |sugli |sull${APOS})?`,
    flags: 'iu',
    headings: {
      glance: '{S} in breve',
      traits: 'Caratteristiche {S}',
      woman: 'La donna {S}',
      man: `L${APOS}uomo {S}`,
      love: '{S} in amore',
      friendship: '{S} in amicizia',
      career: '{S} nel lavoro e con il denaro',
      compatibility: 'Affinità {S} con i 12 segni',
      tarot: '{S} nei tarocchi: {C}',
      rising: 'Ascendente {S} e Luna in {S}',
      faq: 'Domande frequenti {S}',
    },
    strengths: 'Pregi',
    challenges: 'Difetti',
    glance: { dates: 'Date', element: 'Elemento', modality: 'Modalità', ruler: 'Pianeta dominante', symbol: 'Simbolo', opposite: 'Segno opposto', card: 'Carta dei tarocchi' },
    keyword: /caratteristiche/i,
    words: [830, 1120],
    informal: words(['tu', 'ti', 'te', 'tuo', 'tua', 'tuoi', 'tue']),
    // Courtesy form, capitalised (the texts never start a sentence with "Lei" = she).
    formal: words(['Lei', 'Suo', 'Sua', 'Suoi', 'Sue', 'Voi', 'Vostro', 'Vostra'], 'gu'),
    banned: words(['medic', 'terapi', 'dieta', 'malattia', 'diagnos', 'investi in', 'investire in', 'azioni in borsa', 'cripto', 'garantit'], 'giu', true),
    months: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
    date: /(\d{1,2}) (gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)/gi,
    dayFirst: true,
  },
  tr: {
    article: '',
    flags: 'u',
    headings: {
      glance: '{S} Burcu: Tarihleri, Elementi ve Gezegeni',
      traits: '{S} Burcu Özellikleri',
      woman: '{S} Burcu Kadını',
      man: '{S} Burcu Erkeği',
      love: '{S} Burcu Aşkta ve İlişkide',
      friendship: '{S} Burcu Arkadaşlıkta',
      career: '{S} Burcu İş Hayatında ve Para Konusunda',
      compatibility: '{S} Burcu Uyumu: 12 Burçla İlişkisi',
      tarot: '{S} Burcu ve Tarot: {C}',
      rising: 'Yükselen {S} ve {S} Burcunda Ay',
      faq: '{S} Burcu Hakkında Sık Sorulan Sorular',
    },
    strengths: 'Güçlü Yönleri',
    challenges: 'Zayıf Yönleri',
    glance: { dates: 'Tarihler', element: 'Element', modality: 'Nitelik', ruler: 'Yönetici gezegen', symbol: 'Sembol', opposite: 'Karşıt burç', card: 'Tarot kartı' },
    keyword: /özellikleri/iu,
    words: [680, 920],
    informal: words(['sen', 'senin', 'sana', 'seni', 'sende', 'senden', 'seninle', 'kendin'], 'giu', true),
    // "-siniz" verb endings and "siz" pronouns; "ikiniz" (you two) stays allowed.
    formal: /\p{L}(?:sınız|siniz|sunuz|sünüz)(?!\p{L})|(?<!\p{L})(?:siz|sizin|size|sizi|sizinle)(?!\p{L})/giu,
    banned: words(['doktor', 'terapi', 'diyet', 'hastalık', 'teşhis', 'yatırım yap', 'borsa', 'kripto', 'garanti'], 'giu', true),
    months: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
    date: /(\d{1,2}) (Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık)/g,
    dayFirst: true,
  },
}

/** Golden Dawn: the major arcana card of each sign (card id = the site's Rider-Waite numbering). */
const SIGN_CARD: Record<WesternSign, number> = {
  aries: 4, taurus: 5, gemini: 6, cancer: 7, leo: 8, virgo: 9, libra: 11, scorpio: 13, sagittarius: 14, capricorn: 15, aquarius: 17, pisces: 18,
}
/** The ruling planet's card (Golden Dawn for the seven classical planets; the usual modern attribution for the outer three). */
const RULER_CARD: Record<string, number> = { mars: 16, venus: 3, mercury: 1, moon: 2, sun: 19, jupiter: 10, saturn: 21, uranus: 0, neptune: 12, pluto: 20 }

/** Name and lexicon slug of the major arcana per language, as /<lang>/<lexicon>/ lists them (checked on the dev server 2026-12-14). */
const CARDS: Record<Lang, Record<number, [name: string, slug: string]>> = {
  en: {
    0: ['The Fool', 'the-fool'], 1: ['The Magician', 'the-magician'], 2: ['The High Priestess', 'the-high-priestess'], 3: ['The Empress', 'the-empress'],
    4: ['The Emperor', 'the-emperor'], 5: ['The Hierophant', 'the-hierophant'], 6: ['The Lovers', 'the-lovers'], 7: ['The Chariot', 'the-chariot'],
    8: ['Strength', 'strength'], 9: ['The Hermit', 'the-hermit'], 10: ['Wheel of Fortune', 'wheel-of-fortune'], 11: ['Justice', 'justice'],
    12: ['The Hanged Man', 'the-hanged-man'], 13: ['Death', 'death'], 14: ['Temperance', 'temperance'], 15: ['The Devil', 'the-devil'],
    16: ['The Tower', 'the-tower'], 17: ['The Star', 'the-star'], 18: ['The Moon', 'the-moon'], 19: ['The Sun', 'the-sun'], 20: ['Judgement', 'judgement'], 21: ['The World', 'the-world'],
  },
  es: {
    0: ['El Loco', 'el-loco'], 1: ['El Mago', 'el-mago'], 2: ['La Sacerdotisa', 'la-sacerdotisa'], 3: ['La Emperatriz', 'la-emperatriz'],
    4: ['El Emperador', 'el-emperador'], 5: ['El Hierofante', 'el-hierofante'], 6: ['Los Enamorados', 'los-enamorados'], 7: ['El Carro', 'el-carro'],
    8: ['La Fuerza', 'la-fuerza'], 9: ['El Ermitaño', 'el-ermitano'], 10: ['La Rueda de la Fortuna', 'la-rueda-de-la-fortuna'], 11: ['La Justicia', 'la-justicia'],
    12: ['El Colgado', 'el-colgado'], 13: ['La Muerte', 'la-muerte'], 14: ['La Templanza', 'la-templanza'], 15: ['El Diablo', 'el-diablo'],
    16: ['La Torre', 'la-torre'], 17: ['La Estrella', 'la-estrella'], 18: ['La Luna', 'la-luna'], 19: ['El Sol', 'el-sol'], 20: ['El Juicio', 'el-juicio'], 21: ['El Mundo', 'el-mundo'],
  },
  fr: {
    0: ['Le Mat', 'le-mat'], 1: ['Le Magicien', 'le-bateleur'], 2: ['La Papesse', 'la-papesse'], 3: ["L'Impératrice", 'l-imperatrice'],
    4: ["L'Empereur", 'l-empereur'], 5: ['Le Pape', 'le-hierophante'], 6: ['Les Amoureux', 'les-amoureux'], 7: ['Le Chariot', 'le-chariot'],
    8: ['La Force', 'la-force'], 9: ["L'Hermite", 'l-hermite'], 10: ['La Roue de Fortune', 'la-roue-de-fortune'], 11: ['La Justice', 'la-justice'],
    12: ['Le Pendu', 'le-pendu'], 13: ['La Mort', 'la-mort'], 14: ['La Tempérance', 'la-temperance'], 15: ['Le Diable', 'le-diable'],
    16: ['La Tour', 'la-maison-dieu'], 17: ["L'Étoile", 'l-etoile'], 18: ['La Lune', 'la-lune'], 19: ['Le Soleil', 'le-soleil'], 20: ['Le Jugement', 'le-jugement'], 21: ['Le Monde', 'le-monde'],
  },
  it: {
    0: ['Il Matto', 'il-matto'], 1: ['Il Mago', 'il-mago'], 2: ['La Papessa', 'la-papessa'], 3: ["L'Imperatrice", 'l-imperatrice'],
    4: ["L'Imperatore", 'l-imperatore'], 5: ['Il Papa', 'il-ierofante'], 6: ['Gli Amanti', 'gli-amanti'], 7: ['Il Carro', 'il-carro'],
    8: ['La Forza', 'la-forza'], 9: ["L'Eremita", 'l-eremita'], 10: ['La Ruota della Fortuna', 'la-ruota-della-fortuna'], 11: ['La Giustizia', 'la-giustizia'],
    12: ["L'Appeso", 'l-appeso'], 13: ['La Morte', 'la-morte'], 14: ['La Temperanza', 'la-temperanza'], 15: ['Il Diavolo', 'il-diavolo'],
    16: ['La Torre', 'la-torre'], 17: ['La Stella', 'la-stella'], 18: ['La Luna', 'la-luna'], 19: ['Il Sole', 'il-sole'], 20: ['Il Giudizio', 'il-giudizio'], 21: ['Il Mondo', 'il-mondo'],
  },
  tr: {
    0: ['Deli', 'deli'], 1: ['Büyücü', 'buyucu'], 2: ['Baş Rahibe', 'basrahibe'], 3: ['İmparatoriçe', 'imparatorice'],
    4: ['İmparator', 'imparator'], 5: ['Başrahip', 'hierophant'], 6: ['Aşıklar', 'as-klar'], 7: ['Savaş Arabası', 'savas-arabas'],
    8: ['Güç', 'guc'], 9: ['Ermiş', 'ermis'], 10: ['Kader Çarkı', 'kader-cark'], 11: ['Adalet', 'adalet'],
    12: ['Asılan Adam', 'as-lan-adam'], 13: ['Ölüm', 'olum'], 14: ['Denge', 'denge'], 15: ['Şeytan', 'seytan'],
    16: ['Kule', 'kule'], 17: ['Yıldız', 'y-ld-z'], 18: ['Ay', 'ay'], 19: ['Güneş', 'gunes'], 20: ['Mahkeme', 'mahkeme'], 21: ['Dünya', 'dunya'],
  },
}
const lexiconHref = (l: Lang, id: number) => `${href(l, { key: 'lexicon' })}${CARDS[l][id][1]}-tarot-lexikon/`
const cardName = (l: Lang, id: number) => CARDS[l][id][0]

const OPPOSITE = (sign: WesternSign) => WESTERN_SIGNS[(WESTERN_SIGNS.indexOf(sign) + 6) % 12]
const zodiac = (sign: WesternSign) => ZODIAC_SIGNS.find((z) => z.key === sign) as ZodiacSign
const signHref = (l: Lang, sign: WesternSign) => href(l, { key: 'westernSign', sign })

/** German words and letters that must not survive in another language's text. */
const GERMAN = words([
  'und', 'nicht', 'dein', 'deine', 'deinem', 'deinen', 'deiner', 'Sternzeichen', 'Steinbock', 'Wassermann', 'Widder', 'Löwe', 'Jungfrau', 'Schütze',
  'Zwillinge', 'Krebs', 'Skorpion', 'Waage', 'Fische', 'Stier', 'Herrscher', 'Aszendent', 'Mondzeichen', 'Eigenschaften', 'Liebe', 'Beruf',
], 'gu')
const GERMAN_LETTERS = /[äß]/

// ---------------------------------------------------------------------------------------------
// Markdown helpers
// ---------------------------------------------------------------------------------------------

interface Block {
  level: 2 | 3
  title: string
  lines: string[]
}

/** Splits the body into its intro (before the first heading) and ## / ### blocks. */
function blocks(body: string): { intro: string[]; list: Block[] } {
  const intro: string[] = []
  const list: Block[] = []
  for (const line of body.split('\n')) {
    const h = line.match(/^(#{2,3}) (.+)$/)
    if (h) list.push({ level: h[1].length as 2 | 3, title: h[2].trim(), lines: [] })
    else (list.length ? list[list.length - 1].lines : intro).push(line)
  }
  return { intro, list }
}

/** Every H2 with the H3 blocks that follow it, as one text. */
function sections(body: string): { title: string; text: string; subs: Block[] }[] {
  const out: { title: string; text: string; subs: Block[] }[] = []
  for (const b of blocks(body).list) {
    if (b.level === 2) out.push({ title: b.title, text: b.lines.join('\n'), subs: [] })
    else if (out.length) {
      out[out.length - 1].subs.push(b)
      out[out.length - 1].text += `\n### ${b.title}\n${b.lines.join('\n')}`
    }
  }
  return out
}

const plain = (md: string) =>
  md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*#]/g, ' ')
    .replace(/^\s*(?:-|\d+\.)\s+/gm, '')

const countWords = (md: string) => plain(md).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0

const links = (md: string) => [...md.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ text: m[1], url: m[2] }))

/** Text paragraphs and list blocks, without the headings (fixed H3 names repeat by design). */
const paragraphs = (body: string) =>
  body
    .split(/\n{2,}/)
    .map((p) => plain(p.split('\n').filter((line) => !/^#{2,3} /.test(line)).join('\n')).replace(/\s+/g, ' ').trim())
    .filter(Boolean)

const sentences = (body: string) =>
  paragraphs(body)
    .flatMap((p) => p.split(/(?<=[.!?])\s+/))
    .map((s) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim())
    .filter((s) => s.split(' ').length >= 10)

function headingRe(l: Lang, sign: WesternSign, template: string): RegExp {
  const spec = SPEC[l]
  const name = `${spec.article}${esc(WESTERN_SIGN_NAMES[l][sign])}`
  const card = esc(cardName(l, SIGN_CARD[sign])).replace(/'/g, APOS)
  // Templates may hold the apostrophe class ['’]; everything else in them is literal text.
  const literal = (p: string) => p.replace(/[.*+?^${}()|\\]/g, '\\$&')
  const pattern = template
    .split('{S}')
    .map((part) => part.split('{C}').map(literal).join(card))
    .join(name)
  return new RegExp(`^${pattern}$`, spec.flags)
}

/** "- **Label:** value" rows (French: "- **Label :** value"). */
function glanceRows(text: string): Map<string, string> {
  const rows = new Map<string, string>()
  for (const m of text.matchAll(/^- \*\*(.+?)\s?:\*\*\s*(.+)$/gm)) rows.set(m[1].trim(), m[2].trim())
  return rows
}

const startsWithStem = (value: string, word: string, l: Lang) => {
  const stem = word.length > 4 ? word.slice(0, -1) : word
  return plain(value).trim().toLocaleLowerCase(l).startsWith(stem.toLocaleLowerCase(l))
}

function parseDates(l: Lang, text: string): string[] {
  const spec = SPEC[l]
  return [...text.matchAll(new RegExp(spec.date.source, spec.date.flags))].map((m) => {
    const [day, month] = spec.dayFirst ? [m[1], m[2]] : [m[2], m[1]]
    const mi = spec.months.findIndex((x) => x.toLocaleLowerCase(l) === month.toLocaleLowerCase(l)) + 1
    return `${day.padStart(2, '0')}.${String(mi).padStart(2, '0')}`
  })
}

const RATING_KEY = { veryGood: 'zodiacComparison.table.rating.veryGood', good: 'zodiacComparison.table.rating.good', challenging: 'zodiacComparison.table.rating.challenging' } as const

// ---------------------------------------------------------------------------------------------

const matrix = compatibilityMatrix()

describe.each(LANGS)('sign profiles (%s)', (l) => {
  const spec = SPEC[l]
  const files = Object.fromEntries(WESTERN_SIGNS.map((s) => [s, read(l, s)])) as Record<WesternSign, ReturnType<typeof read>>

  describe.each(WESTERN_SIGNS)('%s', (sign) => {
    const { meta, body } = files[sign]
    const name = WESTERN_SIGN_NAMES[l][sign]
    const z = zodiac(sign)
    const secs = sections(body)
    const sec = (key: Section) => secs[SECTIONS.indexOf(key)]

    it('has every section in order, the strengths / challenges subsections and an intro', () => {
      expect(secs.map((s) => s.title), 'H2 count').toHaveLength(SECTIONS.length)
      SECTIONS.forEach((key, i) => expect(secs[i].title, key).toMatch(headingRe(l, sign, spec.headings[key])))
      expect(sec('traits').subs.map((b) => b.title)).toEqual([spec.strengths, spec.challenges])
      for (const key of SECTIONS.filter((k) => k !== 'traits' && k !== 'faq')) expect(sec(key).subs, `${key} has no H3`).toHaveLength(0)
      expect(countWords(blocks(body).intro.join('\n')), 'intro').toBeGreaterThanOrEqual(30)
      for (const key of SECTIONS) expect(countWords(sec(key).text), `${key} words`).toBeGreaterThanOrEqual(key === 'glance' ? 15 : 45)
    })

    it('has the planned length', () => {
      const n = countWords(body)
      expect(n).toBeGreaterThanOrEqual(spec.words[0])
      expect(n).toBeLessThanOrEqual(spec.words[1])
    })

    it('has a title (≤ 60) and a description (120–155) with the sign and the keyword; the H1 too', () => {
      expect(meta.seoTitle, 'seoTitle').toBeTruthy()
      expect(meta.seoTitle.length).toBeLessThanOrEqual(60)
      expect(meta.seoTitle.length).toBeGreaterThanOrEqual(30)
      expect(meta.metaDescription.length).toBeGreaterThanOrEqual(120)
      expect(meta.metaDescription.length).toBeLessThanOrEqual(155)
      const h1 = ZODIAC_PROFILE_H1[l](name)
      for (const text of [meta.seoTitle, meta.metaDescription, h1]) {
        expect(text).toContain(name)
        expect(text).toMatch(spec.keyword)
      }
      expect(meta.title, 'no explainer heading: the profile starts with its intro').toBeUndefined()
    })

    it('states the dates, element, modality, ruler, symbol, opposite sign and card of the site', () => {
      const rows = glanceRows(sec('glance').text)
      const g = spec.glance
      for (const key of Object.values(g)) expect(rows.has(key), `row ${key}`).toBe(true)
      const [from, to] = z.dateRange.split(' – ')
      expect(parseDates(l, rows.get(g.dates)!)).toEqual([from, to])
      expect(startsWithStem(rows.get(g.element)!, label(l, `element.${z.element}`), l), 'element').toBe(true)
      expect(startsWithStem(rows.get(g.modality)!, label(l, `quality.${z.quality}`), l), 'modality').toBe(true)
      expect(startsWithStem(rows.get(g.ruler)!, label(l, `ruler.${z.ruler}`), l), 'ruler').toBe(true)
      expect(links(rows.get(g.opposite)!).map((x) => x.url)).toEqual([signHref(l, OPPOSITE(sign))])
      expect(links(rows.get(g.card)!)).toEqual([{ text: cardName(l, SIGN_CARD[sign]), url: lexiconHref(l, SIGN_CARD[sign]) }])
      // The intro says when the sign is, too.
      expect(parseDates(l, blocks(body).intro.join(' ')).length, 'dates in the intro').toBeGreaterThanOrEqual(1)
    })

    it('rates all 12 signs exactly as the comparison tool does and links the tools', () => {
      const text = sec('compatibility').text
      const items = [...text.matchAll(/^- (?:\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*) – ([^:]+?)\s?: (.{20,})$/gm)]
      expect(items, 'twelve "- partner – rating: text" rows').toHaveLength(12)
      const seen = new Set<WesternSign>()
      for (const m of items) {
        const partner = m[2] ? WESTERN_SIGNS.find((s) => signHref(l, s) === m[2]) : WESTERN_SIGNS.find((s) => WESTERN_SIGN_NAMES[l][s] === m[3])
        expect(partner, m[0]).toBeDefined()
        if (m[3]) expect(partner, 'only the own sign is unlinked').toBe(sign)
        else expect(m[1]).toBe(WESTERN_SIGN_NAMES[l][partner!])
        seen.add(partner!)
        expect(m[4], `${sign} × ${partner}`).toBe(label(l, RATING_KEY[matrix[sign][partner!].rating]))
      }
      expect(seen.size).toBe(12)
      expect(links(text).map((x) => x.url)).toContain(href(l, { key: 'zodiacComparison' }))
    })

    it('names the Golden Dawn card in the tarot section and links its lexicon entry', () => {
      const text = sec('tarot').text
      expect(links(text).map((x) => x.url)).toContain(lexiconHref(l, SIGN_CARD[sign]))
    })

    it('links the ascendant calculator and the moon signs in the rising / moon section', () => {
      const urls = links(sec('rising').text).map((x) => x.url)
      expect(urls).toContain(href(l, { key: 'ascendantCalculator' }))
      expect(urls).toContain(href(l, { key: 'moonSigns' }))
    })

    it('has 4–6 FAQ questions, each answered', () => {
      const faq = sec('faq').subs
      expect(faq.length).toBeGreaterThanOrEqual(4)
      expect(faq.length).toBeLessThanOrEqual(6)
      for (const q of faq) {
        expect(q.title, 'question').toMatch(/\?$/)
        expect(countWords(q.lines.join(' ')), q.title).toBeGreaterThanOrEqual(20)
      }
    })

    it('links only live routes of its own language (lexicon: the known card slugs)', () => {
      const known = new Set(Object.keys(CARDS[l]).map((id) => lexiconHref(l, Number(id))))
      const lexiconRoot = href(l, { key: 'lexicon' })
      for (const { url } of links(body)) {
        expect(url, url).toMatch(new RegExp(`^/${l}/.*/$`))
        if (url.startsWith(lexiconRoot)) {
          expect(known.has(url), url).toBe(true)
          continue
        }
        const res = resolvePath(url)
        expect(res.kind, url).toBe('route')
        if (res.kind === 'route') expect(href(res.locale, res.route), `${url} is the canonical URL`).toBe(url)
      }
    })

    it('uses the informal address, no German, no health or money advice', () => {
      const text = plain(`${body}\n${meta.metaDescription}`)
      expect(text.match(new RegExp(spec.informal.source, spec.informal.flags))?.length ?? 0, 'informal address').toBeGreaterThanOrEqual(l === 'tr' ? 3 : 5)
      if (spec.formal) expect(text.match(new RegExp(spec.formal.source, spec.formal.flags)) ?? [], 'formal address').toEqual([])
      expect(text.match(GERMAN) ?? [], 'German words').toEqual([])
      expect(text, 'German letters').not.toMatch(GERMAN_LETTERS)
      expect(text.match(new RegExp(spec.banned.source, spec.banned.flags)) ?? [], 'health / money / certainty wording').toEqual([])
    })
  })

  it('shares no paragraph and no sentence of 10+ words between two signs', () => {
    const owner = new Map<string, WesternSign>()
    const dupes: string[] = []
    for (const sign of WESTERN_SIGNS) {
      const own = new Set([...paragraphs(files[sign].body).map((p) => p.toLowerCase()), ...sentences(files[sign].body)])
      for (const s of own) {
        const first = owner.get(s)
        if (first && first !== sign) dupes.push(`${first} / ${sign}: ${s}`)
        else owner.set(s, sign)
      }
    }
    expect(dupes).toEqual([])
  })

  it('gives every sign its own title and description', () => {
    expect(new Set(WESTERN_SIGNS.map((s) => files[s].meta.seoTitle)).size).toBe(12)
    expect(new Set(WESTERN_SIGNS.map((s) => files[s].meta.metaDescription)).size).toBe(12)
  })
})

describe('facts agree across languages', () => {
  it('the glance rows of one sign map to the same element, modality, ruler, opposite sign and card in every language', () => {
    for (const sign of WESTERN_SIGNS) {
      const facts = LANGS.map((l) => {
        const rows = glanceRows(sections(read(l, sign).body)[0].text)
        const g = SPEC[l].glance
        const pick = (prefix: 'element' | 'quality' | 'ruler', row: string) =>
          Object.keys(TABLES[l])
            .filter((k) => new RegExp(`^${prefix}\\.[a-z]+$`).test(k) && startsWithStem(rows.get(row)!, label(l, k), l))
            .map((k) => k.slice(prefix.length + 1))
        return {
          element: pick('element', g.element),
          quality: pick('quality', g.modality),
          // "Pluto (traditionally Mars)": only the planet the value starts with counts.
          ruler: pick('ruler', g.ruler),
          opposite: links(rows.get(g.opposite)!).map((x) => WESTERN_SIGNS.find((s) => signHref(l, s) === x.url)),
          card: links(rows.get(g.card)!).map((x) => Object.keys(CARDS[l]).find((id) => lexiconHref(l, Number(id)) === x.url)),
        }
      })
      for (const f of facts) expect(f, sign).toEqual(facts[0])
      expect(facts[0]).toEqual({ element: [zodiac(sign).element], quality: [zodiac(sign).quality], ruler: [zodiac(sign).ruler], opposite: [OPPOSITE(sign)], card: [String(SIGN_CARD[sign])] })
    }
  })

  it('every language mentions the ruling planet’s card only by its site name when it links it', () => {
    for (const l of LANGS)
      for (const sign of WESTERN_SIGNS) {
        const rulerCard = RULER_CARD[zodiac(sign).ruler]
        for (const link of links(read(l, sign).body).filter((x) => x.url === lexiconHref(l, rulerCard))) expect(link.text, `${l} ${sign}`).toBe(cardName(l, rulerCard))
      }
  })
})
