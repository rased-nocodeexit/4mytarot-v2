/**
 * v1 AstroDayPanel: the part of a horoscope page that really changes with the date — the
 * Moon's sign, phase and aspect to the reader's sign, and a tarot card drawn for the sign
 * and period. Server-rendered and deterministic (@core/lib/astroDay), so every visitor and
 * crawler sees the same text for the same Zurich day.
 */
import Link from 'next/link'
import { ArrowRight, Moon, Sparkles } from 'lucide-react'
import {
  ASTRO_DAY_LABELS,
  MOON_ASPECT_TEXT,
  MOON_IN,
  MOON_PHASE_LABELS,
  MOON_PHASE_MEANING,
  MOON_PHASE_PREFIX,
} from '@core/lib/astroDay'
import { getTranslator } from '@/i18n/server'
import type { LifeArea, WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { cn } from '@/ui/cn'
import { OrbitArt } from '@/ui/decor'
import { panelClass } from '@/ui/page'
import { PanelHeading } from '../lumen'
import { astroDayData, formatDay } from './server'

type Phase = keyof (typeof MOON_PHASE_LABELS)['de']

/** Illuminated share of the disc per phase; waning phases are mirrored. */
const LIT: Record<Phase, { k: number; waning: boolean }> = {
  new: { k: 0, waning: false },
  waxingCrescent: { k: 0.25, waning: false },
  firstQuarter: { k: 0.5, waning: false },
  waxingGibbous: { k: 0.75, waning: false },
  full: { k: 1, waning: false },
  waningGibbous: { k: 0.75, waning: true },
  lastQuarter: { k: 0.5, waning: true },
  waningCrescent: { k: 0.25, waning: true },
}

/** The Moon's phase drawn as an inline SVG disc (decorative). */
function MoonDisc({ phase, className }: { phase: Phase; className?: string }) {
  const { k, waning } = LIT[phase] ?? LIT.full
  const rx = (40 * Math.abs(1 - 2 * k)).toFixed(2)
  const lit = k === 0 ? null : k === 1 ? 'M50 10a40 40 0 1 1 0 80a40 40 0 1 1 0-80Z' : `M50 10A40 40 0 0 1 50 90A${rx} 40 0 0 ${k < 0.5 ? 0 : 1} 50 10Z`
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <defs>
        <radialGradient id="astro-moon-lit" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor="var(--color-uv-100)" />
          <stop offset="1" stopColor="var(--color-uv-300)" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke="white" strokeOpacity="0.3" strokeWidth="1.2" strokeDasharray="1 4" strokeLinecap="round" />
      <circle cx="50" cy="50" r="40" fill="white" fillOpacity="0.1" />
      {lit ? <path d={lit} fill="url(#astro-moon-lit)" transform={waning ? 'matrix(-1 0 0 1 100 0)' : undefined} /> : null}
    </svg>
  )
}

export async function AstroDayPanel({
  locale,
  sign,
  period,
  refKey,
  area,
}: {
  locale: Locale
  sign: WesternSign
  period: 'day' | 'week'
  /** Day key of the period start: today (day) or this week's Monday (week). */
  refKey: string
  area?: LifeArea
}) {
  const [{ t }, data] = await Promise.all([getTranslator(locale), astroDayData(locale, sign, period, refKey, area)])
  const L = ASTRO_DAY_LABELS[locale]
  const signName = t(`zodiac.${sign}`)
  const dayLabel = (key: string) => formatDay(key, locale, { weekday: 'short', day: 'numeric', month: 'numeric' })

  return (
    <div className="grid gap-3 sm:gap-4">
      <section className="relative isolate overflow-hidden rounded-3xl bg-ink-950 p-6 text-white shadow-[var(--shadow-float)] ring-1 ring-white/10 dark:bg-ink-900 sm:p-8">
        <div aria-hidden className="absolute -right-24 -top-28 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.5),transparent)] blur-2xl" />
        <div aria-hidden className="lumen-aurora absolute inset-0 -z-10 opacity-20 blur-2xl" />
        <OrbitArt bare rings={3} className="absolute -right-44 -top-44 -z-10 w-[30rem] text-white/[0.08]" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <span aria-hidden className="mb-4 grid size-11 place-items-center rounded-2xl bg-white/10 text-uv-200 ring-1 ring-white/15">
              <Moon className="size-5" />
            </span>
            <h2 className="hyphens-auto text-[1.5rem] font-[450] leading-tight tracking-[-0.01em] text-white sm:text-[1.7rem]">{period === 'week' ? L.moonThisWeek : L.moonToday}</h2>
          </div>
          <MoonDisc phase={data.moonPhase as Phase} className="size-20 shrink-0 drop-shadow-[0_0_28px_hsl(42_80%_80%/0.45)] sm:size-24" />
        </div>
        <div className="mt-5 space-y-3 leading-relaxed text-white/85">
          {period === 'day' ? (
            <>
              <p>
                {MOON_IN[locale](t(`zodiac.${data.moonSign}`))} {MOON_PHASE_PREFIX[locale]}{' '}
                <strong className="font-semibold text-white">{MOON_PHASE_LABELS[locale][data.moonPhase]}</strong>.
              </p>
              <p>{MOON_ASPECT_TEXT[locale][data.moonAspect](signName)}</p>
              <p className="border-t border-white/10 pt-3 font-serif text-[1.08rem] italic leading-snug text-white/70">{MOON_PHASE_MEANING[locale][data.moonPhase]}</p>
            </>
          ) : (
            <>
              <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl bg-white/[0.06] ring-1 ring-white/10">
                {data.week.map((run) => (
                  <li key={run.from} className="px-4 py-2.5 text-[0.95rem]">
                    <span className="font-semibold text-uv-200">
                      <time dateTime={run.from}>{dayLabel(run.from)}</time>
                      {run.to > run.from ? (
                        <>
                          {' – '}
                          <time dateTime={run.to}>{dayLabel(run.to)}</time>
                        </>
                      ) : null}
                      :
                    </span>{' '}
                    {MOON_IN[locale](t(`zodiac.${run.sign}`)).replace(/.$/, '')}
                    {' · '}
                    {MOON_PHASE_LABELS[locale][run.phase]}
                  </li>
                ))}
              </ul>
              <p className="font-serif text-[1.08rem] italic leading-snug text-white/70">{MOON_PHASE_MEANING[locale][data.moonPhase]}</p>
            </>
          )}
        </div>
      </section>

      {data.card ? (
        <section className={cn(panelClass, 'relative isolate overflow-hidden p-6 sm:p-8')}>
          <div aria-hidden className="lumen-aurora pointer-events-none absolute -left-20 -top-24 -z-10 h-64 w-[28rem] opacity-50 blur-3xl" />
          <PanelHeading icon={<Sparkles aria-hidden />} title={period === 'week' ? L.cardOfWeek(signName) : L.cardOfDay(signName)} />
          <div className="mt-6 grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start lg:grid-cols-1">
            <div className="relative isolate mx-auto grid w-full max-w-[16rem] place-items-center overflow-hidden rounded-3xl bg-[linear-gradient(180deg,hsl(42_80%_97%),hsl(42_80%_93%))] px-6 py-7 ring-1 ring-line dark:bg-[linear-gradient(180deg,hsl(42_80%_12%),hsl(42_80%_9%))] sm:w-48 lg:w-full lg:max-w-none">
              <OrbitArt bare rings={3} className="absolute left-1/2 top-1/2 -z-10 w-[26rem] -translate-x-1/2 -translate-y-1/2 text-ink/[0.07] dark:text-white/[0.08]" />
              <div aria-hidden className="absolute inset-[15%] -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_72%/0.45),transparent)] blur-2xl" />
              <div className="w-32 -rotate-3 transition duration-500 hover:rotate-0 motion-reduce:transform-none sm:w-28 lg:w-36">
                <TarotCardImage cardId={data.card.id} alt={data.card.name} sizes="144px" />
              </div>
            </div>
            <div className="min-w-0 space-y-3">
              <h3 className="font-serif text-[1.45rem] font-[450] leading-tight text-ink">{data.card.name}</h3>
              {data.card.text ? <p className="leading-relaxed text-ink/85">{data.card.text}</p> : null}
              {data.card.advice ? <p className="border-l-2 border-accent/40 pl-4 font-serif text-[1.08rem] italic leading-snug text-ink-muted">{data.card.advice}</p> : null}
              {data.card.lexiconHref ? (
                <Link href={data.card.lexiconHref} className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent no-underline hover:underline">
                  {L.moreAboutCard}: {data.card.name}
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                </Link>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  )
}
