/**
 * iCalendar file (RFC 5545) of a year's new moons, quarters and full moons, for Apple, Google and
 * Outlook calendars. Every event is an instant in UTC, so each calendar shows it in the reader's
 * own time zone. Events do not block time (TRANSPARENT) and carry stable UIDs: importing the file
 * again updates the entries instead of doubling them. Pure module.
 */
import type { QuarterEvent } from './astro'

export interface MoonIcsEvent extends QuarterEvent {
  summary: string
  description: string
}

/** Text values: backslash, semicolon, comma and line breaks are escaped (RFC 5545, 3.3.11). */
const escapeText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Lines longer than 75 octets are folded: CRLF plus a space, never inside a character. */
export function foldLine(line: string): string {
  const out: string[] = []
  let part = ''
  let bytes = 0
  for (const char of line) {
    const size = Buffer.byteLength(char)
    if (bytes + size > 75) {
      out.push(part)
      part = ' '
      bytes = 1
    }
    part += char
    bytes += size
  }
  return [...out, part].join('\r\n')
}

/** "20270122T121700Z", cut to the minute like the times on the page. */
const utcStamp = (iso: string) =>
  new Date(Math.floor(Date.parse(iso) / 60_000) * 60_000)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+/, '')

export function moonIcs({ name, language, url, events }: { name: string; language: string; url: string; events: readonly MoonIcsEvent[] }): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//4mytarot.com//Moon calendar//${language.toUpperCase()}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(name)}`,
    ...events.flatMap((e) => {
      const start = utcStamp(e.time)
      return [
        'BEGIN:VEVENT',
        `UID:${e.phase}-${e.time.slice(0, 10)}@4mytarot.com`,
        // The data of a past or future instant never change, so the stamp is the event itself.
        `DTSTAMP:${start}`,
        `DTSTART:${start}`,
        `DTEND:${start}`,
        `SUMMARY:${escapeText(e.summary)}`,
        `DESCRIPTION:${escapeText(e.description)}`,
        `URL:${url}`,
        'TRANSP:TRANSPARENT',
        'END:VEVENT',
      ]
    }),
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}
