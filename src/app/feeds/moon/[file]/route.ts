/**
 * /feeds/moon/<lang>-<year>.pdf and .ics: the moon calendar of a year to print
 * (src/features/calendar/moonPdf.ts) or to import into a calendar app (moonIcs.ts). Built from the
 * same cached data as the year page; kept out of the index, so the page itself is what ranks.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { cacheLife } from 'next/cache'
import { PDF_FONT_FACES, type PdfFontFiles, type PdfFontStyle } from '@core/utils/pdfFont'
import { calendarCopy } from '@/features/calendar/copy'
import { moonIcs } from '@/features/calendar/moonIcs'
import { moonYearPdf } from '@/features/calendar/moonPdf'
import { moonYearCopy } from '@/features/calendar/moonYearCopy'
import { getMoonMonth, getMoonYear } from '@/features/calendar/server'
import { formatKm, localDate, timeWithZone } from '@/features/calendar/yearUi'
import { zoneOf } from '@/features/calendar/zone'
import { getTranslator } from '@/i18n/server'
import { isCalendarYear } from '@/routes/calendar'
import { isLocale, type Locale } from '@/routes/locales'
import { ROUTE_PATHS } from '@/routes/paths'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'

const TYPES = { pdf: 'application/pdf', ics: 'text/calendar; charset=utf-8' } as const

async function yearData(locale: Locale, year: number) {
  const zone = zoneOf(locale)
  const [{ t }, data, months] = await Promise.all([
    getTranslator(locale),
    getMoonYear(year, zone),
    Promise.all(Array.from({ length: 12 }, (_, i) => getMoonMonth(year, i + 1, zone))),
  ])
  return { data, months, signName: (s: string) => t(`zodiac.${s}`), url: absoluteUrl(href(locale, { key: 'moonCalendarYear', year })) }
}

/** jsPDF takes about 0.2 s of CPU, and a year's file never changes within a release. */
async function buildPdf(locale: Locale, year: number): Promise<Uint8Array<ArrayBuffer>> {
  'use cache'
  cacheLife('max')
  const styles = Object.keys(PDF_FONT_FACES) as PdfFontStyle[]
  const files = await Promise.all(styles.map((s) => readFile(path.join(process.cwd(), 'public', 'fonts', PDF_FONT_FACES[s]))))
  const fonts = Object.fromEntries(styles.map((s, i) => [s, files[i].toString('binary')])) as PdfFontFiles
  return moonYearPdf({ locale, fonts, ...(await yearData(locale, year)) })
}

async function buildIcs(locale: Locale, year: number): Promise<string> {
  const { data, months, signName, url } = await yearData(locale, year)
  const copy = calendarCopy(locale)
  const k = moonYearCopy(locale)
  const near = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) < 86_400_000
  const events = months
    .flatMap((m) => m.quarters)
    .map((q) => {
      const full = q.phase === 'fullMoon' ? data.fullMoons.find((f) => f.time === q.time) : undefined
      const lunar = q.phase === 'fullMoon' ? data.lunarEclipses.find((e) => near(e.peak, q.time)) : undefined
      const solar = q.phase === 'newMoon' ? data.solarEclipses.find((e) => near(e.peak, q.time)) : undefined
      const extra = [
        full?.supermoon ? k.supermoon : null,
        full?.blueMoon ? k.blueMoon : null,
        lunar ? `${k.lunarEclipse[lunar.kind]}. ${k.year.lunarVisibility[lunar.visibility]}` : null,
        solar ? `${k.solarEclipse[solar.kind]}${solar.local ? `, ${k.year.localCoverage(solar.local.obscurationPercent)}` : `. ${k.year.solarNone}`}` : null,
        full ? `${k.th.distance}: ${formatKm(full.distanceKm, locale)}` : null,
      ].filter((line) => line !== null)
      return {
        ...q,
        summary: copy.moon.phaseInSign(copy.moon.phases[q.phase].name, signName(q.sign)),
        description: [`${localDate(q.time, locale)}, ${timeWithZone(q.time, locale)}`, ...extra].join('\n'),
      }
    })
  return moonIcs({ name: k.yearLabel(year), language: locale, url, events })
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const [, lang, yearText, type] = /^([a-z]{2})-(\d{4})\.(pdf|ics)$/.exec((await params).file) ?? []
  const year = Number(yearText)
  if (!lang || !isLocale(lang) || !isCalendarYear(year)) return new Response('Not found', { status: 404 })
  const body = type === 'pdf' ? await buildPdf(lang, year) : await buildIcs(lang, year)
  return new Response(body, {
    headers: {
      'Content-Type': TYPES[type as keyof typeof TYPES],
      'Content-Disposition': `attachment; filename="${ROUTE_PATHS[lang].moonCalendar}-${year}.${type}"`,
      'Cache-Control': 'public, max-age=86400',
      'X-Robots-Tag': 'noindex',
    },
  })
}
