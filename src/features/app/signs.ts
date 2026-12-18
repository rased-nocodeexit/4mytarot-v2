/**
 * GET /api/app/v1/signs/<lang>: the twelve western signs as the website's zodiac pages show
 * them (@core/data/zodiacSigns + the profile texts of the UI tables, zodiac.profile.<sign>.*),
 * and the twelve Chinese animals (@core/data/chineseZodiacSigns, chineseZodiac.*) with the
 * Chinese New Year table, so the app can tell anybody's animal offline. Pure: no I/O, no clock.
 */
import { createHash } from 'node:crypto'
import { CHINESE_ZODIAC_SIGNS, type ChineseElement } from '@core/data/chineseZodiacSigns'
import { chineseYearTable, type ChineseYearRow } from '@core/data/chineseNewYear'
import { RULER_SYMBOLS, ZODIAC_SIGNS, type ZodiacElement, type ZodiacQuality, type ZodiacRuler } from '@core/data/zodiacSigns'
import { chineseHoroscope2027, type Chinese2027Texts } from '@core/data/chineseHoroscope2027'
import { CHINESE_SIGNS } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { markdownAppBlocks, type AppBlock } from './blocks'
import { readLongformSource } from './longform'
import { appTranslator } from './translate'

export const APP_SIGNS_SCHEMA = 1

export interface AppWesternSign {
  key: string
  name: string
  symbol: string
  /** Usual sun-sign dates (the cusps move by a day in some years), "MM-DD", inclusive. */
  dates: { from: string; to: string }
  element: { key: ZodiacElement; name: string }
  modality: { key: ZodiacQuality; name: string }
  ruler: { key: ZodiacRuler; name: string; symbol: string }
  /** One line, e.g. "Der mutige Pionier des Tierkreises". */
  summary: string
  profile: { personality: string; strengths: string; challenges: string; love: string; career: string; compatibility: string }
  compatibility: { best: string[]; good: string[]; challenging: string[] }
}

export interface AppChineseSign {
  key: string
  name: string
  emoji: string
  element: { key: ChineseElement; name: string }
  yinYang: { key: 'yin' | 'yang'; name: string }
  personality: string
  luckyNumbers: number[]
  luckyColors: { key: string; name: string }[]
  compatible: string[]
  incompatible: string[]
}

export interface AppSigns {
  version: string
  schema: number
  lang: Locale
  western: AppWesternSign[]
  chinese: AppChineseSign[]
  /** Chinese years 1930–2031: a date belongs to the year whose start ≤ date ≤ end. */
  chineseYears: ChineseYearRow[]
  /** Section labels of the sign pages. */
  labels: Record<'personality' | 'strengths' | 'challenges' | 'love' | 'career' | 'best' | 'good' | 'challenging' | 'element' | 'modality' | 'ruler', string>
  /** Milestone 4: the moon signs page (/moon-signs). */
  moonSigns: AppMoonSigns
  /** Milestone 4: the written Chinese year texts (today 2027, Year of the Fire Goat). */
  chineseYearTexts: AppChineseYearText[]
}

export interface AppMoonSigns {
  title: string
  subtitle: string
  symbolicNote: string
  symbolicTooltip: string
  introTitle: string
  introText: string
  sunSignTitle: string
  sunSignDesc: string
  moonSignTitle: string
  moonSignDesc: string
  allSignsTitle: string
  cta: { title: string; text: string; button: string }
  signs: { key: string; name: string; symbol: string; element: { key: ZodiacElement; name: string }; emotional: string; keywords: string[] }[]
}

/**
 * The Chinese year texts as the hub (/chinese-horoscope) and animal pages show them. The website
 * shows a year's texts from November of the year before until October of the year (its "search
 * year"): `showFrom`/`showUntil` (Zurich dates, inclusive).
 */
export interface AppChineseYearText {
  year: number
  showFrom: string
  showUntil: string
  hubH1: string
  hubIntro: string | null
  bannerTitle: string
  bannerText: string
  newYearTitle: string
  newYear: string[]
  newYearFacts: { label: string; value: string }[]
  tableTitle: string
  tableIntro: string
  calculatorNote: string
  relationsTitle: string
  labels: Record<string, string>
  animals: {
    sign: string
    name: string
    /** "<animal> in the Year of the Fire Goat 2027". */
    title: string
    /** The animal page's own H1 (null: German keeps its generic heading). */
    h1: string | null
    relation: string
    intro: string
    love: string
    career: string
    family: string
    wellbeing: string
    tradition: string | null
    mantra: string
    question: string
  }[]
}

function chineseYearText(texts: Chinese2027Texts, name: (sign: string) => string): AppChineseYearText {
  const labels = Object.fromEntries(Object.entries(texts.labels).filter(([, v]) => typeof v === 'string' && v.trim())) as Record<string, string>
  return {
    year: texts.year,
    showFrom: `${texts.year - 1}-11-01`,
    showUntil: `${texts.year}-10-31`,
    hubH1: texts.hubH1,
    hubIntro: texts.hubIntro ?? null,
    bannerTitle: texts.bannerTitle,
    bannerText: texts.bannerText,
    newYearTitle: texts.newYearTitle,
    newYear: [...texts.newYear],
    newYearFacts: texts.newYearFacts.map((f) => ({ label: f.label, value: f.value })),
    tableTitle: texts.tableTitle,
    tableIntro: texts.tableIntro,
    calculatorNote: texts.calculatorNote,
    relationsTitle: texts.relationsTitle,
    labels,
    animals: CHINESE_SIGNS.map((sign) => {
      const a = texts.animals[sign]
      return {
        sign,
        name: name(sign),
        title: texts.animalTitle(sign, name(sign)),
        h1: texts.animalH1?.(sign, name(sign)) ?? null,
        relation: a.relation,
        intro: a.intro,
        love: a.love,
        career: a.career,
        family: a.family,
        wellbeing: a.wellbeing,
        tradition: a.tradition ?? null,
        mantra: a.mantra,
        question: a.question,
      }
    }),
  }
}

/** "21.03 – 19.04" → { from: "03-21", to: "04-19" }. */
export function parseDateRange(range: string): { from: string; to: string } {
  const m = /^(\d{2})\.(\d{2})\s*[–-]\s*(\d{2})\.(\d{2})$/.exec(range.trim())
  if (!m) throw new Error(`unexpected date range: ${range}`)
  return { from: `${m[2]}-${m[1]}`, to: `${m[4]}-${m[3]}` }
}

export async function buildAppSigns(lang: Locale): Promise<AppSigns> {
  const t = await appTranslator(lang)
  const western = ZODIAC_SIGNS.map((s): AppWesternSign => {
    const p = (field: string) => t(`zodiac.profile.${s.key}.${field}`)
    return {
      key: s.key,
      name: t(`zodiac.${s.key}`),
      symbol: s.symbol,
      dates: parseDateRange(s.dateRange),
      element: { key: s.element, name: t(`element.${s.element}`) },
      modality: { key: s.quality, name: t(`quality.${s.quality}`) },
      ruler: { key: s.ruler, name: t(`ruler.${s.ruler}`), symbol: RULER_SYMBOLS[s.ruler] },
      summary: p('summary'),
      profile: {
        personality: p('personality'),
        strengths: p('strengths'),
        challenges: p('challenges'),
        love: p('love'),
        career: p('career'),
        compatibility: p('compatibility'),
      },
      compatibility: { best: [...s.compatibility.best], good: [...s.compatibility.good], challenging: [...s.compatibility.challenging] },
    }
  })
  const chinese = CHINESE_ZODIAC_SIGNS.map(
    (s): AppChineseSign => ({
      key: s.key,
      name: t(`chineseZodiac.${s.key}`),
      emoji: s.emoji,
      element: { key: s.element, name: t(`chineseElement.${s.element}`) },
      yinYang: { key: s.yinYang, name: t(`yinYang.${s.yinYang}`) },
      personality: t(`chineseZodiac.profile.${s.key}.personality`),
      luckyNumbers: [...s.luckyNumbers],
      luckyColors: s.luckyColors.map((key) => ({ key, name: t(`colors.${key}`) || key })),
      compatible: [...s.compatibleSigns],
      incompatible: [...s.incompatibleSigns],
    }),
  )
  const labels: AppSigns['labels'] = {
    personality: t('zodiac.personality.title'),
    strengths: t('zodiac.strengths'),
    challenges: t('zodiac.challenges'),
    love: t('zodiac.love.title'),
    career: t('zodiac.career.title'),
    best: t('zodiac.compatibility.best'),
    good: t('zodiac.compatibility.good'),
    challenging: t('zodiac.compatibility.challenging'),
    element: t('zodiacComparison.element'),
    modality: t('zodiacComparison.quality'),
    ruler: t('zodiacComparison.ruler'),
  }
  const m = (key: string) => t(`moonSignsPage.${key}`)
  const moonSigns: AppMoonSigns = {
    title: m('title'),
    subtitle: m('subtitle'),
    symbolicNote: m('symbolicNote'),
    symbolicTooltip: m('symbolicTooltip'),
    introTitle: m('introTitle'),
    introText: m('introText'),
    sunSignTitle: m('sunSignTitle'),
    sunSignDesc: m('sunSignDesc'),
    moonSignTitle: m('moonSignTitle'),
    moonSignDesc: m('moonSignDesc'),
    allSignsTitle: m('allSignsTitle'),
    cta: { title: m('ctaTitle'), text: m('ctaText'), button: m('ctaButton') },
    signs: ZODIAC_SIGNS.map((s) => ({
      key: s.key,
      name: t(`zodiac.${s.key}`),
      symbol: s.symbol,
      element: { key: s.element, name: m(`element.${s.element}`) },
      emotional: m(`sign.${s.key}.emotional`),
      // The page splits the keyword line on ", ".
      keywords: m(`sign.${s.key}.keywords`).split(', '),
    })),
  }
  const texts2027 = chineseHoroscope2027(lang)
  const chineseYearTexts = texts2027 ? [chineseYearText(texts2027, (sign) => t(`chineseZodiac.${sign}`))] : []
  const body = { schema: APP_SIGNS_SCHEMA, lang, western, chinese, chineseYears: chineseYearTable(), labels, moonSigns, chineseYearTexts }
  return { version: createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 16), ...body }
}

// ---------------------------------------------------------------------------
// Long sign essays (GET /api/app/v1/signs/<lang>/<sign>)
// ---------------------------------------------------------------------------

export interface AppSignEssay {
  version: string
  schema: number
  lang: Locale
  sign: string
  kind: 'western' | 'chinese'
  name: string
  /** The essay's own heading (German essays have one; the others start with the text). */
  title: string | null
  blocks: AppBlock[]
}

const CHINESE_KEYS = CHINESE_ZODIAC_SIGNS.map((s) => s.key)

/**
 * A sign's long essay as the sign page shows it under the profile: western
 * content/pages/<lang>/zodiac-<sign>.md, Chinese content/pages/<lang>/chinese-<animal>.md.
 * Null for an unknown sign or a missing file.
 */
export async function buildSignEssay(lang: Locale, sign: string, lexiconCardId?: (slug: string) => number | undefined): Promise<AppSignEssay | null> {
  const western = ZODIAC_SIGNS.some((s) => s.key === sign)
  const chinese = CHINESE_KEYS.includes(sign)
  if (!western && !chinese) return null
  const source = await readLongformSource('pages', lang, western ? `zodiac-${sign}` : `chinese-${sign}`)
  if (!source) return null
  const t = await appTranslator(lang)
  const body = {
    schema: APP_SIGNS_SCHEMA,
    lang,
    sign,
    kind: western ? ('western' as const) : ('chinese' as const),
    name: t(western ? `zodiac.${sign}` : `chineseZodiac.${sign}`),
    title: source.meta.title?.trim() || null,
    blocks: markdownAppBlocks(source.markdown, { lexiconCardId }),
  }
  return { version: createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 16), ...body }
}
