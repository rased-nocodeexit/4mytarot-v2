import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const revalidateTag = vi.fn()
vi.mock('next/cache', () => ({ revalidateTag: (...args: unknown[]) => revalidateTag(...args) }))

import { checkDay, datedPages, expireDay, shownDay } from './rollover'
import { DAY_TAG } from './shared'

const page = (day: string) => `<main><h1>x</h1><time dateTime="${day}">x</time><time dateTime="2020-01-01">old</time></main>`

describe('day rollover', () => {
  it('expires the day tag at once and names the Zurich day', () => {
    // 23:30 UTC on 21 Dec is already 22 Dec in Zurich.
    expect(expireDay(new Date('2026-12-21T23:30:00Z'))).toEqual({ day: '2026-12-22', tag: DAY_TAG })
    expect(expireDay(new Date('2026-12-21T22:59:59Z')).day).toBe('2026-12-21')
    // Summer time: midnight in Zurich is 22:00 UTC.
    expect(expireDay(new Date('2026-07-01T22:00:01Z')).day).toBe('2026-07-02')
    expect(revalidateTag).toHaveBeenCalledWith(DAY_TAG, { expire: 0 })
  })

  it('lists every dated horoscope page with the day it must show', () => {
    const pages = datedPages('2026-12-23')
    expect(pages).toHaveLength(6 * (2 + 12 * 7))
    const expectOf = (path: string) => pages.find((p) => p.path === path)?.expect
    expect(expectOf('/de/horoskope/')).toBe('2026-12-23')
    expect(expectOf('/de/horoskope/heute/stier/')).toBe('2026-12-23')
    expect(expectOf('/de/horoskope/morgen/')).toBe('2026-12-24')
    expect(expectOf('/de/horoskope/morgen/zwillinge/')).toBe('2026-12-24')
    expect(expectOf('/fr/horoscopes/demain/vierge/')).toBe('2026-12-24')
    // The week page is headed by its Monday.
    expect(expectOf('/de/horoskope/woche/widder/')).toBe('2026-12-21')
    expect(expectOf('/en/horoscopes/career/leo/')).toBe('2026-12-23')
    // Year change: tomorrow of 31 December.
    expect(datedPages('2026-12-31').find((p) => p.path === '/de/horoskope/morgen/')?.expect).toBe('2027-01-01')
  })

  it('reads the first date of a page', () => {
    expect(shownDay(page('2026-12-21'))).toBe('2026-12-21')
    expect(shownDay('<time datetime="2026-12-22">x</time>')).toBe('2026-12-22')
    expect(shownDay('<p>no date</p>')).toBeNull()
  })

  it('passes when every page shows its day', async () => {
    const now = new Date('2026-12-21T23:05:00Z')
    const expected = new Map(datedPages('2026-12-22').map((p) => [p.path, p.expect]))
    const report = await checkDay({ now, fetchPage: async (path) => ({ status: 200, html: page(expected.get(path)!) }) })
    expect(report).toEqual({ day: '2026-12-22', checked: 516, wrong: [] })
  })

  it('asks a wrong page a second time and fails when it stays wrong', async () => {
    const now = new Date('2026-12-21T23:05:00Z')
    const expected = new Map(datedPages('2026-12-22').map((p) => [p.path, p.expect]))
    const calls = new Map<string, number>()
    const fetchPage = async (path: string) => {
      const n = (calls.get(path) ?? 0) + 1
      calls.set(path, n)
      // Yesterday's copy once for one page (fine on the second try), for good for another.
      if (path === '/de/horoskope/heute/stier/' && n === 1) return { status: 200, html: page('2026-12-21') }
      if (path === '/de/horoskope/morgen/zwillinge/') return { status: 200, html: page('2026-12-22') }
      return { status: 200, html: page(expected.get(path)!) }
    }
    await expect(checkDay({ now, fetchPage })).rejects.toThrow(/1 of 516 pages show the wrong day \(2026-12-22\): \/de\/horoskope\/morgen\/zwillinge\/ shows 2026-12-22, expected 2026-12-23/)
    expect(calls.get('/de/horoskope/heute/stier/')).toBe(2)
  })

  it('counts an error page or an unreachable page as wrong', async () => {
    const now = new Date('2026-12-21T12:00:00Z')
    await expect(checkDay({ now, fetchPage: async () => ({ status: 500, html: '' }) })).rejects.toThrow(/516 of 516/)
    await expect(checkDay({ now, fetchPage: async () => Promise.reject(new Error('down')) })).rejects.toThrow(/shows HTTP 0/)
  })
})
