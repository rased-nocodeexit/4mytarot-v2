import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const revalidateTag = vi.fn()
vi.mock('next/cache', () => ({ revalidateTag: (...args: unknown[]) => revalidateTag(...args) }))

import { DATED_SITEMAP, checkDatedPages, datedPages, markDayStale, shownDay } from './rollover'
import { DAY_TAG } from './shared'

const page = (day: string) => `<main><h1>x</h1><time dateTime="${day}">x</time><time dateTime="2020-01-01">old</time></main>`

describe('day rollover', () => {
  it('marks the day tag stale (never expired at once) and names the Zurich day', () => {
    // 23:30 UTC on 21 Dec is already 22 Dec in Zurich.
    expect(markDayStale(new Date('2026-12-21T23:30:00Z'))).toEqual({ day: '2026-12-22', tag: DAY_TAG })
    expect(markDayStale(new Date('2026-12-21T22:59:59Z')).day).toBe('2026-12-21')
    // Summer time: midnight in Zurich is 22:00 UTC.
    expect(markDayStale(new Date('2026-07-01T22:00:01Z')).day).toBe('2026-07-02')
    // { expire: 0 } would make a sign page answer with the HTML of the last build.
    expect(revalidateTag).toHaveBeenCalledWith(DAY_TAG, 'max')
    expect(revalidateTag).not.toHaveBeenCalledWith(DAY_TAG, { expire: 0 })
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
})

describe('check of the dated pages', () => {
  const now = new Date('2026-12-21T23:05:00Z')
  const expected = new Map(datedPages('2026-12-22').map((p) => [p.path, p.expect]))
  const counting = (answer: (path: string, n: number) => { status: number; html: string }) => {
    const calls = new Map<string, number>()
    const fetchPage = async (path: string) => {
      const n = (calls.get(path) ?? 0) + 1
      calls.set(path, n)
      return answer(path, n)
    }
    return { calls, fetchPage }
  }
  const right = (path: string) => (path === DATED_SITEMAP ? { status: 200, html: '<urlset/>' } : { status: 200, html: page(expected.get(path)!) })

  it('opens every page twice and passes when the second answer shows its day', async () => {
    // The first answer is yesterday's copy (the app rebuilds the page behind it), the second is new.
    const { calls, fetchPage } = counting((path, n) => (n === 1 ? { status: 200, html: page('2026-12-21') } : right(path)))
    expect(await checkDatedPages({ now, fetchPage, pauseMs: 0, spacingMs: 0 })).toEqual({ day: '2026-12-22', checked: 516, wrong: [] })
    // 516 pages and the sitemap that lists them, each asked for twice.
    expect(calls.size).toBe(517)
    expect(calls.get(DATED_SITEMAP)).toBe(2)
    expect([...calls.values()].every((n) => n === 2)).toBe(true)
  })

  it('asks a page that is still wrong again, and fails when it stays wrong', async () => {
    const { calls, fetchPage } = counting((path, n) => {
      // One page needs a third request, another never turns.
      if (path === '/de/horoskope/heute/stier/' && n < 3) return { status: 200, html: page('2026-12-21') }
      if (path === '/de/horoskope/morgen/zwillinge/') return { status: 200, html: page('2026-12-22') }
      return right(path)
    })
    await expect(checkDatedPages({ now, fetchPage, pauseMs: 0, spacingMs: 0, retries: 3 })).rejects.toThrow(
      /check-dated-pages: 1 of 516 pages show the wrong day \(2026-12-22\): \/de\/horoskope\/morgen\/zwillinge\/ shows 2026-12-22, expected 2026-12-23/,
    )
    expect(calls.get('/de/horoskope/heute/stier/')).toBe(3)
    expect(calls.get('/de/horoskope/morgen/zwillinge/')).toBe(2 + 3)
    expect(calls.get('/de/horoskope/')).toBe(2)
  })

  it('counts an error page or an unreachable page as wrong', async () => {
    const noon = new Date('2026-12-21T12:00:00Z')
    await expect(checkDatedPages({ now: noon, pauseMs: 0, spacingMs: 0, retries: 1, fetchPage: async () => ({ status: 500, html: '' }) })).rejects.toThrow(/516 of 516/)
    await expect(checkDatedPages({ now: noon, pauseMs: 0, spacingMs: 0, retries: 1, fetchPage: async () => Promise.reject(new Error('down')) })).rejects.toThrow(/shows HTTP 0/)
  })
})
