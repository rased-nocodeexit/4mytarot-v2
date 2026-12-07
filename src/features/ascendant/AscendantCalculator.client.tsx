'use client'

/**
 * The calculator island of the ascendant page: birth date, time, place and time zone →
 * rising sign (with its degree), Sun and Moon sign, each linking to its sign profile, a
 * short interpretation and the ways on. Geocoding is the existing OpenStreetMap lookup of
 * @core/utils/ascendantCalculator (also used by the astro profile); nothing is stored.
 */
import Link from 'next/link'
import { useId, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode, type RefObject } from 'react'
import { ArrowRight, Calendar, Clock, Globe2, Info, Loader2, MapPin, Moon, Sun, Sunrise } from 'lucide-react'
import { geocodePlace } from '@core/utils/ascendantCalculator'
import { Glyph, fieldClass, labelClass } from '@/features/astro/lumen'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import type { AscendantCopy } from './copy'
import { computeChart, formatOffset, isValidTimeZone, parseDate, parseTime, timeZoneList, type AscendantSign, type ChartResult } from './logic'

export interface SignInfo {
  name: string
  symbol: string
  href: string
  text: string
}

interface Props {
  copy: Pick<AscendantCopy, 'form' | 'result'>
  signs: Record<AscendantSign, SignInfo>
  links: { astro: string; reading: string }
  /** Time zone shown before hydration (the locale's main zone). */
  defaultTimeZone: string
}

type Errors = Partial<Record<'date' | 'time' | 'place' | 'timeZone' | 'form', string>>
type Outcome = { chart: ChartResult; place: string; approximate: boolean }

const noopSubscribe = () => () => {}
const browserTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  } catch {
    return ''
  }
}

const todayIso = () => new Date().toISOString().slice(0, 10)

export function AscendantCalculator({ copy, signs, links, defaultTimeZone }: Props) {
  const f = copy.form
  const r = copy.result
  const uid = useId()
  const id = (name: string) => `${uid}-${name}`
  const deviceZone = useSyncExternalStore(noopSubscribe, browserTimeZone, () => '')
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [place, setPlace] = useState('')
  /** '' → the device's zone (or the locale default before hydration). */
  const [zoneChoice, setZoneChoice] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)
  const requestRef = useRef(0)

  const timeZone = zoneChoice || (isValidTimeZone(deviceZone) ? deviceZone : defaultTimeZone)
  const zones = useMemo(() => (hydrated ? timeZoneList(timeZone) : [timeZone]), [hydrated, timeZone])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next: Errors = {}
    if (!parseDate(date) || date > todayIso()) next.date = f.errors.date
    if (!parseTime(time)) next.time = f.errors.time
    if (place.trim().length < 2) next.place = f.errors.place
    if (!isValidTimeZone(timeZone)) next.timeZone = f.errors.timeZone
    setErrors(next)
    if (Object.keys(next).length) {
      const first = (['date', 'time', 'place', 'timeZone'] as const).find((k) => next[k])
      if (first) document.getElementById(id(first))?.focus()
      return
    }
    const request = ++requestRef.current
    setBusy(true)
    try {
      const geo = await geocodePlace(place)
      if (request !== requestRef.current) return
      if (!geo) {
        setErrors({ place: f.errors.geocoding })
        document.getElementById(id('place'))?.focus()
        return
      }
      const chart = computeChart({ date, time, timeZone, latitude: geo.latitude, longitude: geo.longitude })
      if (!chart) {
        setErrors({ form: f.errors.failed })
        return
      }
      setOutcome({ chart, place: geo.displayName, approximate: geo.confidence !== 'high' })
      requestAnimationFrame(() => {
        const el = resultRef.current
        if (!el) return
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
        el.focus({ preventScroll: true })
      })
    } catch {
      if (request === requestRef.current) setErrors({ form: f.errors.failed })
    } finally {
      if (request === requestRef.current) setBusy(false)
    }
  }

  const describedBy = (name: keyof Errors, hint?: boolean) => cn(hint && id(`${name}-hint`), errors[name] && id(`${name}-error`)) || undefined

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
      <form noValidate onSubmit={submit} aria-labelledby={id('title')} className="grid content-start gap-5">
        <h2 id={id('title')} className="font-serif text-[1.8rem] leading-tight text-ink sm:text-[2.1rem]">
          {f.title}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={id('date')} icon={<Calendar aria-hidden />} label={f.date} error={errors.date} errorId={id('date-error')}>
            <input
              id={id('date')}
              type="date"
              required
              min="1800-01-01"
              max={hydrated ? todayIso() : undefined}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-invalid={errors.date ? true : undefined}
              aria-describedby={describedBy('date')}
              className={fieldClass}
            />
          </Field>
          <Field
            id={id('time')}
            icon={<Clock aria-hidden />}
            label={f.time}
            hint={f.timeHint}
            hintId={id('time-hint')}
            error={errors.time}
            errorId={id('time-error')}
          >
            <input
              id={id('time')}
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-invalid={errors.time ? true : undefined}
              aria-describedby={describedBy('time', true)}
              className={fieldClass}
            />
          </Field>
        </div>
        <Field
          id={id('place')}
          icon={<MapPin aria-hidden />}
          label={f.place}
          hint={f.placeHint}
          hintId={id('place-hint')}
          error={errors.place}
          errorId={id('place-error')}
        >
          <input
            id={id('place')}
            type="text"
            required
            autoComplete="off"
            enterKeyHint="go"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder={f.placePlaceholder}
            aria-invalid={errors.place ? true : undefined}
            aria-describedby={describedBy('place', true)}
            className={fieldClass}
          />
        </Field>
        <Field
          id={id('timeZone')}
          icon={<Globe2 aria-hidden />}
          label={f.timeZone}
          hint={f.timeZoneHint}
          hintId={id('timeZone-hint')}
          error={errors.timeZone}
          errorId={id('timeZone-error')}
        >
          <select
            id={id('timeZone')}
            value={timeZone}
            onChange={(e) => setZoneChoice(e.target.value)}
            aria-invalid={errors.timeZone ? true : undefined}
            aria-describedby={describedBy('timeZone', true)}
            className={cn(fieldClass, 'appearance-auto pr-3')}
          >
            {zones.map((zone) => (
              <option key={zone} value={zone}>
                {zone.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </Field>

        {errors.form ? (
          <p role="alert" className="flex items-start gap-2 rounded-2xl bg-surface-sunken p-4 text-sm text-ink ring-1 ring-line">
            <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
            {errors.form}
          </p>
        ) : null}

        <div>
          <button type="submit" disabled={busy} className={buttonClass('primary', 'lg', 'w-full sm:w-auto')}>
            {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Sunrise className="size-4" aria-hidden />}
            {busy ? f.calculating : f.submit}
          </button>
          <p className="mt-4 text-xs leading-relaxed text-ink-muted">{f.privacy}</p>
        </div>
      </form>

      <div className="min-w-0">
        {outcome ? <Result outcome={outcome} copy={r} signs={signs} links={links} headingRef={resultRef} /> : <ResultPlaceholder copy={r} />}
      </div>
    </div>
  )
}

function Field({
  id,
  icon,
  label,
  hint,
  hintId,
  error,
  errorId,
  children,
}: {
  id: string
  icon: ReactNode
  label: string
  hint?: string
  hintId?: string
  error?: string
  errorId: string
  children: ReactNode
}) {
  return (
    <div className="grid content-start gap-2">
      <label htmlFor={id} className={cn(labelClass, '[&>svg]:size-4 [&>svg]:text-accent')}>
        {icon}
        {label}
      </label>
      {children}
      {hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm font-semibold text-ink">
          <span aria-hidden className="mr-1.5 text-accent">
            !
          </span>
          {error}
        </p>
      ) : null}
    </div>
  )
}

function ResultPlaceholder({ copy }: { copy: AscendantCopy['result'] }) {
  return (
    <div className="grid h-full min-h-64 place-items-center rounded-3xl border border-dashed border-line bg-surface-sunken/50 p-8 text-center">
      <div>
        <span aria-hidden className="mx-auto grid size-14 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-accent/30">
          <Sunrise className="size-6" />
        </span>
        <p className="mt-4 font-serif text-[1.4rem] text-ink">{copy.title}</p>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">
          {copy.ascendant} · {copy.sun} · {copy.moon}
        </p>
      </div>
    </div>
  )
}

function Result({
  outcome,
  copy,
  signs,
  links,
  headingRef,
}: {
  outcome: Outcome
  copy: AscendantCopy['result']
  signs: Record<AscendantSign, SignInfo>
  links: { astro: string; reading: string }
  headingRef: RefObject<HTMLHeadingElement | null>
}) {
  const { chart } = outcome
  const asc = signs[chart.ascendant.sign]
  return (
    <section aria-labelledby="ascendant-result-title" className="grid gap-4">
      <h2
        id="ascendant-result-title"
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-28 font-serif text-[1.8rem] leading-tight text-ink focus:outline-none sm:text-[2.1rem]"
      >
        {copy.title}
      </h2>

      <div className="aura-ring relative isolate overflow-hidden rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-card)] sm:p-7">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink-muted">
          <Sunrise className="size-4 text-accent" aria-hidden />
          {copy.ascendant}
        </p>
        <p className="mt-2 flex items-center gap-3">
          <Glyph symbol={asc.symbol} className="text-[2.4rem] text-accent" />
          <span className="aura-text font-serif text-[2.4rem] leading-none sm:text-[2.8rem]">{asc.name}</span>
        </p>
        <p className="mt-2 text-sm tabular-nums text-ink-muted">{copy.degree.replace('{degree}', String(Math.floor(chart.ascendant.degree)))}</p>
        <Link href={asc.href} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-accent underline-offset-4 hover:underline">
          {copy.signProfile}: {asc.name}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {chart.sun ? <SmallSign icon={<Sun aria-hidden />} label={copy.sun} sign={signs[chart.sun]} more={copy.signProfile} /> : null}
        {chart.moon ? (
          <SmallSign
            icon={<Moon aria-hidden />}
            label={copy.moon}
            sign={signs[chart.moon.sign]}
            more={copy.signProfile}
            note={chart.moon.nearBoundary ? copy.moonBoundary : undefined}
          />
        ) : null}
      </div>

      <div className="grid gap-1 text-xs leading-relaxed text-ink-muted">
        <p className="break-words">
          <span className="font-semibold">{copy.placeFound}:</span> {outcome.place}
          {outcome.approximate ? <span className="ml-1.5 font-semibold text-ink">({copy.placeApprox})</span> : null}
        </p>
        <p>{copy.timeZoneUsed.replace('{offset}', formatOffset(chart.utc.offsetMinutes))}</p>
      </div>
      {chart.zoneMismatch ? (
        <p role="note" className="flex items-start gap-2 rounded-2xl bg-surface-sunken p-4 text-sm text-ink ring-1 ring-line">
          <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
          {copy.zoneMismatch}
        </p>
      ) : null}

      <div className="rounded-3xl bg-surface-sunken/60 p-6 ring-1 ring-inset ring-line">
        <h3 className="font-serif text-[1.35rem] leading-snug text-ink">{copy.interpretationTitle}</h3>
        <p className="mt-2 leading-relaxed text-ink-muted">{asc.text}</p>
      </div>

      <div className="rounded-3xl bg-surface-raised p-6 ring-1 ring-line">
        <h3 className="font-serif text-[1.35rem] leading-snug text-ink">{copy.ctaTitle}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{copy.ctaText}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={links.astro} className={buttonClass('primary', 'md')}>
            {copy.ctaAstro}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link href={links.reading} className={buttonClass('secondary', 'md')}>
            {copy.ctaReading}
          </Link>
        </div>
      </div>
    </section>
  )
}

function SmallSign({ icon, label, sign, more, note }: { icon: ReactNode; label: string; sign: SignInfo; more: string; note?: string }) {
  return (
    <div className="rounded-3xl bg-surface-raised p-5 ring-1 ring-line">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink-muted [&>svg]:size-4 [&>svg]:text-accent">
        {icon}
        {label}
      </p>
      <p className="mt-2 flex items-center gap-2 font-serif text-[1.6rem] leading-none text-ink">
        <Glyph symbol={sign.symbol} className="text-[1.4rem] text-accent" />
        {sign.name}
      </p>
      {note ? <p className="mt-2 text-xs leading-relaxed text-ink-muted">{note}</p> : null}
      <Link href={sign.href} className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent underline-offset-4 hover:underline">
        {more}
        <span className="sr-only">: {sign.name}</span>
        <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  )
}
