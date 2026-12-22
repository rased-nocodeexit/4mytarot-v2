/**
 * Job `generate-horoscopes`: fills the gaps in `horoscopeTexts`. Idempotent, so cron runs it
 * every 30 minutes through the night and each run only writes what is missing:
 *   - daily texts for today (in case a run was missed) and tomorrow, and from 20:00 Zurich time
 *     also the day after tomorrow, so the tomorrow pages never go without text at midnight;
 *   - weekly texts for this week, and on Saturday and Sunday for next week.
 * Only the languages and kinds switched on in the admin (./settings.ts).
 *
 * One AI call per sign × language × period with strict JSON; a rejected answer (./validate.ts)
 * is retried once, with the sentences and words it was rejected for named in the prompt (most
 * rejections were sentences repeated from the day before, and the same prompt gave the same
 * sentences again). Then the text stays missing (a 'failed' document records why; after
 * MAX_ATTEMPTS answered calls no run tries it again; a call the provider did not answer, network
 * or 5xx, spends nothing, see spentAttempts). Runs a few calls in parallel, stops starting new
 * ones before the soft deadline, and stops at once on a fatal AI error (no key, quota, rate limit).
 *
 * No 'server-only' and no DB/AI imports: the database and the AI call are injected, so the
 * tests run it against an in-memory MongoDB with a mocked model.
 */
import type { Db } from 'mongodb'
import { ObjectId } from 'mongodb'
import type { HoroscopeText } from '@/db/schemas/horoscopes'
import { zurichParts } from '@/features/calendar/astro'
import { isFatalAiError } from '@/features/personal/generators/sharedA'
import type { AiChat } from '@/features/personal/generators/types'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { LOCALES, type Locale } from '@/routes/locales'
import type { HoroscopeSections } from './copy'
import { buildHoroscopePrompt, type RetryFeedback } from './prompt'
import { generatesDays, generatesWeeks, type FreshSwitches } from './settings'
import { addDays, mondayKeyOf, periodSky, signSky, weekdayOf, type HoroscopeFacts, type HoroscopeKind, type PeriodSky } from './sky'
import { parseSections, repeatedSentences, validateSections } from './validate'

/** AI calls one document may use across all runs (2 per run: first try + one retry): three runs. */
export const MAX_ATTEMPTS = 6

/**
 * The attempts a text has used: its calls minus those the provider did not answer (issues
 * `ai_error:…`, one entry per call, the last ten kept). A provider outage must not use up the
 * budget: on 21 Dec 2026 an exhausted credit, then answered as a plain error, used all six
 * attempts of four texts in one hour, and they were never tried again. Because only the last
 * ten issues are kept, a text whose provider keeps failing still stops after about 16 calls.
 */
export function spentAttempts(doc: { attempts?: number; issues?: string[] } | undefined): number {
  if (!doc) return 0
  const unanswered = (doc.issues ?? []).filter((issue) => issue.startsWith('ai_error:')).length
  return Math.max(0, (doc.attempts ?? 0) - unanswered)
}

export interface GenerateOptions {
  now: Date
  switches: FreshSwitches
  dryRun?: boolean
  /** Limit to some languages / signs / kinds (manual runs and the local quality check). */
  locales?: Locale[]
  signs?: WesternSign[]
  kinds?: HoroscopeKind[]
  /** Parallel AI calls (default 3). */
  concurrency?: number
  /** Stop starting new texts after this many ms (default 200 s: plus one 90 s AI call it stays under the cron's 300 s curl limit). */
  deadlineMs?: number
  log?: (line: string) => void
}

export interface Target {
  kind: HoroscopeKind
  period: string
  sign: WesternSign
  lang: Locale
}

export interface GenerateReport {
  dryRun: boolean
  today: string
  periods: { kind: HoroscopeKind; period: string }[]
  /** Texts that were missing when the run started. */
  missing: number
  written: number
  failed: number
  /** Not attempted: deadline reached, fatal AI error, or the attempt budget used up. */
  skipped: number
  aiCalls: number
  stoppedBy: 'deadline' | 'fatal_ai_error' | null
  fatalError: string | null
  /** In a dry run: the prompt of the first missing text, to check the wording. */
  samplePrompt?: { system?: string; user: string }
  writtenKeys: string[]
}

const keyOf = (t: Target) => `${t.kind}:${t.period}:${t.sign}:${t.lang}`

/** Zurich day key of `now`. */
export function zurichToday(now: Date): string {
  const p = zurichParts(now)
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
}

/** The periods a run at `now` makes sure exist (see the module comment). */
export function targetPeriods(now: Date): { kind: HoroscopeKind; period: string }[] {
  const today = zurichToday(now)
  const late = zurichParts(now).hour >= 20
  const days = [today, addDays(today, 1), ...(late ? [addDays(today, 2)] : [])]
  const monday = mondayKeyOf(today)
  const weekday = weekdayOf(today)
  const weeks = [monday, ...(weekday === 6 || weekday === 0 ? [addDays(monday, 7)] : [])]
  return [...days.map((period) => ({ kind: 'daily' as const, period })), ...weeks.map((period) => ({ kind: 'weekly' as const, period }))]
}

const previousPeriod = (kind: HoroscopeKind, period: string) => addDays(period, kind === 'daily' ? -1 : -7)

async function runPool<T>(items: T[], size: number, worker: (item: T) => Promise<void>, stop: () => boolean): Promise<void> {
  let next = 0
  const lanes = Array.from({ length: Math.max(1, Math.min(size, items.length)) }, async () => {
    while (next < items.length && !stop()) {
      const item = items[next++]
      await worker(item)
    }
  })
  await Promise.all(lanes)
}

export async function generateHoroscopes(db: Db, ai: AiChat, opts: GenerateOptions): Promise<GenerateReport> {
  const started = Date.now()
  const log = opts.log ?? (() => {})
  const deadline = opts.deadlineMs ?? 200_000
  const col = db.collection<HoroscopeText>('horoscopeTexts')
  const kinds = opts.kinds ?? ['daily', 'weekly']
  const periods = targetPeriods(opts.now).filter((p) => kinds.includes(p.kind))
  const locales = (opts.locales ?? LOCALES).filter((l) => LOCALES.includes(l))
  const signs = opts.signs ?? WESTERN_SIGNS

  const report: GenerateReport = {
    dryRun: !!opts.dryRun,
    today: zurichToday(opts.now),
    periods,
    missing: 0,
    written: 0,
    failed: 0,
    skipped: 0,
    aiCalls: 0,
    stoppedBy: null,
    fatalError: null,
    writtenKeys: [],
  }

  // What already exists for these periods (ok texts, and failed ones with their attempt count).
  const existing = await col
    .find({ $or: periods.map((p) => ({ kind: p.kind, period: p.period })) }, { projection: { kind: 1, period: 1, sign: 1, lang: 1, status: 1, attempts: 1, issues: 1, sections: 1 } })
    .toArray()
  const byKey = new Map(existing.map((d) => [keyOf(d), d]))

  const targets: Target[] = []
  for (const p of periods) {
    for (const lang of locales) {
      const on = p.kind === 'daily' ? generatesDays(opts.switches, lang) : generatesWeeks(opts.switches, lang)
      if (!on) continue
      for (const sign of signs) {
        const t: Target = { kind: p.kind, period: p.period, sign, lang }
        const doc = byKey.get(keyOf(t))
        if (doc?.status === 'ok') continue
        report.missing++
        if (spentAttempts(doc) >= MAX_ATTEMPTS) {
          report.skipped++
          continue
        }
        targets.push(t)
      }
    }
  }
  log(`[horoscopes] ${report.missing} missing, ${targets.length} to generate (${periods.map((p) => `${p.kind} ${p.period}`).join(', ')})${opts.dryRun ? ' – dry run' : ''}`)

  // The sky is computed once per period; each sign reads it.
  const skies = new Map<string, PeriodSky>()
  const factsFor = (t: Target): HoroscopeFacts => {
    const id = `${t.kind}:${t.period}`
    if (!skies.has(id)) skies.set(id, periodSky(t.kind, t.period))
    const sky = skies.get(id)!
    return { sky, forSign: signSky(sky, t.sign) }
  }

  // Previous texts of the same sign (no repeated sentences) and other signs of the same period.
  const prevDocs = targets.length
    ? await col
        .find(
          { status: 'ok', $or: [...new Set(targets.map((t) => `${t.kind}|${previousPeriod(t.kind, t.period)}`))].map((s) => ({ kind: s.split('|')[0] as HoroscopeKind, period: s.split('|')[1] })) },
          { projection: { kind: 1, period: 1, sign: 1, lang: 1, sections: 1 } },
        )
        .toArray()
    : []
  const previous = new Map(prevDocs.map((d) => [keyOf(d), d.sections]))
  const siblings = new Map<string, HoroscopeSections[]>()
  const siblingKey = (t: Pick<Target, 'kind' | 'period' | 'lang'>) => `${t.kind}:${t.period}:${t.lang}`
  for (const d of existing) if (d.status === 'ok' && d.sections) siblings.set(siblingKey(d), [...(siblings.get(siblingKey(d)) ?? []), d.sections])

  if (opts.dryRun) {
    const first = targets[0]
    if (first) {
      const req = buildHoroscopePrompt({ kind: first.kind, locale: first.lang, facts: factsFor(first), previous: previous.get(keyOf({ ...first, period: previousPeriod(first.kind, first.period) })) ?? null })
      report.samplePrompt = { system: req.system, user: req.user }
    }
    report.skipped += targets.length
    return report
  }

  let fatal = false
  const stop = () => {
    if (fatal) return true
    if (Date.now() - started > deadline) {
      report.stoppedBy ??= 'deadline'
      return true
    }
    return false
  }

  await runPool(
    targets,
    opts.concurrency ?? 3,
    async (t) => {
      const facts = factsFor(t)
      const prev = previous.get(keyOf({ ...t, period: previousPeriod(t.kind, t.period) })) ?? null
      const issues: string[] = []
      // What the second try is told about the first draft (the sentences and words it was rejected for).
      let retry: RetryFeedback | null = null
      let accepted: { sections: HoroscopeSections; model: string } | null = null
      let calls = 0
      // The retry only while the run is inside its deadline (the first call always runs once started).
      for (let attempt = 0; attempt < 2 && !accepted && !fatal && (attempt === 0 || !stop()); attempt++) {
        calls++
        report.aiCalls++
        try {
          const res = await ai(buildHoroscopePrompt({ kind: t.kind, locale: t.lang, facts, previous: prev, retry }))
          const parsed = parseSections(res.content)
          if (!parsed.ok) {
            issues.push(parsed.error)
            continue
          }
          const problems = validateSections(parsed.sections, { locale: t.lang, kind: t.kind, facts, previous: prev, siblings: siblings.get(siblingKey(t)) })
          if (problems.length) {
            issues.push(problems.join(','))
            retry = {
              repeated: repeatedSentences(parsed.sections, [prev, ...(siblings.get(siblingKey(t)) ?? [])]),
              banned: problems.filter((p) => p.startsWith('banned:')).map((p) => p.slice(7)),
              formal: problems.includes('formal_address'),
            }
          } else accepted = { sections: parsed.sections, model: res.model }
        } catch (error) {
          if (isFatalAiError(error)) {
            fatal = true
            report.stoppedBy = 'fatal_ai_error'
            report.fatalError = (error as { code?: string }).code ?? String(error)
            log(`[horoscopes] fatal AI error, stopping: ${report.fatalError}`)
            return
          }
          issues.push(`ai_error:${(error as { code?: string }).code ?? 'unknown'}`)
        }
      }
      const now = new Date()
      const filter = { kind: t.kind, period: t.period, sign: t.sign, lang: t.lang }
      if (accepted) {
        await col.updateOne(
          filter,
          {
            $set: { status: 'ok', sections: accepted.sections, facts, model: accepted.model, issues, updatedAt: now, reviewed: false, reviewedAt: null, reviewedBy: null },
            $inc: { attempts: calls },
            $setOnInsert: { _id: new ObjectId(), createdAt: now },
          },
          { upsert: true },
        )
        siblings.set(siblingKey(t), [...(siblings.get(siblingKey(t)) ?? []), accepted.sections])
        report.written++
        report.writtenKeys.push(keyOf(t))
        log(`[horoscopes] ok ${keyOf(t)}${issues.length ? ` (after: ${issues.join(' | ')})` : ''}`)
      } else {
        await col.updateOne(
          { ...filter, status: { $ne: 'ok' } },
          {
            $set: { status: 'failed', sections: null, facts, model: null, updatedAt: now, reviewed: false, reviewedAt: null, reviewedBy: null },
            $push: { issues: { $each: issues.length ? issues : ['no_answer'], $slice: -10 } },
            $inc: { attempts: calls },
            $setOnInsert: { _id: new ObjectId(), createdAt: now },
          },
          { upsert: true },
        )
        report.failed++
        log(`[horoscopes] rejected ${keyOf(t)}: ${issues.join(' | ')}`)
      }
    },
    stop,
  )

  report.skipped += targets.length - report.written - report.failed
  log(`[horoscopes] done: ${report.written} written, ${report.failed} failed, ${report.skipped} skipped, ${report.aiCalls} AI calls in ${Math.round((Date.now() - started) / 1000)} s`)
  return report
}

