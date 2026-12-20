'use client'

/**
 * The interactive part of the astro profile (v1 pages/AstroProfile.tsx): birth data with
 * astronomical Sun/Moon/Ascendant calculation or manual sign selection, saving to the
 * account, element balance, Sun–Moon synergy, ascendant selector and the premium AI
 * analysis tabs with PDF export. Signed-in only, like v1 (anonymous visitors go to login).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import * as Tabs from '@radix-ui/react-tabs'
import {
  Briefcase,
  Calculator,
  Calendar,
  Clock,
  Download,
  Edit3,
  Heart,
  Info,
  Loader2,
  MapPin,
  Moon,
  Save,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  User,
} from 'lucide-react'
import Link from 'next/link'
import { getZodiacSign } from '@core/data/zodiacSigns'
import { calculateAscendantFromPlace, type AscendantCalculationResult, type GeocodingResult } from '@core/utils/ascendantCalculator'
import { calculateMoonSign, calculateSunSign } from '@core/utils/moonCalculator'
import { useAccount } from '@/features/session/client'
import { ShareButton } from '@/features/share/ShareButton.client'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { successDialog } from '@/ui/dialog'
import { Button, buttonClass } from '@/ui/primitives'
import { Glyph, Notice as LumenNotice, fieldClass, type NoticeTone } from '../lumen'
import { WESTERN_TINTS } from '../zodiac/tints'
import { ApiError, astroProfileApi, type AstroChartAnalysis } from './api'
import {
  AscendantSelector,
  CareerGuidance,
  ElementBalance,
  PersonalityInsights,
  RelationshipProfile,
  SignSelect,
  StrengthsWeaknesses,
  SunMoonCompatibility,
  panelClass,
} from './panels'
import { ASCENDANT_ERRORS } from './texts'

/** v1 normalizeSign: the "no selection" sentinel must never be stored as a sign. */
const normalizeSign = (value: string | null | undefined): string | null => (value && value !== 'none' ? value : null)

type Status = { tone: 'success' | 'error'; title: string; description?: string } | null
type AscendantResult = (AscendantCalculationResult & { geocoding: GeocodingResult }) | null

export interface AstroProfileLinks {
  login: string
  prices: string
  moonSigns: string
  self: string
}

type Account = ReturnType<typeof useAccount>

/** Auth gate: v1 sent visitors who are not signed in to the login page. */
export function AstroProfileIsland({ links }: { links: AstroProfileLinks }) {
  const router = useRouter()
  const account = useAccount()
  const { status, user } = account

  useEffect(() => {
    if (status === 'anonymous') router.replace(`${links.login}?next=${encodeURIComponent(links.self)}`)
  }, [status, router, links.login, links.self])

  if (status !== 'authenticated' || !user) {
    return (
      <div className="flex justify-center py-16" role="status">
        <span className="grid size-14 place-items-center rounded-2xl bg-accent-soft"><Loader2 className="size-6 animate-spin text-accent motion-reduce:animate-none" aria-hidden /></span>
        <span className="sr-only">…</span>
      </div>
    )
  }
  // Keyed by user: the form starts from that user's stored birth data and signs.
  return <AstroProfileForm key={user.id} account={account} user={user} links={links} />
}

/** Birth dates cannot lie in the future (v1 date picker). Rendered only in the browser. */
const todayIso = () => new Date().toISOString().slice(0, 10)

function AstroProfileForm({ account, user, links }: { account: Account; user: NonNullable<Account['user']>; links: AstroProfileLinks }) {
  const { t, locale } = useI18n()
  const { entitlements, refresh } = account

  const [mainTab, setMainTab] = useState('profile')
  const [calculationMode, setCalculationMode] = useState<'auto' | 'manual'>(() =>
    !user.birth.date && (user.signs.sun || user.signs.moon) ? 'manual' : 'auto',
  )
  const [sunSign, setSunSign] = useState(() => normalizeSign(user.signs.sun) ?? '')
  const [moonSign, setMoonSign] = useState(() => normalizeSign(user.signs.moon) ?? '')
  const [risingSign, setRisingSign] = useState(() => normalizeSign(user.signs.rising) ?? '')
  const [birthDate, setBirthDate] = useState(user.birth.date ?? '')
  const [birthTime, setBirthTime] = useState(user.birth.time ?? '')
  const [birthPlace, setBirthPlace] = useState(user.birth.place ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false)
  const [status, setStatus] = useState<Status>(null)
  const [maxDate] = useState(todayIso)

  // Ascendant calculator (v1 useAscendantCalculator)
  const [ascendant, setAscendant] = useState<AscendantResult>(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [ascendantError, setAscendantError] = useState<string | null>(null)

  // AI analysis (v1 useAstroChart), remembered per sign combination + language.
  const [fetched, setFetched] = useState<{ key: string; analysis: AstroChartAnalysis | null } | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const modeRef = useRef(calculationMode)
  useEffect(() => {
    modeRef.current = calculationMode
  }, [calculationMode])

  /** v1: a calculated Ascendant becomes the rising sign while in automatic mode. */
  const changeMode = (mode: 'auto' | 'manual') => {
    setCalculationMode(mode)
    if (mode === 'auto' && ascendant) setRisingSign(ascendant.sign)
  }

  const calculatedSigns = useMemo(() => {
    if (!birthDate) return null
    const sun = calculateSunSign(birthDate)
    const moon = calculateMoonSign(birthDate, birthTime || undefined)
    return {
      sunSign: sun,
      moonSign: moon?.sign ?? null,
      moonIsExact: moon?.isExact ?? false,
      moonIsNearBoundary: moon?.isNearBoundary ?? false,
      moonBoundaryInfo: moon?.boundaryInfo,
    }
  }, [birthDate, birthTime])

  const calculateAscendant = useCallback(async (date: string, time: string, place: string) => {
    if (!date || !time || !place) {
      setAscendantError(ASCENDANT_ERRORS.missing)
      return
    }
    setIsCalculating(true)
    setAscendantError(null)
    try {
      const result = await calculateAscendantFromPlace(date, time, place)
      if (!result) {
        setAscendantError(ASCENDANT_ERRORS.failed)
        setAscendant(null)
      } else {
        setAscendant(result)
        if (modeRef.current === 'auto') setRisingSign(result.sign)
      }
    } catch {
      setAscendantError(ASCENDANT_ERRORS.error)
      setAscendant(null)
    } finally {
      setIsCalculating(false)
    }
  }, [])

  // Debounced ascendant calculation, keyed on exactly what was last requested (v1 fix).
  const requestedKey = useRef<string | null>(null)
  useEffect(() => {
    if (calculationMode !== 'auto' || !birthDate || !birthTime || !birthPlace) return
    const place = birthPlace.trim()
    if (place.length < 3) return
    const key = `${birthDate}|${birthTime}|${place}`
    if (requestedKey.current === key) return
    const timer = setTimeout(() => {
      requestedKey.current = key
      void calculateAscendant(birthDate, birthTime, place)
    }, 600)
    return () => clearTimeout(timer)
  }, [birthDate, birthTime, birthPlace, calculationMode, calculateAscendant])

  const effectiveSunSign = calculationMode === 'auto' && calculatedSigns?.sunSign ? calculatedSigns.sunSign : sunSign || null
  const effectiveMoonSign = calculationMode === 'auto' && calculatedSigns?.moonSign ? calculatedSigns.moonSign : moonSign || null

  // The analysis belongs to the SAVED signs (v1 useAstroChart read them from the profile).
  const saved = {
    sun: normalizeSign(user.signs.sun) ?? '',
    moon: normalizeSign(user.signs.moon) ?? '',
    rising: normalizeSign(user.signs.rising) ?? '',
  }
  const hasRequiredSigns = !!saved.sun && !!saved.moon
  const isPremium = entitlements.premium || entitlements.subscription
  const analysisKey = hasRequiredSigns ? `${saved.sun}|${saved.moon}|${saved.rising}|${locale}` : null
  const analysis = fetched && fetched.key === analysisKey ? fetched.analysis : null
  const analysisLoading = analysisKey !== null && fetched?.key !== analysisKey

  // The user's cached analysis for the saved signs (v1 astro_chart_analyses query).
  useEffect(() => {
    if (!analysisKey) return
    let alive = true
    const [sun, moon, rising] = analysisKey.split('|')
    astroProfileApi
      .cachedAnalysis(sun, moon, rising, locale)
      .catch(() => null)
      .then((a) => {
        if (alive) setFetched({ key: analysisKey, analysis: a })
      })
    return () => {
      alive = false
    }
  }, [analysisKey, locale])

  const fail = (title: string, description?: string) => setStatus({ tone: 'error', title, description })

  async function generateAnalysis() {
    if (!saved.sun || !saved.moon) {
      fail(t('astroChart.errorNoSigns'))
      return
    }
    setIsGenerating(true)
    setStatus(null)
    try {
      const result = await astroProfileApi.generate({ sunSign: saved.sun, moonSign: saved.moon, risingSign: saved.rising, language: locale })
      if (analysisKey) setFetched({ key: analysisKey, analysis: result })
    } catch (err) {
      if (err instanceof ApiError) fail(err.code === 'AI_ERROR' ? t('astroChart.errorAiUnavailable') : t('astroChart.errorGeneration'))
      else fail(t('astroChart.errorGeneral'))
    } finally {
      setIsGenerating(false)
    }
  }

  async function handleDownloadPdf() {
    if (!analysis || !effectiveSunSign || !effectiveMoonSign) return
    setIsDownloadingPdf(true)
    try {
      const { generateAstroChartPdf } = await import('@core/utils/astroChartPdfGenerator')
      await generateAstroChartPdf({
        sunSign: effectiveSunSign,
        moonSign: effectiveMoonSign,
        risingSign: risingSign || undefined,
        analysis,
        language: locale,
        t: (key: string) => t(key),
      })
      void successDialog({ icon: 'file', title: t('dialog.pdf.title'), description: t('dialog.pdf.text') })
    } catch {
      fail(t('common.error'), t('astroChart.pdfError'))
    } finally {
      setIsDownloadingPdf(false)
    }
  }

  async function handleSave() {
    setIsSaving(true)
    setStatus(null)
    try {
      await astroProfileApi.save(
        calculationMode === 'auto'
          ? {
              birth: { date: birthDate || null, time: birthTime || null, place: birthPlace || null },
              signs: {
                sun: normalizeSign(calculatedSigns?.sunSign),
                moon: normalizeSign(calculatedSigns?.moonSign),
                rising: normalizeSign(risingSign),
              },
            }
          : {
              // v1 cleared date and time in manual mode and left the place untouched.
              birth: { date: null, time: null },
              signs: { sun: normalizeSign(sunSign), moon: normalizeSign(moonSign), rising: normalizeSign(risingSign) },
            },
      )
      setStatus({ tone: 'success', title: t('astroProfile.saved'), description: t('astroProfile.savedDescription') })
      await refresh()
    } catch (err) {
      fail(t('common.error'), err instanceof Error ? err.message : undefined)
    } finally {
      setIsSaving(false)
    }
  }

  const tabs = [
    { value: 'profile', icon: User, label: t('astroChart.tabProfile') },
    { value: 'insights', icon: Sparkles, label: t('astroChart.tabInsights') },
    { value: 'strengths', icon: Star, label: t('astroChart.tabStrengths') },
    { value: 'relationships', icon: Heart, label: t('astroChart.tabRelationships') },
    { value: 'career', icon: Briefcase, label: t('astroChart.tabCareer') },
  ]
  const tabTrigger =
    'flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-semibold text-ink-muted transition hover:bg-surface-sunken hover:text-ink [&_svg]:text-accent data-[state=active]:bg-ink data-[state=active]:text-surface data-[state=active]:shadow-[var(--shadow-card)] [&[data-state=active]_svg]:text-surface sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2'

  return (
    <div className="pb-16">
      <div aria-live="polite" className="empty:hidden">
        {status ? (
          <p
            className={cn(
              'mb-6 rounded-2xl px-5 py-4 text-sm ring-1',
              status.tone === 'success'
                ? 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_22%)] ring-[hsl(152_50%_80%)] dark:bg-[hsl(152_50%_45%/0.14)] dark:text-[hsl(150_60%_80%)] dark:ring-[hsl(152_50%_45%/0.3)]'
                : 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_36%)] ring-[hsl(4_70%_85%)] dark:bg-[hsl(4_90%_60%/0.14)] dark:text-[hsl(4_90%_82%)] dark:ring-[hsl(4_90%_60%/0.3)]',
            )}
          >
            <strong className="block">{status.title}</strong>
            {status.description ? <span>{status.description}</span> : null}
          </p>
        ) : null}
      </div>

      {isPremium && analysis && effectiveSunSign && effectiveMoonSign ? (
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          <Button variant="outline" size="sm" className="h-11" onClick={handleDownloadPdf} disabled={isDownloadingPdf}>
            {isDownloadingPdf ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Download className="size-4" aria-hidden />}
            {t('astroChart.downloadPdf')}
          </Button>
          {saved.sun && saved.moon ? (
            <ShareButton
              variant="outline"
              title={t('astroChart.sharedTitle')}
              labels={{ share: t('astroChart.share'), copied: t('astroChart.linkCopied'), error: t('astroChart.shareError'), revoke: t('astroChart.shareRevoke'), revoked: t('astroChart.shareRevoked') }}
              request={{ kind: 'astroChart', sunSign: saved.sun, moonSign: saved.moon, risingSign: saved.rising ?? null, lang: locale }}
            />
          ) : null}
        </div>
      ) : null}

      <Tabs.Root value={mainTab} onValueChange={setMainTab}>
        <Tabs.List className="mb-8 grid grid-cols-5 gap-1 rounded-full bg-surface-raised p-1.5 shadow-[var(--shadow-card)] ring-1 ring-line" aria-label={t('astroChart.title')}>
          {tabs.map(({ value, icon: Icon, label }) => (
            <Tabs.Trigger key={value} value={value} className={tabTrigger} aria-label={label}>
              <Icon className="size-4 shrink-0" aria-hidden />
              <span className="hidden sm:inline">{label}</span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="profile" className="space-y-6 focus-visible:outline-none">
          <section className={panelClass} aria-labelledby="astro-profile-form-title">
            <h2 id="astro-profile-form-title" className="flex items-center gap-3 hyphens-auto text-[1.35rem] font-[450] leading-tight tracking-[-0.01em] text-ink sm:text-[1.55rem]">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
                <Sparkles className="size-5" aria-hidden />
              </span>
              {t('astroProfile.title')}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">{t('astroProfile.manualNote')}</p>

            <Tabs.Root value={calculationMode} onValueChange={(v) => changeMode(v as 'auto' | 'manual')} className="mt-6">
              <Tabs.List className="grid grid-cols-2 gap-1 rounded-3xl bg-surface-sunken p-1 ring-1 ring-line">
                <Tabs.Trigger value="auto" className={cn(tabTrigger, 'rounded-2xl py-2 text-center leading-tight')}>
                  <Calculator className="size-4 shrink-0" aria-hidden />
                  <span>{t('astroProfile.autoCalculate')}</span>
                </Tabs.Trigger>
                <Tabs.Trigger value="manual" className={cn(tabTrigger, 'rounded-2xl py-2 text-center leading-tight')}>
                  <Edit3 className="size-4 shrink-0" aria-hidden />
                  <span>{t('astroProfile.manualSelect')}</span>
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content value="auto" className="mt-6 space-y-6 focus-visible:outline-none">
                <Field id="birth-date" icon={<Calendar aria-hidden />} label={t('astroProfile.birthDate')} hint={t('astroProfile.birthDateHint')}>
                  <input
                    id="birth-date"
                    type="date"
                    min="1920-01-01"
                    max={maxDate}
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    aria-describedby="birth-date-hint"
                    className={inputClass}
                  />
                </Field>
                <Field id="birth-time" icon={<Clock aria-hidden />} label={t('astroProfile.birthTime')} hint={t('astroProfile.birthTimeHint')}>
                  <input
                    id="birth-time"
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    placeholder={t('astroProfile.birthTimePlaceholder')}
                    aria-describedby="birth-time-hint"
                    className={inputClass}
                  />
                </Field>
                <Field id="birth-place" icon={<MapPin aria-hidden />} label={t('astroProfile.birthPlace')} hint={t('astroProfile.birthPlaceHint')}>
                  <input
                    id="birth-place"
                    type="text"
                    autoComplete="off"
                    value={birthPlace}
                    onChange={(e) => setBirthPlace(e.target.value)}
                    placeholder={t('astroProfile.birthPlacePlaceholder')}
                    aria-describedby="birth-place-hint birth-place-note"
                    className={inputClass}
                  />
                  <p id="birth-place-note" className="text-xs text-ink-muted">
                    {t('astroProfile.birthPlaceNote')}
                  </p>
                </Field>

                {calculatedSigns ? (
                  <div className="space-y-4 rounded-3xl bg-surface p-5 ring-1 ring-line dark:bg-surface-sunken" aria-live="polite">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-accent">
                      <Calculator className="size-4" aria-hidden />
                      {t('astroProfile.astronomicalCalculation')}
                    </p>

                    {calculatedSigns.sunSign ? (
                      <ResultRow icon={<Sun aria-hidden />} label={t('astroProfile.calculatedSunSign')} sign={calculatedSigns.sunSign} />
                    ) : null}

                    {calculatedSigns.moonSign ? (
                      <div className="space-y-2">
                        <ResultRow
                          icon={<Moon aria-hidden />}
                          label={t('astroProfile.calculatedMoonSign')}
                          sign={calculatedSigns.moonSign}
                          badge={
                            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-bold', calculatedSigns.moonIsExact ? 'bg-accent text-accent-ink' : 'bg-surface-sunken text-ink ring-1 ring-line')}>
                              {calculatedSigns.moonIsExact ? t('astroProfile.precisionExact') : t('astroProfile.precisionApprox')}
                            </span>
                          }
                        />
                        {calculatedSigns.moonIsNearBoundary && calculatedSigns.moonBoundaryInfo ? (
                          <Notice tone="warning" icon={<Info className="size-4 shrink-0" aria-hidden />}>
                            {t('astroProfile.boundaryHint')} {t(`zodiac.${calculatedSigns.moonBoundaryInfo.adjacentSign}`)} (
                            {calculatedSigns.moonBoundaryInfo.distanceToBoundary.toFixed(1)}°)
                          </Notice>
                        ) : null}
                      </div>
                    ) : null}

                    {ascendant ? (
                      <div className="space-y-2">
                        <ResultRow
                          icon={<Sunrise aria-hidden />}
                          label={t('astroProfile.calculatedAscendant')}
                          sign={ascendant.sign}
                          badge={<span className="rounded-full bg-[hsl(40_100%_93%)] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[hsl(30_80%_28%)] ring-1 ring-[hsl(38_80%_80%)] dark:bg-[hsl(40_90%_50%/0.14)] dark:text-sun-200 dark:ring-[hsl(40_90%_50%/0.3)]">{ascendant.degree.toFixed(0)}°</span>}
                        />
                        {ascendant.geocoding ? (
                          <p className="flex items-center gap-2 text-xs text-ink-muted">
                            <MapPin className="size-3 shrink-0" aria-hidden />
                            <span className="truncate">{ascendant.geocoding.displayName}</span>
                            {ascendant.geocoding.confidence !== 'high' ? (
                              <span className="shrink-0 rounded-full bg-[hsl(40_100%_93%)] px-2 py-0.5 text-xs font-semibold text-[hsl(30_80%_28%)] dark:bg-[hsl(40_90%_50%/0.14)] dark:text-sun-200">{t('astroProfile.geocodingApprox')}</span>
                            ) : null}
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    {isCalculating ? (
                      <p className="flex items-center gap-2 text-sm text-ink-muted">
                        <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                        {t('astroProfile.calculatingAscendant')}
                      </p>
                    ) : null}

                    {ascendantError && !isCalculating ? (
                      <Notice tone="danger" icon={<Info className="size-4 shrink-0" aria-hidden />}>
                        {ascendantError}
                      </Notice>
                    ) : null}

                    {!ascendant && !isCalculating && (!birthTime || !birthPlace) ? (
                      <Notice tone="warning" icon={<Sunrise className="size-4 shrink-0" aria-hidden />}>
                        {t('astroProfile.ascendantRequiresData')}
                      </Notice>
                    ) : null}
                  </div>
                ) : null}

                {!birthDate ? <p className="rounded-3xl border border-dashed border-line bg-surface/60 px-6 py-8 text-center text-sm text-ink-muted">{t('astroProfile.noBirthDate')}</p> : null}
              </Tabs.Content>

              <Tabs.Content value="manual" className="mt-6 space-y-6 focus-visible:outline-none">
                <Field id="sun-sign" icon={<Sun aria-hidden />} label={t('astroProfile.sunSign')} hint={t('astroProfile.sunSignHint')}>
                  <SignSelect id="sun-sign" value={sunSign} onChange={setSunSign} emptyLabel={t('astroProfile.noSelection')} withElement />
                </Field>
                <Field id="moon-sign" icon={<Moon aria-hidden />} label={t('astroProfile.moonSign')} hint={t('astroProfile.moonSignHint')}>
                  <SignSelect id="moon-sign" value={moonSign} onChange={setMoonSign} emptyLabel={t('astroProfile.noSelection')} withElement />
                </Field>
              </Tabs.Content>
            </Tabs.Root>

            <Button size="lg" className="mt-6 w-full" onClick={handleSave} disabled={isSaving || (calculationMode === 'auto' && !birthDate)}>
              {isSaving ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Save className="size-4" aria-hidden />}
              {t('profile.saveChanges')}
            </Button>

            <div className="mt-8 flex flex-col items-center gap-2 rounded-3xl bg-accent-soft/70 p-5 text-center ring-1 ring-accent/15 sm:flex-row sm:justify-between sm:text-left">
              <p className="text-sm text-ink-muted">{t('astroProfile.moonSignHint')}</p>
              <Link href={links.moonSigns} className={buttonClass('secondary', 'sm', 'h-11 shrink-0')}>
                <Moon className="size-4" aria-hidden />
                {t('astroProfile.learnMore')}
              </Link>
            </div>
          </section>

          {effectiveSunSign && effectiveMoonSign ? (
            <div className="grid gap-5 md:grid-cols-2">
              <ElementBalance sunSign={effectiveSunSign} moonSign={effectiveMoonSign} risingSign={risingSign || undefined} />
              <SunMoonCompatibility sunSignKey={effectiveSunSign} moonSignKey={effectiveMoonSign} />
            </div>
          ) : null}

          <AscendantSelector value={risingSign} onChange={setRisingSign} disabled={isSaving} birthPlace={birthPlace} birthTime={birthTime} />
        </Tabs.Content>

        <Tabs.Content value="insights" className="space-y-6 focus-visible:outline-none">
          <PersonalityInsights
            analysis={analysis}
            isLoading={analysisLoading}
            isGenerating={isGenerating}
            isPremium={isPremium}
            onGenerate={generateAnalysis}
            hasRequiredSigns={hasRequiredSigns}
            pricesHref={links.prices}
          />
        </Tabs.Content>
        <Tabs.Content value="strengths" className="space-y-6 focus-visible:outline-none">
          <StrengthsWeaknesses
            strengths={analysis?.strengths ?? null}
            weaknesses={analysis?.weaknesses ?? null}
            isLoading={analysisLoading}
            isPremium={isPremium}
            hasAnalysis={!!analysis}
            pricesHref={links.prices}
          />
        </Tabs.Content>
        <Tabs.Content value="relationships" className="space-y-6 focus-visible:outline-none">
          <RelationshipProfile text={analysis?.relationshipInsights ?? null} isLoading={analysisLoading} isPremium={isPremium} hasAnalysis={!!analysis} pricesHref={links.prices} />
        </Tabs.Content>
        <Tabs.Content value="career" className="space-y-6 focus-visible:outline-none">
          <CareerGuidance text={analysis?.careerGuidance ?? null} isLoading={analysisLoading} isPremium={isPremium} hasAnalysis={!!analysis} pricesHref={links.prices} />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  )
}

const inputClass = cn(fieldClass, 'h-13')

/** Label row with icon; the v1 info-tooltip hint is shown as visible help text. */
function Field({ id, icon, label, hint, children }: { id: string; icon: ReactNode; label: string; hint: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="flex items-center gap-2.5 text-base font-bold text-ink">
        <span className="grid size-8 place-items-center rounded-lg bg-accent-soft text-accent [&_svg]:size-4">{icon}</span>
        {label}
      </label>
      <p id={`${id}-hint`} className="flex items-start gap-1.5 text-xs leading-relaxed text-ink-muted">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        {hint}
      </p>
      {children}
    </div>
  )
}

function ResultRow({ icon, label, sign, badge }: { icon: ReactNode; label: string; sign: string; badge?: ReactNode }) {
  const { t } = useI18n()
  const zodiac = getZodiacSign(sign)
  const tint = zodiac ? WESTERN_TINTS[zodiac.element] : undefined
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-2xl bg-surface-raised p-3 ring-1 ring-line">
      <span className="flex items-center gap-2.5 text-sm font-semibold text-ink-muted">
        <span className="grid size-8 place-items-center rounded-lg bg-accent-soft text-accent [&_svg]:size-4">{icon}</span>
        {label}:
      </span>
      <span className="flex items-center gap-3">
        <span className="flex items-center gap-2">
          <span className={cn('grid size-9 place-items-center rounded-xl ring-1', tint?.panel)}>
            <Glyph symbol={zodiac?.symbol ?? ''} className={cn('text-lg', tint?.text)} />
          </span>
          <span className="font-serif text-lg text-ink">{t(`zodiac.${sign}`)}</span>
        </span>
        {badge}
      </span>
    </div>
  )
}

function Notice({ tone, icon, children }: { tone: NoticeTone; icon: ReactNode; children: ReactNode }) {
  return (
    <LumenNotice tone={tone} icon={icon} className="px-3 py-2 text-xs">
      {children}
    </LumenNotice>
  )
}
