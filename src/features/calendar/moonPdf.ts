/**
 * The moon calendar of a year as a two-page A4 PDF, made to be printed: page 1 shows the twelve
 * months with the four main phases marked on their days, page 2 lists full moons, new moons,
 * eclipses and hair-cutting days. Same computed data and texts as the year page (./MoonYearPage.tsx).
 * Vector and text only, on white. Pure: the caller passes the data and the font files.
 */
import { jsPDF } from 'jspdf'
import { registerPdfFont, type PdfFontFiles } from '@core/utils/pdfFont'
import type { Locale } from '@/routes/locales'
import { zoneDayKey, type MoonMonth, type QuarterKey, type SignKey } from './astro'
import { calendarCopy, monthName } from './copy'
import { MOON_DOWNLOAD_COPY } from './downloadCopy'
import { HAIR_COPY } from './hairCopy'
import { dayRuns, hairDays, type HairDay } from './hairDays'
import type { MoonYear } from './moonYear'
import { moonYearCopy } from './moonYearCopy'
import { formatDay, formatTime } from './ui'
import { localDate, timeWithZone } from './yearUi'
import { zoneOf } from './zone'

type Rgb = [number, number, number]
const INK: Rgb = [34, 28, 48]
const MUTED: Rgb = [98, 92, 112]
const LINE: Rgb = [214, 208, 222]
const GOLD: Rgb = [214, 164, 58]
const GOLD_TEXT: Rgb = [128, 88, 14]
const WHITE: Rgb = [255, 255, 255]

const PAGE = { width: 210, height: 297, margin: 15 }
const WIDTH = PAGE.width - 2 * PAGE.margin

export interface MoonPdfInput {
  locale: Locale
  data: MoonYear
  months: readonly MoonMonth[]
  signName: (sign: SignKey) => string
  /** Address of the year page, printed in the footer. */
  url: string
  fonts: PdfFontFiles
}

/** Phase mark centred on (x, y): new = dark disc, full = gold disc, quarters = half gold (lit side as seen from the north). */
function phaseMark(pdf: jsPDF, phase: QuarterKey, x: number, y: number, r: number) {
  pdf.setLineWidth(0.25)
  pdf.setDrawColor(...(phase === 'newMoon' ? INK : GOLD))
  pdf.setFillColor(...(phase === 'newMoon' ? INK : phase === 'fullMoon' ? GOLD : WHITE))
  pdf.circle(x, y, r, 'FD')
  if (phase !== 'firstQuarter' && phase !== 'lastQuarter') return
  // Half disc as two quarter-circle Bézier curves.
  const side = phase === 'firstQuarter' ? 1 : -1
  const k = 0.5523 * r
  pdf.setFillColor(...GOLD)
  pdf.lines(
    [
      [side * k, 0, side * r, r - k, side * r, r],
      [0, k, side * (k - r), r, -side * r, r],
    ],
    x,
    y - r,
    [1, 1],
    'F',
    true,
  )
}

export function moonYearPdf({ locale, data, months, signName, url, fonts }: MoonPdfInput): Uint8Array<ArrayBuffer> {
  const { year } = data
  const zone = zoneOf(locale)
  const copy = calendarCopy(locale)
  const k = moonYearCopy(locale)
  const c = k.year
  const hair = HAIR_COPY[locale]
  const text = MOON_DOWNLOAD_COPY[locale]

  const pdf = new jsPDF({ compress: true, orientation: 'portrait', unit: 'mm', format: 'a4' })
  registerPdfFont(pdf, fonts)
  pdf.setProperties({ title: k.yearLabel(year), author: '4mytarot.com', subject: text.overview })
  pdf.setLanguage(locale)

  const font = (style: 'normal' | 'bold', size: number, color: Rgb) => {
    pdf.setFont('helvetica', style)
    pdf.setFontSize(size)
    pdf.setTextColor(...color)
  }
  /** Text that shrinks to fit `width`, so long names never run into the next column. */
  const fit = (value: string, x: number, y: number, width: number, options?: { align?: 'left' | 'center' | 'right' }) => {
    const size = pdf.getFontSize()
    const actual = pdf.getTextWidth(value)
    if (actual > width) pdf.setFontSize((size * width) / actual)
    pdf.text(value, x, y, options)
    pdf.setFontSize(size)
  }
  const rule = (y: number, from = PAGE.margin, to = PAGE.width - PAGE.margin) => {
    pdf.setDrawColor(...LINE)
    pdf.setLineWidth(0.2)
    pdf.line(from, y, to, y)
  }
  const footer = (page: number) => {
    rule(PAGE.height - 14)
    font('normal', 7.5, MUTED)
    fit(copy.timeNote, PAGE.margin, PAGE.height - 9.5, WIDTH * 0.6)
    const address = url.replace(/^https?:\/\//, '')
    fit(`${address} · ${page}/2`, PAGE.width - PAGE.margin, PAGE.height - 9.5, WIDTH * 0.38, { align: 'right' })
    pdf.link(PAGE.width / 2, PAGE.height - 14, PAGE.width / 2 - PAGE.margin, 7, { url })
  }

  // ── Page 1: the year at a glance ────────────────────────────────────────────────────────────
  font('bold', 24, INK)
  pdf.text(k.yearLabel(year), PAGE.margin, 25)
  font('normal', 10, MUTED)
  pdf.text(text.overview, PAGE.margin, 31.5)

  // Legend: the four phases.
  const phases: QuarterKey[] = ['newMoon', 'firstQuarter', 'fullMoon', 'lastQuarter']
  font('normal', 8.5, INK)
  let x = PAGE.margin + 1.8
  for (const phase of phases) {
    const label = copy.moon.phases[phase].name
    phaseMark(pdf, phase, x, 38.6, 1.8)
    pdf.text(label, x + 3.2, 39.7)
    x += 3.2 + pdf.getTextWidth(label) + 8
  }

  const quarterOn = new Map(months.flatMap((m) => m.quarters).map((q) => [zoneDayKey(new Date(q.time), zone), q.phase]))
  // Monday 4 to Sunday 10 January 2027 give the seven weekday letters.
  const weekdays = Array.from({ length: 7 }, (_, i) => formatDay(`2027-01-${String(4 + i).padStart(2, '0')}`, locale, { weekday: 'narrow' }))
  const gap = 9
  const column = (WIDTH - 2 * gap) / 3
  const cell = column / 7
  const rowHeight = 57.5
  months.forEach((m, i) => {
    const left = PAGE.margin + (i % 3) * (column + gap)
    const top = 50 + Math.floor(i / 3) * rowHeight
    font('bold', 11, INK)
    pdf.text(monthName(locale, m.month), left, top)
    rule(top + 1.8, left, left + column)
    font('normal', 7, MUTED)
    weekdays.forEach((w, d) => pdf.text(w, left + (d + 0.5) * cell, top + 6, { align: 'center' }))
    const offset = (new Date(Date.UTC(year, m.month - 1, 1)).getUTCDay() + 6) % 7
    m.days.forEach((day, n) => {
      const slot = offset + n
      const cx = left + ((slot % 7) + 0.5) * cell
      const cy = top + 11.5 + Math.floor(slot / 7) * 7
      const phase = quarterOn.get(day.date)
      if (phase) phaseMark(pdf, phase, cx, cy - 1.1, 3.1)
      font(phase ? 'bold' : 'normal', 8.5, phase === 'newMoon' ? WHITE : INK)
      pdf.text(String(n + 1), cx, cy, { align: 'center' })
    })
  })
  footer(1)

  // ── Page 2: the lists ───────────────────────────────────────────────────────────────────────
  pdf.addPage()
  const half = (WIDTH - 10) / 2
  const right = PAGE.margin + half + 10
  const heading = (value: string, left: number, y: number, width = half) => {
    font('bold', 12, INK)
    fit(value, left, y, width)
    rule(y + 2, left, left + width)
  }
  const line = 5.1

  const moonList = (left: number, title: string, rows: readonly { time: string; sign: SignKey; mark: boolean }[]) => {
    heading(title, left, 22)
    rows.forEach((row, i) => {
      const y = 29 + i * line
      font(row.mark ? 'bold' : 'normal', 8.5, row.mark ? GOLD_TEXT : INK)
      fit(localDate(row.time, locale), left, y, 33)
      font('normal', 8.5, INK)
      fit(timeWithZone(row.time, locale), left + 35, y, 26)
      font('normal', 8.5, MUTED)
      fit(signName(row.sign), left + half, y, half - 62, { align: 'right' })
    })
    return 29 + rows.length * line
  }
  const supermoons = data.fullMoons.filter((f) => f.supermoon)
  const bottom = Math.max(
    moonList(PAGE.margin, c.fullTitle(year), data.fullMoons.map((f) => ({ ...f, mark: f.supermoon }))),
    moonList(right, c.newTitle(year), data.newMoons.map((n) => ({ ...n, mark: false }))),
  )
  let y = bottom
  if (supermoons.length) {
    font('normal', 8, GOLD_TEXT)
    fit(`${k.supermoon}: ${supermoons.map((f) => localDate(f.time, locale, { day: 'numeric', month: 'long' })).join(', ')}`, PAGE.margin, y, WIDTH)
  }

  y += 11
  heading(c.eclipsesTitle(year), PAGE.margin, y, WIDTH)
  y += 7
  const eclipses = [
    ...data.lunarEclipses.map((e) => ({ time: e.peak, name: k.lunarEclipse[e.kind], seen: c.lunarVisibility[e.visibility] })),
    ...data.solarEclipses.map((e) => ({
      time: e.peak,
      name: k.solarEclipse[e.kind],
      seen: e.local ? (e.local.visibility === 'visible' ? c.solarSeen : c.solarPartly)(e.local.obscurationPercent, formatTime(e.local.peak, locale)) : c.solarNone,
    })),
  ].sort((a, b) => a.time.localeCompare(b.time))
  for (const e of eclipses) {
    font('bold', 8.5, INK)
    fit(`${localDate(e.time, locale, { day: 'numeric', month: 'long' })}: ${e.name}`, PAGE.margin, y, WIDTH)
    font('normal', 8, MUTED)
    const lines = pdf.splitTextToSize(e.seen, WIDTH) as string[]
    pdf.text(lines, PAGE.margin, y + 3.9)
    y += 4.2 + lines.length * 3.6 + 1.6
  }

  y += 5
  heading(hair.yearTitle(year), PAGE.margin, y, WIDTH)
  y += 6.5
  const dot = locale === 'de' ? '.' : ''
  const runs = (days: readonly HairDay[]) =>
    dayRuns(days)
      .map(([from, to]) => (from === to ? `${from}${dot}` : `${from}${dot}–${to}${dot}`))
      .join(', ') || '–'
  const cols = [PAGE.margin, PAGE.margin + 32, PAGE.margin + 82, PAGE.margin + 132]
  font('bold', 7.5, MUTED)
  const heads = [hair.month, `${hair.good} (${hair.waxing.short})`, `${hair.good} (${hair.waning.short})`, hair.avoid.title]
  heads.forEach((h, i) => fit(h, cols[i], y, i === 0 ? 30 : 47))
  y += 4.9
  for (const m of months) {
    const days = hairDays(m.days, zone)
    font('bold', 8.5, INK)
    pdf.text(monthName(locale, m.month), cols[0], y)
    font('normal', 8.5, INK)
    fit(runs(days.waxing), cols[1], y, 47)
    fit(runs(days.waning), cols[2], y, 47)
    font('normal', 8.5, MUTED)
    fit(runs(days.avoid), cols[3], y, 47)
    y += 4.6
  }
  font('normal', 7.5, MUTED)
  pdf.text(pdf.splitTextToSize(hair.note, WIDTH) as string[], PAGE.margin, y + 1.5)
  footer(2)

  return new Uint8Array(pdf.output('arraybuffer'))
}
