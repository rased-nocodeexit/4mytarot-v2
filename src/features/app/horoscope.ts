import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { getDailyHoroscope, getWeeklyHoroscope } from '@core/data/horoscopeTexts'
import { getLifeAreaHoroscope, getLifeAreaName } from '@core/data/lifeAreaHoroscopeTexts'
import { ASTRO_DAY_LABELS, MOON_ASPECT_TEXT, MOON_IN, MOON_PHASE_LABELS, MOON_PHASE_MEANING, MOON_PHASE_PREFIX, type MoonAspect, type MoonPhase } from '@core/lib/astroDay'
import { yearlyTexts } from '@core/data/yearlyHoroscopeContent'
import { SECTION_KEYS, factLines, freshCopy, longDate, skyTitleFor, weekRange } from '@/features/astro/fresh/copy'
import { FRESH_TAGS, generatedHoroscope, type GeneratedHoroscope } from '@/features/astro/fresh/server'
import { astroDayData, astroToday } from '@/features/astro/horoscope/server'
import { monthlyCopy } from '@/features/astro/monthly/copy'
import { currentMonthlyIssue } from '@/features/astro/monthly/server'
import { DAILY_CACHE_LIFE, DAY_TAG, intlLocale } from '@/features/astro/shared'
import { yearlyCopy } from '@/features/astro/yearly/copy'
import { signRows } from '@/features/astro/yearly/rows'
import { zoneOf } from '@/features/calendar/zone'
import { getYearSky } from '@/features/astro/yearly/server'
import { getTranslator } from '@/i18n/server'
import type { LifeArea, WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { isYearlyHoroscopeYear, yearlyHoroscopeYears } from '@/routes/yearly'
import { AREA_SECTION, lifeAreaSections } from './horoscopeArea'
import { dayPeriodRange, monthRange, pickHoroscopeYear, yearRange, type AppHoroscopePeriod } from './horoscopePeriod'

/**
 * GET /api/app/v1/horoscope/<lang>/<sign>?period=… : the public horoscope of one sun sign, the
 * same text the website's page shows for that period, as plain sections the app renders as it
 * likes. Nothing is written here; every text comes from where the page takes it:
 *
 *   day, tomorrow, week  the generated text of the period (src/features/astro/fresh, Mongo
 *                        `horoscopeTexts`, written by the nightly job) while it exists and its
 *                        language switch is on; else the static text of
 *                        @core/data/horoscopeTexts (day, week) or the "pending" note (tomorrow).
 *                        Plus the Moon and card panel of the day / week (astroDayData).
 *   month                the written monthly issue (@core/data/monthlyHoroscope).
 *   year                 the written yearly texts (@core/data/yearlyHoroscopeContent) and the
 *                        key periods computed for the sign (src/features/astro/yearly).
 *   day + area           the life-area page (/horoscopes/<area>/<sign>): the area's section of
 *                        today's generated text, else the static area text
 *                        (@core/data/lifeAreaHoroscopeTexts, ./horoscopeArea.ts), with this
 *                        week's Moon and the card of the week read for the area.
 *
 * The premium personal horoscopes (/api/personal/*) are a separate, signed-in API.
 */

export interface AppHoroscopeSection {
  /** Stable id for icons: theme, challenges, opportunities, focus, advice (static day);
   *  overview, love, career, money, wellbeing, tip (generated); overview, opportunities,
   *  challenges, advice (static week); overview, love, career, wellbeing (month);
   *  summary, love, career, firstHalf, secondHalf (year). */
  key: string
  title: string
  paragraphs: string[]
}

export interface AppHoroscope {
  lang: Locale
  sign: WesternSign
  signName: string
  period: AppHoroscopePeriod
  /** The life area (love, career, finance, health) of an area horoscope; null for the general one. */
  area: LifeArea | null
  /** The area's name in the language (the page's label), null without an area. */
  areaName: string | null
  /** Zurich days covered, YYYY-MM-DD, inclusive. */
  from: string
  to: string
  /** The page's h1, e.g. "Widder Horoskop heute, 17. Dezember 2026". */
  title: string
  /** generated: AI text from the computed sky; static: the evergreen fallback text;
   *  written: an editorial monthly / yearly issue; pending: tomorrow's text is not written yet. */
  source: 'generated' | 'static' | 'written' | 'pending'
  sections: AppHoroscopeSection[]
  /** A short line to show above the text (month issue early / late, tomorrow pending). */
  note: string | null
  /** Transparency note under the text (paragraphs). */
  method: string[]
  /** Generated texts: the computed sky they were written from. */
  sky: { title: string; lines: string[]; note: string } | null
  /** Day / week: the Moon panel of the page. */
  moon: AppMoonPanel | null
  /** Day / week: the tarot card drawn for the sign and period (deterministic). */
  card: { title: string; id: number; name: string; text: string; advice: string } | null
  /** Month: the key days of the issue for this sign. */
  keyDays: { title: string; intro: string; items: { date: string; title: string; text: string }[] } | null
  /** Year: key periods computed for the sign (Jupiter/Saturn houses, retrogrades, eclipses …). */
  keyPeriods: {
    title: string
    intro: string
    columns: { when: string; what: string; forYou: string }
    items: { start: string | null; when: string; what: string; forYou: string; strong: boolean }[]
  } | null
  /** Month: the issue shown (may differ from the current month, see `note`). Year: the year shown. */
  issue: { year: number; month: number | null } | null
  /** ISO instant the generated text was last changed. */
  updatedAt: string | null
}

export type AppMoonPanel =
  | {
      kind: 'day'
      title: string
      sign: string
      signName: string
      phase: MoonPhase
      phaseLabel: string
      phaseMeaning: string
      aspect: MoonAspect
      /** The page's two lines: Moon sign + phase, aspect to the sun sign. */
      lines: string[]
    }
  | {
      kind: 'week'
      title: string
      runs: { sign: string; signName: string; from: string; to: string; phase: MoonPhase; phaseLabel: string }[]
    }

const paragraphs = (...texts: (string | undefined | null)[]) => texts.map((t) => t?.trim() ?? '').filter(Boolean)

function section(key: string, title: string, texts: string[]): AppHoroscopeSection[] {
  const list = texts.map((t) => t.trim()).filter(Boolean)
  return list.length ? [{ key, title, paragraphs: list }] : []
}

function generatedSections(locale: Locale, view: 'daily' | 'weekly' | 'tomorrow', text: GeneratedHoroscope): AppHoroscopeSection[] {
  const c = freshCopy(locale)
  const labels = view === 'weekly' ? c.weeklySections : c.sections
  return SECTION_KEYS.flatMap((key) => section(key, labels[key], [text.sections[key]]))
}

const EMPTY: Pick<AppHoroscope, 'area' | 'areaName' | 'note' | 'method' | 'sky' | 'moon' | 'card' | 'keyDays' | 'keyPeriods' | 'issue' | 'updatedAt'> = {
  area: null,
  areaName: null,
  note: null,
  method: [],
  sky: null,
  moon: null,
  card: null,
  keyDays: null,
  keyPeriods: null,
  issue: null,
  updatedAt: null,
}

/** The Moon and card panel of a day or week page (AstroDayPanel); life areas read the card for the area. */
async function moonAndCard(
  locale: Locale,
  sign: WesternSign,
  signName: string,
  kind: 'day' | 'week',
  periodKey: string,
  area?: LifeArea,
): Promise<Pick<AppHoroscope, 'moon' | 'card'>> {
  const [{ t }, data] = await Promise.all([getTranslator(locale), astroDayData(locale, sign, kind, periodKey, area)])
  const L = ASTRO_DAY_LABELS[locale]
  const name = (s: string) => t(`zodiac.${s}`)
  const moon: AppMoonPanel =
    kind === 'day'
      ? {
          kind: 'day',
          title: L.moonToday,
          sign: data.moonSign,
          signName: name(data.moonSign),
          phase: data.moonPhase,
          phaseLabel: MOON_PHASE_LABELS[locale][data.moonPhase],
          phaseMeaning: MOON_PHASE_MEANING[locale][data.moonPhase],
          aspect: data.moonAspect,
          lines: [
            `${MOON_IN[locale](name(data.moonSign))} ${MOON_PHASE_PREFIX[locale]} ${MOON_PHASE_LABELS[locale][data.moonPhase]}`,
            MOON_ASPECT_TEXT[locale][data.moonAspect](signName),
          ],
        }
      : {
          kind: 'week',
          title: L.moonThisWeek,
          runs: data.week.map((run) => ({ ...run, signName: name(run.sign), phaseLabel: MOON_PHASE_LABELS[locale][run.phase] })),
        }
  const card = data.card
    ? { title: kind === 'week' ? L.cardOfWeek(signName) : L.cardOfDay(signName), id: data.card.id, name: data.card.name, text: data.card.text, advice: data.card.advice }
    : null
  return { moon, card }
}

async function dayLike(locale: Locale, sign: WesternSign, period: 'day' | 'tomorrow' | 'week'): Promise<AppHoroscope> {
  const [{ t }, today] = await Promise.all([getTranslator(locale), astroToday()])
  const signName = t(`zodiac.${sign}`)
  const c = freshCopy(locale)
  const range = dayPeriodRange(period, today.day)
  const view = period === 'day' ? 'daily' : period === 'week' ? 'weekly' : 'tomorrow'
  const periodKey = period === 'week' ? today.monday : range.from
  const dateLabel = period === 'week' ? weekRange(locale, today.monday, today.sunday) : longDate(locale, range.from)
  const title = period === 'day' ? c.dailyH1(signName, dateLabel) : period === 'week' ? c.weeklyH1(signName, dateLabel) : c.tomorrowH1(signName, dateLabel)
  const generated = await generatedHoroscope(view, periodKey, sign, locale)

  const base = { lang: locale, sign, signName, period, ...range, title, ...EMPTY }
  let out: AppHoroscope
  if (generated) {
    out = {
      ...base,
      source: 'generated',
      sections: generatedSections(locale, view, generated),
      method: [c.method],
      sky: { title: skyTitleFor(locale, view, dateLabel), lines: factLines(locale, generated.facts), note: c.skyNote },
      updatedAt: generated.updatedAt,
    }
  } else if (period === 'day') {
    const s = getDailyHoroscope(sign, locale)
    out = {
      ...base,
      source: 'static',
      sections: [
        ...section('theme', t('horoscope.general.title'), paragraphs(s.theme)),
        ...section('challenges', t('horoscope.sections.challenges'), paragraphs(s.challenges)),
        ...section('opportunities', t('horoscope.sections.opportunities'), paragraphs(s.opportunities)),
        ...section('focus', t('horoscope.sections.focus'), paragraphs(s.focus)),
        ...section('advice', t('horoscope.sections.advice'), paragraphs(s.advice)),
      ],
    }
  } else if (period === 'week') {
    const s = getWeeklyHoroscope(sign, locale)
    out = {
      ...base,
      source: 'static',
      sections: [
        ...section('overview', t('horoscope.weekly.overview'), paragraphs(s.overview)),
        ...section('opportunities', t('horoscope.sections.opportunities'), paragraphs(s.opportunities)),
        ...section('challenges', t('horoscope.sections.challenges'), paragraphs(s.challenges)),
        ...section('advice', t('horoscope.sections.weeklyAdvice'), paragraphs(s.advice)),
      ],
    }
  } else {
    // The website shows only this note (and a link to today) until the job has written tomorrow.
    out = { ...base, source: 'pending', sections: [], note: c.tomorrowPending }
  }

  // The day and week pages show the Moon and the card of the period; the tomorrow page does not.
  if (period !== 'tomorrow') Object.assign(out, await moonAndCard(locale, sign, signName, period, periodKey))
  return out
}

/** The life-area page of a sign: today's text for the area, this week's Moon and card (read for the area). */
async function lifeArea(locale: Locale, sign: WesternSign, area: LifeArea): Promise<AppHoroscope> {
  const [{ t }, today] = await Promise.all([getTranslator(locale), astroToday()])
  const signName = t(`zodiac.${sign}`)
  const areaName = getLifeAreaName(area, locale)
  const generated = await generatedHoroscope('daily', today.day, sign, locale)
  const { source, sections } = lifeAreaSections(area, getLifeAreaHoroscope(area, sign, locale), generated?.sections[AREA_SECTION[area]], {
    area: areaName,
    today: freshCopy(locale).sections[AREA_SECTION[area]],
    opportunities: t('horoscope.sections.opportunities'),
    challenges: t('horoscope.sections.challenges'),
    advice: t('horoscope.sections.advice'),
  })
  return {
    lang: locale,
    sign,
    signName,
    period: 'day',
    ...dayPeriodRange('day', today.day),
    // The page's h1: the sign, with the area (the page shows it in the label above and for screen readers).
    title: `${signName} – ${areaName}`,
    source,
    ...EMPTY,
    area,
    areaName,
    sections,
    ...(await moonAndCard(locale, sign, signName, 'week', today.monday, area)),
    updatedAt: source === 'generated' ? (generated?.updatedAt ?? null) : null,
  }
}

async function month(locale: Locale, sign: WesternSign): Promise<AppHoroscope | null> {
  const copy = monthlyCopy(locale)
  const found = copy ? await currentMonthlyIssue(locale) : null
  if (!copy || !found) return null
  const { t } = await getTranslator(locale)
  const signName = t(`zodiac.${sign}`)
  const { issue, current } = found
  const text = issue.signs[sign]
  const issueIndex = issue.year * 12 + issue.month
  const currentIndex = current.year * 12 + current.month
  const note =
    issueIndex > currentIndex ? copy.earlyNote(issue.year, issue.month) : issueIndex < currentIndex ? copy.lateNote(issue.year, issue.month, current.year, current.month) : null
  return {
    lang: locale,
    sign,
    signName,
    period: 'month',
    ...monthRange(issue.year, issue.month),
    title: copy.signTitle(issue.year, issue.month, signName),
    source: 'written',
    ...EMPTY,
    sections: [
      ...section('overview', copy.overviewTitle(issue.month), text.overview),
      ...section('love', copy.loveTitle, text.love),
      ...section('career', copy.careerTitle, text.career),
      ...section('wellbeing', copy.wellbeingTitle, text.wellbeing),
    ],
    note,
    method: copy.method,
    keyDays: { title: copy.keyDaysTitle(issue.month), intro: copy.keyDaysIntro, items: text.keyDays.map((d) => ({ date: d.date, title: d.title, text: d.text })) },
    issue: { year: issue.year, month: issue.month },
  }
}

async function year(locale: Locale, sign: WesternSign, requested: number | null): Promise<AppHoroscope | null> {
  const today = await astroToday()
  const shown = requested ?? pickHoroscopeYear(yearlyHoroscopeYears(locale), today.year)
  const copy = yearlyCopy(locale)
  const texts = shown === null ? null : yearlyTexts(locale, shown)
  if (shown === null || !copy || !texts || !isYearlyHoroscopeYear(locale, shown)) return null
  const [{ t }, sky] = await Promise.all([getTranslator(locale), getYearSky(shown)])
  const signName = t(`zodiac.${sign}`)
  const text = texts.signs[sign]
  return {
    lang: locale,
    sign,
    signName,
    period: 'year',
    ...yearRange(shown),
    title: copy.signTitle(shown, signName),
    source: 'written',
    ...EMPTY,
    sections: [
      ...section('summary', copy.summaryTitle(shown), [text.summary.join(' ')]),
      ...section('love', copy.loveTitle(shown), text.love),
      ...section('career', copy.careerTitle(shown), text.career),
      ...section('firstHalf', copy.firstHalfTitle, text.firstHalf),
      ...section('secondHalf', copy.secondHalfTitle, text.secondHalf),
    ],
    method: copy.method,
    keyPeriods: {
      title: copy.periodsTitle(shown),
      intro: copy.periodsIntro,
      columns: copy.th,
      items: signRows(sky, sign, copy, intlLocale(locale), zoneOf(locale)),
    },
    issue: { year: shown, month: null },
  }
}

/**
 * The horoscope of a sign and period (with `area`: the life-area horoscope, period day only), or
 * null when the language has no text for it (no monthly issue, no yearly texts for the requested year). Cached like the pages: day, tomorrow, week and
 * month with the pages' short cacheLife (they roll over at midnight Zurich), the year for hours;
 * tagged with the generated texts' tag, so the nightly job's writes show at once.
 */
export async function appHoroscope(
  locale: Locale,
  sign: WesternSign,
  period: AppHoroscopePeriod,
  requestedYear: number | null = null,
  area: LifeArea | null = null,
): Promise<AppHoroscope | null> {
  'use cache'
  if (period === 'year') cacheLife('hours')
  else cacheLife(DAILY_CACHE_LIFE)
  cacheTag('app-horoscope', FRESH_TAGS.texts, FRESH_TAGS.settings, DAY_TAG)
  if (area) return period === 'day' ? lifeArea(locale, sign, area) : null
  if (period === 'month') return month(locale, sign)
  if (period === 'year') return year(locale, sign, requestedYear)
  return dayLike(locale, sign, period)
}
