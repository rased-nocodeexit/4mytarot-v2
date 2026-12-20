'use client'

/**
 * Premium islands of the horoscope pages. The public horoscope is server HTML (passed in
 * as `children`); for a premium user these swap it for the personal AI horoscope, exactly
 * where v1 did, and hide the upsell teasers.
 *
 * Endpoints (built by the account workstream), all GET, same-origin cookie session, no-store:
 *   /api/personal/daily-horoscope?sign=<en key>&locale=<locale>
 *       → 200 { horoscope: PersonalDailyHoroscope | null, isNew: boolean }
 *   /api/personal/weekly-horoscope?sign=<en key>&locale=<locale>
 *       → 200 { horoscope: PersonalWeeklyHoroscope | null, isNew: boolean }
 *   /api/personal/life-area-horoscope?area=<love|career|finance|health>&sign=<en key>&locale=<locale>
 *       → 200 { horoscope: PersonalLifeAreaHoroscope | null, isNew: boolean }
 *   401 (not signed in) / 403 (no premium) / 5xx → { error: string }
 * Each returns the stored horoscope for the current period or generates it (v1 edge
 * functions generate-daily-horoscope / generate-weekly-horoscope / generate-life-area-horoscope).
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, Calendar, Crown, Download, Heart, Lightbulb, Loader2, RefreshCw, Sparkles, Target, TrendingUp } from 'lucide-react'
import { useAccount } from '@/features/session/client'
import { useI18n } from '@/i18n/client'
import type { LifeArea, WesternSign } from '@/routes/astro'
import { cn } from '@/ui/cn'
import { successDialog } from '@/ui/dialog'
import { Button } from '@/ui/primitives'

export interface PersonalDailyHoroscope {
  date: string
  sun_sign: string | null
  moon_sign: string | null
  theme: string
  challenges: string | null
  opportunities: string | null
  advice: string | null
}

export interface PersonalWeeklyHoroscope {
  week_start: string
  sun_sign: string | null
  moon_sign: string | null
  theme: string
  challenges: string | null
  opportunities: string | null
  advice: string | null
  lucky_days: string[] | null
  focus_areas: string[] | null
}

export interface PersonalLifeAreaHoroscope {
  date: string
  life_area: LifeArea
  sun_sign: string | null
  moon_sign: string | null
  theme: string
  current_energy: string | null
  opportunities: string | null
  challenges: string | null
  advice: string | null
}

interface Loaded<T> {
  horoscope: T | null
  isNew: boolean
  isLoading: boolean
  error: string | null
}

/** Fetches a personal horoscope once the account is known to be premium. */
function usePersonal<T>(url: string | null) {
  const [state, setState] = useState<Loaded<T>>({ horoscope: null, isNew: false, isLoading: false, error: null })
  const seq = useRef(0)
  const load = useCallback(async () => {
    if (!url) return
    const id = ++seq.current
    // Keep the existing content visible during a refresh (v1 behaviour).
    setState((s) => ({ ...s, isLoading: true, error: null }))
    try {
      const res = await fetch(url, { cache: 'no-store', credentials: 'same-origin' })
      const data = (await res.json().catch(() => ({}))) as { horoscope?: T | null; isNew?: boolean; error?: string }
      if (id !== seq.current) return
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`)
      setState({ horoscope: data.horoscope ?? null, isNew: !!data.isNew, isLoading: false, error: null })
    } catch (err) {
      if (id !== seq.current) return
      setState((s) => ({ ...s, isLoading: false, error: err instanceof Error ? err.message : 'error' }))
    }
  }, [url])
  useEffect(() => {
    void load()
  }, [load])
  return { ...state, refetch: load }
}

/** v1 `!hasSubscription` blocks: server HTML shows them; premium users get them hidden. */
export function HideForPremium({ children }: { children: ReactNode }) {
  const { entitlements } = useAccount()
  if (entitlements.premium) return null
  return <>{children}</>
}

const BOX_TONES = {
  gold: 'bg-accent-soft/80 ring-accent/20',
  muted: 'bg-surface-sunken/60 ring-line',
  violet: 'bg-accent-soft ring-accent/20',
  emerald: 'bg-[hsl(150_45%_95%)] ring-[hsl(150_32%_84%)] dark:bg-[hsl(155_30%_10%)] dark:ring-[hsl(155_28%_20%)]',
  rose: 'bg-[hsl(18_100%_96%)] ring-[hsl(16_85%_88%)] dark:bg-[hsl(12_38%_12%)] dark:ring-[hsl(12_40%_22%)]',
} as const
const ICON_TONES: Record<keyof typeof BOX_TONES, string> = {
  gold: 'text-accent',
  muted: 'text-accent',
  violet: 'text-accent',
  emerald: 'text-[hsl(155_60%_26%)] dark:text-[hsl(150_55%_72%)]',
  rose: 'text-[hsl(12_72%_40%)] dark:text-[hsl(16_100%_78%)]',
}

function Box({ tone = 'muted', icon, title, children }: { tone?: keyof typeof BOX_TONES; icon?: ReactNode; title?: string; children: ReactNode }) {
  return (
    <div className={cn('rounded-3xl p-5 ring-1 sm:p-6 [&_p]:text-[1rem] [&_p]:leading-[1.75] [&_p]:text-ink/85', BOX_TONES[tone])}>
      <div className="flex items-start gap-3.5">
        {icon ? (
          <span className={cn('grid size-9 shrink-0 place-items-center rounded-full bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line [&_svg]:size-[1.05rem]', ICON_TONES[tone])}>
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 self-center">
          {title ? <h3 className="mb-1.5 font-sans text-[1.02rem] font-bold tracking-normal text-ink">{title}</h3> : null}
          {children}
        </div>
      </div>
    </div>
  )
}

function Status({ message, error }: { message: string | null; error?: boolean }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cn('text-sm font-medium', error ? 'text-[hsl(4_70%_45%)] dark:text-[hsl(4_90%_72%)]' : 'text-ink-muted', !message && 'sr-only')}
    >
      {message ?? ''}
    </p>
  )
}

function Spinner() {
  return (
    <div className="space-y-3 py-4" role="status">
      <div className="h-4 w-full animate-pulse rounded-full bg-surface-sunken motion-reduce:animate-none" />
      <div className="h-4 w-5/6 animate-pulse rounded-full bg-surface-sunken motion-reduce:animate-none" />
      <div className="h-4 w-2/3 animate-pulse rounded-full bg-surface-sunken motion-reduce:animate-none" />
      <span className="sr-only">…</span>
    </div>
  )
}

function PersonalShell({ title, subtitle, badge, actions, children }: { title: string; subtitle?: string; badge?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-float)] ring-1 ring-accent/25 sm:p-8 lg:p-10">
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-32 -top-40 -z-10 h-72 w-[30rem] opacity-50 blur-3xl" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)]">
            <Crown className="size-5" aria-hidden />
          </span>
          <h2 className="hyphens-auto text-[1.35rem] font-[450] leading-tight tracking-[-0.01em] text-ink sm:text-[1.55rem]">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          {badge}
          {actions}
        </div>
      </div>
      {subtitle ? <p className="mt-3 text-ink-muted">{subtitle}</p> : null}
      <div className="mt-6 space-y-4">{children}</div>
    </section>
  )
}

// ---- Daily --------------------------------------------------------------------

export function DailyPersonal({ locale, sign, children }: { locale: string; sign: WesternSign; children: ReactNode }) {
  const { t } = useI18n()
  const { entitlements } = useAccount()
  const url = entitlements.premium ? `/api/personal/daily-horoscope?sign=${sign}&locale=${locale}` : null
  const { horoscope, isLoading, isNew, refetch } = usePersonal<PersonalDailyHoroscope>(url)
  // v1: the personal text replaces the general one when it was written for this sign.
  const show = entitlements.premium && horoscope && (horoscope.sun_sign === sign || !horoscope.sun_sign)
  if (!show || !horoscope) return <>{children}</>
  return (
    <PersonalShell
      title={t('horoscope.personalized.title')}
      subtitle={t('horoscope.personalized.subtitle')}
      badge={isNew ? <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-ink">{t('common.new')}</span> : null}
    >
      {isLoading && !horoscope ? (
        <Spinner />
      ) : (
        <>
          <Box tone="gold" icon={<Sparkles aria-hidden />} title={t('horoscope.sections.theme')}>
            <p className="text-ink/90">{horoscope.theme}</p>
          </Box>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {horoscope.challenges ? (
              <Box icon={<Target aria-hidden />} title={t('horoscope.sections.challenges')}>
                <p className="text-sm text-ink-muted">{horoscope.challenges}</p>
              </Box>
            ) : null}
            {horoscope.opportunities ? (
              <Box icon={<Heart aria-hidden />} title={t('horoscope.sections.opportunities')}>
                <p className="text-sm text-ink-muted">{horoscope.opportunities}</p>
              </Box>
            ) : null}
          </div>
          {horoscope.advice ? (
            <Box tone="violet" icon={<Lightbulb aria-hidden />} title={t('horoscope.sections.advice')}>
              <p className="italic text-ink/90">&ldquo;{horoscope.advice}&rdquo;</p>
            </Box>
          ) : null}
          <Button variant="ghost" size="sm" onClick={() => void refetch()} disabled={isLoading} className="text-ink-muted">
            <RefreshCw className={cn('size-4', isLoading && 'animate-spin motion-reduce:animate-none')} aria-hidden />
            {t('common.refresh')}
          </Button>
        </>
      )}
    </PersonalShell>
  )
}

// ---- Weekly -------------------------------------------------------------------

export function WeeklyPersonal({ locale, sign, children }: { locale: string; sign: WesternSign; children: ReactNode }) {
  const { t } = useI18n()
  const { entitlements } = useAccount()
  const url = entitlements.premium ? `/api/personal/weekly-horoscope?sign=${sign}&locale=${locale}` : null
  const { horoscope, isLoading } = usePersonal<PersonalWeeklyHoroscope>(url)
  const [exporting, setExporting] = useState(false)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)

  // v1: personal content only when it was written for the sign of this page.
  const show = entitlements.premium && horoscope && horoscope.sun_sign === sign
  if (!show || !horoscope) return <>{children}</>

  const exportPdf = async () => {
    setExporting(true)
    setMessage(null)
    try {
      const { generateWeeklyHoroscopePdf } = await import('@core/utils/weeklyHoroscopePdfGenerator')
      await generateWeeklyHoroscopePdf({ horoscope, language: locale, t: (key) => t(key) })
      void successDialog({ icon: 'file', title: t('dialog.pdf.title'), description: t('dialog.pdf.text') })
    } catch (err) {
      console.error('PDF export error:', err)
      setMessage({ text: `${t('common.error')}: ${t('weeklyHoroscope.exportError')}`, error: true })
    } finally {
      setExporting(false)
    }
  }

  return (
    <PersonalShell
      title={t('weeklyHoroscope.personalTitle')}
      actions={
        <Button variant="secondary" size="sm" onClick={() => void exportPdf()} disabled={exporting}>
          {exporting ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Download className="size-4" aria-hidden />}
          PDF
        </Button>
      }
    >
      {isLoading && !horoscope ? (
        <Spinner />
      ) : (
        <>
          <Box tone="gold" icon={<Sparkles aria-hidden />} title={t('weeklyHoroscope.themeLabel')}>
            <p className="leading-relaxed text-ink/90">{horoscope.theme}</p>
          </Box>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {horoscope.opportunities ? (
              <Box tone="emerald" icon={<TrendingUp aria-hidden />} title={t('weeklyHoroscope.opportunities')}>
                <p className="text-sm text-ink-muted">{horoscope.opportunities}</p>
              </Box>
            ) : null}
            {horoscope.challenges ? (
              <Box tone="rose" icon={<AlertTriangle aria-hidden />} title={t('weeklyHoroscope.challenges')}>
                <p className="text-sm text-ink-muted">{horoscope.challenges}</p>
              </Box>
            ) : null}
          </div>
          {horoscope.advice ? (
            <Box tone="violet" icon={<Lightbulb aria-hidden />} title={t('weeklyHoroscope.advice')}>
              <p className="italic text-ink/90">&ldquo;{horoscope.advice}&rdquo;</p>
            </Box>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {horoscope.lucky_days?.length ? (
              <Box tone="gold" icon={<Calendar aria-hidden />} title={t('weeklyHoroscope.luckyDays')}>
                <ul className="flex flex-wrap gap-2">
                  {horoscope.lucky_days.map((day, i) => (
                    <li key={i} className="rounded-full bg-surface-raised px-3 py-1 text-xs font-semibold text-ink ring-1 ring-line">
                      {day}
                    </li>
                  ))}
                </ul>
              </Box>
            ) : null}
            {horoscope.focus_areas?.length ? (
              <Box tone="muted" icon={<Target aria-hidden />} title={t('weeklyHoroscope.focusAreas')}>
                <ul className="flex flex-wrap gap-2">
                  {horoscope.focus_areas.map((area, i) => (
                    <li key={i} className="rounded-full bg-surface-raised px-3 py-1 text-xs font-semibold text-ink ring-1 ring-line">
                      {area}
                    </li>
                  ))}
                </ul>
              </Box>
            ) : null}
          </div>
          <Status message={message?.text ?? null} error={message?.error} />
        </>
      )}
    </PersonalShell>
  )
}

// ---- Life area ----------------------------------------------------------------

export function LifeAreaPersonal({
  locale,
  sign,
  area,
  areaName,
  symbol,
  children,
}: {
  locale: string
  sign: WesternSign
  area: LifeArea
  areaName: string
  symbol: string
  children: ReactNode
}) {
  const { t } = useI18n()
  const { entitlements } = useAccount()
  const url = entitlements.premium ? `/api/personal/life-area-horoscope?area=${area}&sign=${sign}&locale=${locale}` : null
  const { horoscope, isLoading, isNew, refetch } = usePersonal<PersonalLifeAreaHoroscope>(url)
  const [exporting, setExporting] = useState(false)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)

  // v1 showed the personal area horoscope to every premium user, whatever the page's sign.
  if (!entitlements.premium || !horoscope) return <>{children}</>

  const exportPdf = async () => {
    setExporting(true)
    setMessage(null)
    try {
      const { generateLifeAreaHoroscopePdf } = await import('@core/utils/lifeAreaHoroscopePdfGenerator')
      await generateLifeAreaHoroscopePdf({
        horoscope: { ...horoscope, life_area: area },
        zodiacSign: sign,
        zodiacSymbol: symbol,
        areaName,
        language: locale,
        t: (key) => t(key),
      })
      void successDialog({ icon: 'file', title: t('dialog.pdf.title'), description: t('dialog.pdf.text') })
    } catch (err) {
      console.error('PDF export error:', err)
      setMessage({ text: `${t('common.error')}: ${t('lifeAreaHoroscope.exportError')}`, error: true })
    } finally {
      setExporting(false)
    }
  }

  return (
    <PersonalShell
      title={t('horoscope.personalized.title')}
      badge={isNew ? <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-ink">{t('common.new')}</span> : null}
    >
      {isLoading && !horoscope ? (
        <Spinner />
      ) : (
        <>
          <Box tone="gold" icon={<Sparkles aria-hidden />} title={t('horoscope.sections.theme')}>
            <p className="text-ink/90">{horoscope.theme}</p>
          </Box>
          {horoscope.current_energy ? (
            <Box>
              <p className="text-ink/90">{horoscope.current_energy}</p>
            </Box>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {horoscope.opportunities ? (
              <Box icon={<Heart aria-hidden />} title={t('horoscope.sections.opportunities')}>
                <p className="text-sm text-ink-muted">{horoscope.opportunities}</p>
              </Box>
            ) : null}
            {horoscope.challenges ? (
              <Box icon={<Target aria-hidden />} title={t('horoscope.sections.challenges')}>
                <p className="text-sm text-ink-muted">{horoscope.challenges}</p>
              </Box>
            ) : null}
          </div>
          {horoscope.advice ? (
            <Box tone="violet" icon={<Lightbulb aria-hidden />} title={t('horoscope.sections.advice')}>
              <p className="italic text-ink/90">&ldquo;{horoscope.advice}&rdquo;</p>
            </Box>
          ) : null}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => void refetch()} disabled={isLoading} className="text-ink-muted">
              <RefreshCw className={cn('size-4', isLoading && 'animate-spin motion-reduce:animate-none')} aria-hidden />
              {t('common.refresh')}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => void exportPdf()} disabled={exporting}>
              {exporting ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Download className="size-4" aria-hidden />}
              {t('lifeAreaHoroscope.exportPdf')}
            </Button>
          </div>
          <Status message={message?.text ?? null} error={message?.error} />
        </>
      )}
    </PersonalShell>
  )
}
