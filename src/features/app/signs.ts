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
import type { Locale } from '@/routes/locales'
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
  const body = { schema: APP_SIGNS_SCHEMA, lang, western, chinese, chineseYears: chineseYearTable(), labels }
  return { version: createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 16), ...body }
}
