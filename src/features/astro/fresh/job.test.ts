import { MongoClient, type Db } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { ensureIndexes } from '@/db/collections'
import type { HoroscopeText } from '@/db/schemas/horoscopes'
import { AiError } from '@/features/personal/generators/types'
import { mockAi } from './fixtures.test-utils'
import { MAX_ATTEMPTS, generateHoroscopes, spentAttempts, targetPeriods } from './job'
import { defaultSwitches, resolveSwitches, visibleText } from './settings'

let server: MongoMemoryServer
let client: MongoClient
let db: Db

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  client = await new MongoClient(server.getUri()).connect()
  db = client.db('test')
  await ensureIndexes(db)
}, 120_000)

afterAll(async () => {
  await client?.close()
  await server?.stop()
})

beforeEach(async () => {
  await db.collection('horoscopeTexts').deleteMany({})
})

/** Tuesday 15 December 2026, 01:00 Zurich (00:00 UTC). */
const NIGHT = new Date('2026-12-15T00:00:00Z')
const texts = () => db.collection<HoroscopeText>('horoscopeTexts')

describe('targetPeriods', () => {
  it('covers today and tomorrow, the day after from 20:00 Zurich, this week, and next week at the weekend', () => {
    expect(targetPeriods(NIGHT)).toEqual([
      { kind: 'daily', period: '2026-12-15' },
      { kind: 'daily', period: '2026-12-16' },
      { kind: 'weekly', period: '2026-12-14' },
    ])
    // Tuesday 21:30 Zurich.
    expect(targetPeriods(new Date('2026-12-15T20:30:00Z')).map((p) => p.period)).toEqual(['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-14'])
    // Saturday 02:00 Zurich: next week's texts too.
    expect(targetPeriods(new Date('2026-12-19T01:00:00Z')).filter((p) => p.kind === 'weekly').map((p) => p.period)).toEqual(['2026-12-14', '2026-12-21'])
  })
})

describe('generateHoroscopes', () => {
  const base = { now: NIGHT, switches: defaultSwitches(), locales: ['de', 'en'] as const, signs: ['aries', 'leo'] as const, deadlineMs: 60_000 }

  it('writes every missing text once and is idempotent', async () => {
    const ai = mockAi()
    const first = await generateHoroscopes(db, ai, { ...base, locales: [...base.locales], signs: [...base.signs] })
    // 3 periods × 2 languages × 2 signs
    expect(first).toMatchObject({ missing: 12, written: 12, failed: 0, aiCalls: 12, stoppedBy: null })
    const doc = await texts().findOne({ kind: 'daily', period: '2026-12-16', sign: 'leo', lang: 'de' })
    expect(doc).toMatchObject({ status: 'ok', model: 'mock-model', attempts: 1, reviewed: false, reviewedAt: null })
    expect(doc?.sections?.overview).toMatch(/Mond/)
    expect(doc?.facts.forSign.sign).toBe('leo')
    expect(ai.calls[0].json).toBe(true)

    const second = await generateHoroscopes(db, ai, { ...base, locales: [...base.locales], signs: [...base.signs] })
    expect(second).toMatchObject({ missing: 0, written: 0, aiCalls: 0 })
    expect(ai.calls).toHaveLength(12)
    expect(await texts().countDocuments()).toBe(12)
  })

  it('retries a rejected answer once, then stores a failed record that pages never show', async () => {
    const ai = mockAi({ answer: (req, n) => (n === 1 ? 'not json' : req.user.includes('Widder') ? '{"overview":"Hello there, this is English."}' : undefined as unknown as string) })
    const report = await generateHoroscopes(db, ai, { ...base, locales: ['de'], signs: ['aries'], kinds: ['daily'] })
    expect(report).toMatchObject({ written: 0, failed: 2, aiCalls: 4 })
    const failed = await texts().findOne({ period: '2026-12-15', sign: 'aries', lang: 'de' })
    expect(failed).toMatchObject({ status: 'failed', sections: null, attempts: 2 })
    expect(failed?.issues.join(' ')).toMatch(/invalid_json/)

    // Next run tries again; once the budget is used up it stops asking.
    await texts().updateMany({}, { $set: { attempts: MAX_ATTEMPTS } })
    const later = await generateHoroscopes(db, mockAi(), { ...base, locales: ['de'], signs: ['aries'], kinds: ['daily'] })
    expect(later).toMatchObject({ missing: 2, skipped: 2, aiCalls: 0 })
  })

  it('accepts the retry when the first answer is rejected', async () => {
    const ai = mockAi({ answer: (_req, n) => (n === 1 ? '{"overview": "kurz"}' : (undefined as unknown as string)) })
    const report = await generateHoroscopes(db, ai, { ...base, locales: ['de'], signs: ['aries'], kinds: ['weekly'] })
    expect(report).toMatchObject({ written: 1, failed: 0, aiCalls: 2 })
    expect(await texts().findOne({ kind: 'weekly' })).toMatchObject({ status: 'ok', attempts: 2 })
  })

  it('shows the second try the sentences the first draft copied from yesterday', async () => {
    const run = { ...base, locales: ['de' as const], signs: ['aries' as const], kinds: ['daily' as const] }
    await generateHoroscopes(db, mockAi(), run)
    const today = await texts().findOne({ period: '2026-12-15', sign: 'aries', lang: 'de' })
    await texts().deleteOne({ period: '2026-12-16', sign: 'aries', lang: 'de' })

    const ai = mockAi({ answer: (_req, n) => (n === 1 ? JSON.stringify(today?.sections) : (undefined as unknown as string)) })
    const report = await generateHoroscopes(db, ai, run)
    expect(report).toMatchObject({ missing: 1, written: 1, failed: 0, aiCalls: 2 })
    expect(ai.calls[0].user).not.toContain('Dein erster Entwurf wurde abgelehnt')
    expect(ai.calls[1].user).toContain('Dein erster Entwurf wurde abgelehnt')
    // Quoted one per line under the note (the first eight; the whole draft was a copy here).
    expect(ai.calls[1].user).toContain(`  "${today?.sections?.love.split('. ')[0]}."`)
    expect((await texts().findOne({ period: '2026-12-16', sign: 'aries', lang: 'de' }))?.issues.join(' ')).toMatch(/copied_from_previous/)
  })

  it('does not spend attempts on calls the provider did not answer', async () => {
    const run = { ...base, locales: ['de' as const], signs: ['aries' as const], kinds: ['daily' as const] }
    const down = await generateHoroscopes(db, mockAi({ answer: () => new AiError('AI_ERROR', 'down') }), run)
    expect(down).toMatchObject({ written: 0, failed: 2, aiCalls: 4 })
    // Like the four texts of 21 Dec 2026: two rejected drafts, then four calls the provider refused.
    await texts().updateMany({}, { $set: { attempts: MAX_ATTEMPTS, issues: ['copied_from_previous', 'formal_address', 'ai_error:AI_ERROR', 'ai_error:AI_ERROR', 'ai_error:AI_ERROR', 'ai_error:AI_ERROR'] } })
    const back = await generateHoroscopes(db, mockAi(), run)
    expect(back).toMatchObject({ missing: 2, written: 2, skipped: 0 })
  })

  it('counts the answered calls of a text', () => {
    expect(spentAttempts(undefined)).toBe(0)
    expect(spentAttempts({ attempts: 6, issues: ['invalid_json', 'ai_error:AI_ERROR', 'ai_error:AI_ERROR'] })).toBe(4)
    // Only the last ten issues are kept, so a provider that keeps failing still ends the attempts.
    expect(spentAttempts({ attempts: 16, issues: Array(10).fill('ai_error:AI_ERROR') })).toBe(MAX_ATTEMPTS)
  })

  it('stops at once on a fatal AI error', async () => {
    const ai = mockAi({ answer: () => new AiError('AI_PAYMENT_REQUIRED', 'quota') })
    const report = await generateHoroscopes(db, ai, { ...base, locales: [...base.locales], signs: [...base.signs], concurrency: 1 })
    expect(report).toMatchObject({ stoppedBy: 'fatal_ai_error', fatalError: 'AI_PAYMENT_REQUIRED', written: 0, aiCalls: 1 })
    expect(await texts().countDocuments()).toBe(0)
  })

  it('stops starting new texts at the soft deadline', async () => {
    const report = await generateHoroscopes(db, mockAi(), { ...base, locales: [...base.locales], signs: [...base.signs], deadlineMs: -1 })
    expect(report).toMatchObject({ stoppedBy: 'deadline', written: 0, skipped: 12 })
  })

  it('dry run: counts the gaps and returns a sample prompt without calling the AI or writing', async () => {
    const ai = mockAi()
    const report = await generateHoroscopes(db, ai, { ...base, locales: ['en'], signs: ['aries'], dryRun: true })
    expect(report).toMatchObject({ dryRun: true, missing: 3, written: 0, aiCalls: 0 })
    expect(report.samplePrompt?.user).toContain('Write the daily horoscope for Aries for Tuesday, December 15, 2026.')
    expect(ai.calls).toHaveLength(0)
    expect(await texts().countDocuments()).toBe(0)
  })

  it('only generates the languages and kinds switched on', async () => {
    const switches = resolveSwitches({ enabled: { de: { daily: false, tomorrow: false }, en: { weekly: false } } })
    const report = await generateHoroscopes(db, mockAi(), { ...base, locales: [...base.locales], signs: ['aries'], switches })
    // de: weekly only; en: the two days only.
    expect(report.written).toBe(3)
    expect(await texts().distinct('kind', { lang: 'de' })).toEqual(['weekly'])
    expect(await texts().distinct('kind', { lang: 'en' })).toEqual(['daily'])
  })
})

describe('page fallback (visibleText)', () => {
  it('shows a generated text only where its view is switched on, else the static text', () => {
    const on = defaultSwitches()
    const off = resolveSwitches({ enabled: { fr: { daily: false, tomorrow: false } } })
    expect(visibleText(on, 'daily', 'fr', { a: 1 })).toEqual({ a: 1 })
    expect(visibleText(off, 'daily', 'fr', { a: 1 })).toBeNull()
    expect(visibleText(off, 'tomorrow', 'fr', { a: 1 })).toBeNull()
    expect(visibleText(off, 'weekly', 'fr', { a: 1 })).toEqual({ a: 1 })
    expect(visibleText(on, 'daily', 'de', null)).toBeNull()
  })
})
