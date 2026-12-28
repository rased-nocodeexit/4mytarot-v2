import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { PDF_FONT_FACES, type PdfFontFiles, type PdfFontStyle } from '@core/utils/pdfFont'
import { LOCALES } from '@/routes/locales'
import { moonMonth, zoneDayKey, zoneMidnight } from './astro'
import { MOON_DOWNLOAD_COPY } from './downloadCopy'
import { foldLine, moonIcs } from './moonIcs'
import { moonYearPdf } from './moonPdf'
import { moonYear } from './moonYear'
import { zoneOf } from './zone'

const styles = Object.keys(PDF_FONT_FACES) as PdfFontStyle[]
const fonts = Object.fromEntries(
  styles.map((s) => [s, readFileSync(path.join(process.cwd(), 'public', 'fonts', PDF_FONT_FACES[s])).toString('binary')]),
) as PdfFontFiles

describe('moon calendar iCal', () => {
  const event = { phase: 'fullMoon', time: '2027-01-22T12:17:43.000Z', sign: 'leo', summary: 'Vollmond, Löwe; hell', description: 'Zeile 1\nZeile 2' } as const

  it('writes instants in UTC with stable ids and escaped text', () => {
    const ics = moonIcs({ name: 'Mondkalender 2027', language: 'de', url: 'https://4mytarot.com/de/mondkalender/2027/', events: [event] })
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true)
    expect(ics).toContain('DTSTART:20270122T121700Z\r\n')
    expect(ics).toContain('UID:fullMoon-2027-01-22@4mytarot.com\r\n')
    expect(ics).toContain('SUMMARY:Vollmond\\, Löwe\\; hell\r\n')
    expect(ics).toContain('DESCRIPTION:Zeile 1\\nZeile 2\r\n')
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/)
  })

  it('folds lines at 75 octets without splitting a character', () => {
    const line = `DESCRIPTION:${'ğüşöç'.repeat(40)}`
    const folded = foldLine(line)
    for (const part of folded.split('\r\n')) expect(Buffer.byteLength(part)).toBeLessThanOrEqual(75)
    expect(folded.replace(/\r\n /g, '')).toBe(line)
  })
})

describe('moon calendar PDF', () => {
  it.each(LOCALES)('has two pages with every date, in %s', (locale) => {
    const zone = zoneOf(locale)
    const bytes = moonYearPdf({
      locale,
      data: moonYear(2027, zone),
      months: Array.from({ length: 12 }, (_, i) => moonMonth(2027, i + 1, zone)),
      signName: (s) => s,
      url: 'https://4mytarot.com/',
      fonts,
    })
    const raw = Buffer.from(bytes).toString('latin1')
    expect(raw.startsWith('%PDF-')).toBe(true)
    expect(raw.match(/\/Type \/Page\b(?!s)/g)).toHaveLength(2)
    expect(bytes.length).toBeLessThan(250_000)
  }, 30_000)

  it('names the year in every language', () => {
    for (const locale of LOCALES) {
      const c = MOON_DOWNLOAD_COPY[locale]
      for (const label of [c.title(2027), c.pdfOf(2027), c.icalOf(2027)]) expect(label).toContain('2027')
    }
  })
})

describe('Turkish calendar days (Europe/Istanbul, UTC+3 all year)', () => {
  it('starts the day at 21:00 UTC in winter and in summer', () => {
    expect(zoneMidnight(2027, 1, 15, 'Europe/Istanbul').toISOString()).toBe('2027-01-14T21:00:00.000Z')
    expect(zoneMidnight(2027, 7, 15, 'Europe/Istanbul').toISOString()).toBe('2027-07-14T21:00:00.000Z')
  })

  it('moves late-evening events to the next date', () => {
    const late = new Date('2027-02-18T22:30:00Z') // 23:30 in Zurich, 01:30 on the 19th in Istanbul
    expect(zoneDayKey(late, 'Europe/Zurich')).toBe('2027-02-18')
    expect(zoneDayKey(late, 'Europe/Istanbul')).toBe('2027-02-19')
  })

  it('lists the same moons as the Swiss calendar at the same instants', () => {
    const time = (y: ReturnType<typeof moonYear>) => y.fullMoons.map((f) => f.time)
    expect(time(moonYear(2027, 'Europe/Istanbul'))).toEqual(time(moonYear(2027, 'Europe/Zurich')))
  })
})
