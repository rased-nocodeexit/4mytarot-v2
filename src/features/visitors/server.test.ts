import { MongoClient, type Db } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ensureIndexes } from '@/db/collections'
import { MAX_VIEWS_PER_DAY } from './logic'

vi.mock('server-only', () => ({}))

const { loadVisitorReport, recordVisit, visitorKey } = await import('./server')

let server: MongoMemoryServer
let client: MongoClient
let db: Db

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  client = await new MongoClient(server.getUri()).connect()
  db = client.db('visitors-test')
  await ensureIndexes(db)
}, 120_000)

afterAll(async () => {
  await client?.close()
  await server?.stop()
})

beforeEach(async () => {
  await Promise.all(['visitorDays', 'visitors', 'visitCounters'].map((name) => db.collection(name).deleteMany({})))
})

const A = visitorKey('203.0.113.7', 'test-secret')
const B = visitorKey('198.51.100.23', 'test-secret')
/** Zurich is UTC+1 in winter: 09:00Z = 10:00 local. */
const at = (iso: string) => new Date(iso)
const view = (key: string, iso: string, path = '/de/', source: string | null = null) => recordVisit(db, { key, path, source, now: at(iso) })

describe('visitorKey', () => {
  it('is a stable, keyed, non-reversible hash of the IP', () => {
    expect(A).toMatch(/^[0-9a-f]{32}$/)
    expect(visitorKey('203.0.113.7', 'test-secret')).toBe(A)
    expect(visitorKey('203.0.113.7', 'other-secret')).not.toBe(A)
    expect(B).not.toBe(A)
    expect(A).not.toContain('203')
  })
})

describe('recordVisit', () => {
  it('counts views, visits (30-minute gap) and one visitor per day', async () => {
    await view(A, '2026-12-01T09:00:00Z', '/de/', 'google.com')
    await view(A, '2026-12-01T09:10:00Z', '/de/mondkalender/', 'google.com')
    await view(A, '2026-12-01T09:39:00Z', '/de/mondkalender/')
    await view(A, '2026-12-01T10:15:00Z', '/de/', 'bing.com') // 36 min after the last view → new visit

    const report = await loadVisitorReport(db, 'day', at('2026-12-01T12:00:00Z'))
    expect(report.current).toEqual({ visitors: 1, newVisitors: 1, visits: 2, views: 4 })
    expect(report.topPages).toEqual([
      { path: '/de/', views: 2 },
      { path: '/de/mondkalender/', views: 2 },
    ])
    // The source counts once per visit, from the view that started it.
    expect(report.topSources).toEqual([
      { source: 'bing.com', visits: 1 },
      { source: 'google.com', visits: 1 },
    ])
    // Nothing but the key is stored about the visitor.
    const docs = await db.collection('visitorDays').find().toArray()
    expect(JSON.stringify(docs)).not.toContain('203.0.113.7')
  })

  it('stops counting a visitor after MAX_VIEWS_PER_DAY views', async () => {
    await db.collection('visitorDays').insertOne({
      _id: `2026-12-01:${A}` as never,
      v: A,
      day: '2026-12-01',
      week: '2026-W49',
      views: MAX_VIEWS_PER_DAY,
      visits: 1,
      firstAt: at('2026-12-01T08:00:00Z'),
      lastAt: at('2026-12-01T08:59:00Z'),
    })
    await view(A, '2026-12-01T09:00:00Z')
    expect(await db.collection('visitCounters').countDocuments()).toBe(0)
  })
})

describe('loadVisitorReport', () => {
  beforeEach(async () => {
    // A: Monday 30 Nov, Tuesday 1 Dec and (00:30 Zurich time) Wednesday 2 Dec. B: Tuesday only.
    await view(A, '2026-11-30T09:00:00Z')
    await view(A, '2026-12-01T09:00:00Z')
    await view(B, '2026-12-01T09:05:00Z', '/en/')
    await view(B, '2026-12-01T09:06:00Z', '/en/reading/')
    await view(A, '2026-12-01T23:30:00Z')
  })

  it('daily: today vs yesterday, one row per day since the first visit', async () => {
    const report = await loadVisitorReport(db, 'day', at('2026-12-02T10:00:00Z'))
    expect(report.today).toBe('2026-12-02')
    expect(report.firstDay).toBe('2026-11-30')
    expect(report.current).toEqual({ visitors: 1, newVisitors: 0, visits: 1, views: 1 })
    expect(report.previous).toEqual({ visitors: 2, newVisitors: 1, visits: 2, views: 3 })
    expect(report.rows.map((r) => [r.key, r.totals.visitors])).toEqual([
      ['2026-12-02', 1],
      ['2026-12-01', 2],
      ['2026-11-30', 1],
    ])
    // Summed per day it would be 4; distinct over the three days it is 2.
    expect(report.rowsTotal).toEqual({ visitors: 2, newVisitors: 2, visits: 4, views: 5 })
  })

  it('weekly, monthly and yearly count every visitor once per period', async () => {
    const now = at('2026-12-02T10:00:00Z')
    const week = await loadVisitorReport(db, 'week', now)
    expect(week.current).toEqual({ visitors: 2, newVisitors: 2, visits: 4, views: 5 })
    expect(week.rows[0]).toMatchObject({ key: '2026-W49', totals: { visitors: 2 } })

    const month = await loadVisitorReport(db, 'month', now)
    expect(month.current.visitors).toBe(2)
    expect(month.previous).toEqual({ visitors: 1, newVisitors: 1, visits: 1, views: 1 })
    expect(month.rows.map((r) => [r.key, r.totals.visitors])).toEqual([
      ['2026-12', 2],
      ['2026-11', 1],
    ])

    const year = await loadVisitorReport(db, 'year', now)
    expect(year.current).toEqual({ visitors: 2, newVisitors: 2, visits: 4, views: 5 })
    expect(year.rows).toHaveLength(1)
  })

  it('all time: every visitor ever, rows per year, no previous period', async () => {
    const report = await loadVisitorReport(db, 'all', at('2026-12-02T10:00:00Z'))
    expect(report.range).toBeNull()
    expect(report.previous).toBeNull()
    expect(report.current).toEqual({ visitors: 2, newVisitors: 2, visits: 4, views: 5 })
    expect(report.rows.map((r) => r.key)).toEqual(['2026'])
    expect(report.topPages[0]).toEqual({ path: '/de/', views: 3 })
  })

  it('reports zeros and no history before the first visit', async () => {
    await Promise.all(['visitorDays', 'visitors', 'visitCounters'].map((name) => db.collection(name).deleteMany({})))
    const report = await loadVisitorReport(db, 'month', at('2026-12-02T10:00:00Z'))
    expect(report.firstDay).toBeNull()
    expect(report.current).toEqual({ visitors: 0, newVisitors: 0, visits: 0, views: 0 })
    expect(report.rows).toHaveLength(1)
    expect(report.topPages).toEqual([])
  })
})
