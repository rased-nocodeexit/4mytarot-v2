/**
 * Member dashboard (v1 UserDashboard). Private and noindex. Overview = greeting header +
 * bento (today's card, plan, astro profile, quick stats) + the personal features grouped
 * in tabs; ?tab=payments / readings / settings are the subscription & payments, the latest
 * readings and the settings (linked from the app sidebar). Everything that depends on the
 * session is rendered inside Suspense (Cache Components); the personal AI cards are client
 * islands that fetch-or-generate after mount like the v1 hooks did.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Fragment, Suspense } from 'react'
import { AlertTriangle, ArrowUpRight, Bookmark, Calendar, ChevronRight, CreditCard, Crown, Eye, Moon, Receipt, Sparkles, Sun, Sunrise } from 'lucide-react'
import { JournalOverview } from '@/features/journal/JournalOverview'
import { listPayments, subscriptionSummary } from '@/features/member/account'
import { ManageSubscriptionButton, MarkAllReadButton, NewContentProvider, OverviewOnly, OverviewTabs, SectionShortcuts, TodayHero } from '@/features/member/dashboard/Overview.client'
import { DASHBOARD_MESSAGE_PREFIXES } from '@/features/member/dashboard/messages'
import { readingDto } from '@/features/member/readings'
import { DangerZone, AccountSettings, EmailPreferences } from '@/features/member/settings/Settings.client'
import { SETTINGS_MESSAGE_PREFIXES } from '@/features/member/settings/messages'
import { PlanBadge } from '@/features/member/shell/MemberNav'
import {
  Avatar,
  EmptyState,
  formatCurrency,
  formatDate,
  IconTile,
  MemberPanel,
  Notice,
  PanelTitle,
  RingGauge,
  SkeletonBlock,
  StatCard,
  StatusPill,
} from '@/features/member/ui'
import { getDb } from '@/db/client'
import type { SavedReading } from '@/db/schemas/readings'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { requireUserPage } from '@/server/auth/guards'
import { privateMetadata } from '@/seo/metadata'
import { cn } from '@/ui/cn'
import { ButtonLink } from '@/ui/primitives'
import { connection } from 'next/server'
import { TarotCardImage } from '@/ui/TarotCardImage'

type Props = PageProps<'/[lang]/my-account'>
const TABS = ['overview', 'payments', 'readings', 'settings'] as const
type Tab = (typeof TABS)[number]

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  const { t } = await getTranslator(lang)
  return privateMetadata(t('dashboard.title'))
}

export default function DashboardPage(props: Props) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard {...props} />
    </Suspense>
  )
}

function DashboardSkeleton() {
  return (
    <div aria-hidden className="space-y-6">
      <div className="space-y-3 py-2">
        <SkeletonBlock className="h-8 w-56 rounded-full" />
        <SkeletonBlock className="h-14 w-full max-w-lg rounded-2xl" />
        <SkeletonBlock className="h-8 w-72 rounded-full" />
      </div>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <SkeletonBlock className="h-[26rem] rounded-3xl lg:col-span-2 lg:row-span-2" />
        <SkeletonBlock className="h-52 rounded-3xl" />
        <SkeletonBlock className="h-52 rounded-3xl" />
      </div>
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <SkeletonBlock className="h-32 rounded-3xl" />
        <SkeletonBlock className="h-32 rounded-3xl" />
        <SkeletonBlock className="h-32 rounded-3xl" />
      </div>
    </div>
  )
}

const SINGLE_LABEL: Record<Locale, string> = {
  de: 'Einzel',
  en: 'Single purchase',
  es: 'Compra única',
  it: 'Acquisto singolo',
  fr: 'Achat unique',
  tr: 'Tekli',
}

const INTL: Record<Locale, string> = { de: 'de-DE', en: 'en-US', es: 'es-ES', it: 'it-IT', fr: 'fr-FR', tr: 'tr-TR' }

/** Bento tile of the overview (white card, tone glow, rounded like the panels). */
const tileClass = 'relative isolate flex flex-col overflow-hidden rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6'
const tileOverline = 'text-[0.7rem] font-bold uppercase tracking-[0.2em]'

async function Dashboard(props: Props) {
  // Request-time only (session + DB reads); also keeps the driver's clock reads out of prerendering.
  await connection()
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const locale = lang
  const sp = await props.searchParams
  const tab: Tab = (TABS as readonly string[]).includes(String(sp.tab)) ? (sp.tab as Tab) : 'overview'
  const self = href(locale, { key: 'dashboard' })
  const user = await requireUserPage(locale, tab === 'overview' ? self : `${self}?tab=${tab}`)

  const db = await getDb()
  const readingsCol = db.collection<SavedReading>('savedReadings')
  const [{ t }, messages, summary, payments, readingCount, recent] = await Promise.all([
    getTranslator(locale),
    pickMessages(locale, [...DASHBOARD_MESSAGE_PREFIXES, ...SETTINGS_MESSAGE_PREFIXES]),
    subscriptionSummary(user._id),
    listPayments(user._id),
    readingsCol.countDocuments({ userId: user._id }),
    readingsCol.find({ userId: user._id }).sort({ createdAt: -1 }).limit(12).toArray(),
  ])
  const sub = summary.subscription
  const planLabel = (tier: string | null) =>
    tier === 'yearly' ? t('dashboard.yearlyPlan') : tier === 'trial' ? t('dashboard.trialPlan') : t('dashboard.monthlyPlan')
  // v1: only a real Stripe subscription or an admin grant is a plan (one-off credits are not).
  const hasRealSubscription = Boolean(sub?.active)
  const prices = href(locale, { key: 'prices' })

  // Greeting, date and the week strip (Zurich time, existing strings only).
  const zurichNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Zurich' }))
  const hour = zurichNow.getHours()
  const greeting = t(hour < 12 ? 'dailyCard.greetingMorning' : hour < 18 ? 'dailyCard.greetingAfternoon' : 'dailyCard.greetingEvening')
  const firstName = user.displayName?.trim().split(/\s+/)[0]
  const today = new Intl.DateTimeFormat(INTL[locale], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' }).format(
    new Date(),
  )
  const todayIndex = (zurichNow.getDay() + 6) % 7
  const week = (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((key, i) => {
    const d = new Date(zurichNow)
    d.setDate(zurichNow.getDate() - todayIndex + i)
    return { key, label: t(`weekdays.${key}`), day: d.getDate(), today: i === todayIndex }
  })

  // "Big three" chips (existing data and strings only).
  const signs = user.signOverrides
  const bigThree = [
    { key: 'sun', sign: signs.sun, label: t('astro.sunSign'), icon: Sun },
    { key: 'moon', sign: signs.moon, label: t('astro.moonSign'), icon: Moon },
    { key: 'rising', sign: signs.rising, label: t('astroChart.risingSign'), icon: Sunrise },
  ].filter((s): s is typeof s & { sign: string } => Boolean(s.sign))
  // Astro profile completeness: signs + birth data that are filled in.
  const profileFields = [signs.sun, signs.moon, signs.rising, user.birth.date, user.birth.time, user.birth.place]
  const profileDone = profileFields.filter(Boolean).length

  const currentPlan = sub && hasRealSubscription ? planLabel(sub.tier) : summary.unusedPurchases.length ? t('nav.premium') : t('pricesPage.free.name')
  const portalError = `${t('common.error')}: ${t('dashboard.portalError')}`

  const planPill = (tier: string | null, muted = false) => (
    <span
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-serif text-lg',
        muted ? 'bg-surface-sunken text-ink ring-1 ring-line' : 'bg-ink text-surface shadow-[var(--shadow-card)]',
      )}
    >
      <Crown className={cn('size-4', !muted && 'text-sun-300 dark:text-[hsl(30_80%_34%)]')} aria-hidden />
      {planLabel(tier)}
    </span>
  )
  const dateRow = (label: string, value: string) => (
    <p className="flex items-center gap-3 text-sm tabular-nums">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-sunken text-accent ring-1 ring-line">
        <Calendar className="size-4" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-xs text-ink-muted">{label}:</span>
        <span className="block font-semibold text-ink">{value}</span>
      </span>
    </p>
  )

  /** Subscription state (shared by the overview tile and the subscription tab). */
  const subscription =
    sub && hasRealSubscription ? (
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {planPill(sub.tier)}
          {sub.cancelAtPeriodEnd ? <StatusPill status="danger">{t('dashboard.cancelled')}</StatusPill> : null}
        </div>
        {sub.currentPeriodEnd
          ? dateRow(sub.cancelAtPeriodEnd ? t('dashboard.accessUntil') : t('dashboard.subscriptionEnds'), formatDate(locale, sub.currentPeriodEnd))
          : null}
        {sub.cancelAtPeriodEnd ? <Notice status="warning">{t('dashboard.cancelledInfo')}</Notice> : null}
        {sub.source === 'stripe' ? (
          <div className="mt-auto pt-1">
            <ManageSubscriptionButton locale={locale} label={t('dashboard.manageSubscription')} errorText={portalError} />
          </div>
        ) : null}
      </div>
    ) : sub && sub.status === 'past_due' ? (
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {planPill(sub.tier, true)}
          <StatusPill status="warning">
            <AlertTriangle className="size-3" aria-hidden />
            {t('dashboard.pastDue')}
          </StatusPill>
        </div>
        <Notice status="warning">{t('dashboard.pastDueInfo')}</Notice>
        <ManageSubscriptionButton
          locale={locale}
          tone="warning"
          icon={<CreditCard className="size-4" aria-hidden />}
          label={t('dashboard.updatePayment')}
          errorText={portalError}
        />
      </div>
    ) : sub && sub.status === 'canceled' ? (
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {planPill(sub.tier, true)}
          <StatusPill status="danger">{t('dashboard.expired')}</StatusPill>
        </div>
        {sub.currentPeriodEnd ? dateRow(t('dashboard.expiredOn'), formatDate(locale, sub.currentPeriodEnd)) : null}
        <ButtonLink href={prices} variant="ink" className="mt-auto w-fit">
          {t('dashboard.resubscribe')}
          <ArrowUpRight className="size-4" aria-hidden />
        </ButtonLink>
      </div>
    ) : (
      <div className="flex flex-1 flex-col gap-4">
        <p className="max-w-prose font-serif text-xl leading-snug text-ink">{t('dashboard.noSubscription')}</p>
        {summary.unusedPurchases.length ? (
          <div className="rounded-2xl bg-surface-sunken p-4 ring-1 ring-line">
            <p className="mb-2.5 text-sm font-semibold text-ink">{t('dashboard.unusedPurchases')}:</p>
            <ul className="flex flex-wrap gap-2">
              {summary.unusedPurchases.map((p) => (
                <li key={p.id}>
                  <StatusPill status="info" className="tabular-nums">
                    {p.type === 'premium' ? 'Premium' : SINGLE_LABEL[locale]} - {formatDate(locale, p.createdAt)}
                  </StatusPill>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <ButtonLink href={prices} variant="ink" className="mt-auto w-fit">
          {t('dashboard.upgradeNow')}
          <ArrowUpRight className="size-4" aria-hidden />
        </ButtonLink>
      </div>
    )

  // With a feature section open (#daily …) the overview header steps aside as well.
  const HeaderFrame = tab === 'overview' ? OverviewOnly : Fragment
  const featureLabels = {
    daily: t('premium.features.daily'),
    weekly: t('premium.features.weekly'),
    monthly: t('premium.features.monthly'),
    year: t('annualReading.title'),
    astro: t('astroChart.title'),
    stats: t('dashboard.statistics.title'),
  }
  return (
    <I18nProvider locale={locale} messages={messages}>
      <NewContentProvider>
        <div className="space-y-6 sm:space-y-8">
          {/* Dashboard header: date, greeting with the name, account + plan, quick actions. */}
          <HeaderFrame>
          <header className="relative pt-1">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 rounded-full bg-surface-raised/80 px-3.5 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-accent shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur before:size-1.5 before:shrink-0 before:rounded-full before:bg-highlight">
                  <time dateTime={zurichNow.toISOString().slice(0, 10)}>{today}</time>
                </p>
                <h1 className="mt-4 hyphens-auto text-[2rem] font-[450] leading-[1.04] tracking-[-0.02em] text-ink sm:text-[3rem]">
                  {firstName ? (
                    <>
                      {greeting}, <span className="lumen-gradient-text">{firstName}</span>
                    </>
                  ) : (
                    t('dashboard.title')
                  )}
                </h1>
                <div className="mt-4 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2.5">
                  <span className="flex min-w-0 items-center gap-2.5 text-sm text-ink-muted">
                    <Avatar name={user.displayName} email={user.email} className="size-8 text-xs shadow-none" />
                    <span className="truncate">{user.email}</span>
                  </span>
                  <PlanBadge label={currentPlan} premium={hasRealSubscription || summary.unusedPurchases.length > 0} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 max-sm:[&>a]:flex-1 max-sm:[&>a]:justify-center max-sm:[&>a]:whitespace-nowrap max-sm:[&>a]:px-3">
                <MarkAllReadButton />
                <ButtonLink href={href(locale, { key: 'myReadings' })} variant="secondary" className="h-11">
                  <Bookmark className="size-4 text-accent" aria-hidden />
                  {t('myReadings.title')}
                </ButtonLink>
                <ButtonLink href={href(locale, { key: 'reading' })} variant="ink" className="h-11">
                  <Sparkles className="size-4" aria-hidden />
                  {t('myReadings.newReading')}
                </ButtonLink>
              </div>
            </div>
          </header>
          </HeaderFrame>

          {tab === 'overview' ? (
            <>
              <OverviewOnly>
              <SectionShortcuts title={t('dashboard.astrologySection')} labels={featureLabels} />
              {/* Bento: today's card (hero), plan, astro profile, quick stats. */}
              <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
                <div className="md:col-span-2 xl:row-span-2">
                  <TodayHero locale={locale} week={week}>
                    {bigThree.map(({ key, sign, label, icon: Icon }) => (
                      <span
                        key={key}
                        title={label}
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-white/[0.08] pl-1.5 pr-4 text-sm font-semibold text-white ring-1 ring-white/15 backdrop-blur"
                      >
                        <span className="grid size-7 place-items-center rounded-full bg-white/10">
                          <Icon className="size-3.5 text-sun-300" aria-hidden />
                        </span>
                        <span className="sr-only">{label}: </span>
                        {t(`zodiac.${sign}`)}
                      </span>
                    ))}
                  </TodayHero>
                </div>

                <section aria-labelledby="sub-title" className={tileClass}>
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-16 -top-20 -z-10 size-56 rounded-full bg-uv-400/25 blur-3xl dark:bg-uv-500/20"
                  />
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 id="sub-title" className={cn(tileOverline, 'text-accent')}>
                      {t('dashboard.subscription')}
                    </h2>
                    <Link
                      href={`${self}?tab=payments`}
                      aria-label={t('dashboard.paymentHistory')}
                      className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-sunken text-ink-muted ring-1 ring-line transition hover:text-accent hover:ring-accent/30"
                    >
                      <Receipt className="size-4" aria-hidden />
                    </Link>
                  </div>
                  {subscription}
                </section>

                <section aria-labelledby="astro-title" className={tileClass}>
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-16 -top-20 -z-10 size-56 rounded-full bg-sun-300/35 blur-3xl dark:bg-sun-400/12"
                  />
                  <h2 id="astro-title" className={cn(tileOverline, 'mb-4 text-[hsl(30_80%_30%)] dark:text-sun-300')}>
                    {t('astroProfile.title')}
                  </h2>
                  <div className="flex items-center gap-4">
                    <RingGauge
                      id="astro-profile-ring"
                      value={profileDone}
                      max={profileFields.length}
                      label={`${t('astroProfile.title')}: ${profileDone}/${profileFields.length}`}
                      className="size-20"
                    />
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      {signs.sun ? (
                        <span className="flex h-10 items-center gap-2 rounded-2xl bg-sun-200/50 px-3 text-sm font-semibold text-ink ring-1 ring-sun-400/30 dark:bg-sun-400/10 dark:ring-sun-300/20">
                          <Sun className="size-4 text-[hsl(30_80%_34%)] dark:text-sun-300" aria-hidden />
                          {t(`zodiac.${signs.sun}`)}
                        </span>
                      ) : null}
                      {signs.moon ? (
                        <span className="flex h-10 items-center gap-2 rounded-2xl bg-accent-soft px-3 text-sm font-semibold text-ink ring-1 ring-accent/15">
                          <Moon className="size-4 text-accent" aria-hidden />
                          {t(`zodiac.${signs.moon}`)}
                        </span>
                      ) : null}
                      {!signs.sun && !signs.moon ? <p className="text-sm text-ink-muted">{t('astroProfile.noSelection')}</p> : null}
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ink-muted">{t('astroProfile.subtitle')}</p>
                  <Link
                    href={href(locale, { key: 'astroProfile' })}
                    className="group mt-auto inline-flex min-h-11 w-fit items-center gap-1.5 pt-3 text-sm font-bold text-accent no-underline"
                  >
                    {t('astroProfile.title')}
                    <ChevronRight className="size-4 transition group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                  </Link>
                </section>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                <StatCard title={t('dashboard.savedReadingsCount')} value={readingCount} icon={Bookmark} tone="accent" href={`${self}?tab=readings`} />
                <StatCard title={t('dashboard.paymentsCount')} value={payments.length} icon={CreditCard} tone="ember" href={`${self}?tab=payments`} />
                <StatCard title={t('dashboard.unusedCredits')} value={summary.unusedPurchases.length} icon={Sparkles} tone="sun" />
              </div>

              {/* Reading journal: daily-card streak + monthly mirror. */}
              <Suspense fallback={<SkeletonBlock className="h-72 rounded-3xl" />}>
                <JournalOverview locale={locale} userId={user._id} />
              </Suspense>
              </OverviewOnly>

              <OverviewTabs
                locale={locale}
                title={t('dashboard.astrologySection')}
                labels={featureLabels}
                backLabel={t('dashboard.overview')}
              />
            </>
          ) : null}

          {tab === 'payments' ? (
            <div className="grid grid-cols-1 items-start gap-5 2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <MemberPanel tone="accent" labelledBy="sub-title" className="flex flex-col 2xl:sticky 2xl:top-28">
                <PanelTitle id="sub-title" icon={Crown}>
                  {t('dashboard.subscription')}
                </PanelTitle>
                {subscription}
              </MemberPanel>

              <MemberPanel labelledBy="pay-title">
                <PanelTitle id="pay-title" icon={CreditCard} tone="ember" description={t('dashboard.paymentHistoryDescription')}>
                  {t('dashboard.paymentHistory')}
                </PanelTitle>
                {payments.length === 0 ? (
                  <EmptyState
                    icon={CreditCard}
                    title={t('dashboard.noPayments')}
                    action={
                      <ButtonLink href={prices} variant="secondary">
                        {t('dashboard.upgradeNow')}
                      </ButtonLink>
                    }
                  />
                ) : (
                  <>
                    {/* Phones: one card per payment. */}
                    <ul className="space-y-2.5 sm:hidden">
                      {payments.map((p) => (
                        <li key={p.id} className="flex items-start gap-3 rounded-2xl bg-surface-sunken/70 p-4 ring-1 ring-line">
                          <IconTile tone="ember" size="sm">
                            <Receipt />
                          </IconTile>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <p className="font-semibold text-ink">{t(p.productKey)}</p>
                              <p className="shrink-0 font-serif text-lg leading-tight tabular-nums text-ink">{formatCurrency(locale, p.amount, p.currency)}</p>
                            </div>
                            <p className="mt-0.5 text-xs tabular-nums text-ink-muted">{formatDate(locale, p.created_at)}</p>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <StatusPill status={p.status === 'completed' ? 'success' : 'neutral'} dot>
                                {p.status === 'completed' ? t('dashboard.completed') : p.status}
                              </StatusPill>
                              {p.used_at ? (
                                <span className="text-xs tabular-nums text-ink-muted">
                                  ({t('dashboard.usedOn')} {formatDate(locale, p.used_at)})
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                    {/* Wider screens: the Lumen table. */}
                    <div className="relative hidden overflow-x-auto rounded-3xl bg-surface-raised ring-1 ring-line sm:block">
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="bg-surface-sunken text-xs font-bold uppercase tracking-wider text-ink-muted">
                          <tr>
                            <th scope="col" className="whitespace-nowrap px-5 py-3.5">
                              {t('dashboard.date')}
                            </th>
                            <th scope="col" className="px-5 py-3.5">
                              {t('dashboard.product')}
                            </th>
                            <th scope="col" className="whitespace-nowrap px-5 py-3.5 text-right">
                              {t('dashboard.amount')}
                            </th>
                            <th scope="col" className="px-5 py-3.5">
                              {t('dashboard.status')}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {payments.map((p) => (
                            <tr key={p.id} className="transition hover:bg-surface-sunken/60">
                              <td className="whitespace-nowrap px-5 py-4 tabular-nums text-ink-muted">{formatDate(locale, p.created_at)}</td>
                              <td className="px-5 py-4 font-semibold text-ink">{t(p.productKey)}</td>
                              <td className="whitespace-nowrap px-5 py-4 text-right font-serif text-base tabular-nums text-ink">
                                {formatCurrency(locale, p.amount, p.currency)}
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex flex-wrap items-center gap-2">
                                  <StatusPill status={p.status === 'completed' ? 'success' : 'neutral'} dot>
                                    {p.status === 'completed' ? t('dashboard.completed') : p.status}
                                  </StatusPill>
                                  {p.used_at ? (
                                    <span className="text-xs tabular-nums text-ink-muted">
                                      ({t('dashboard.usedOn')} {formatDate(locale, p.used_at)})
                                    </span>
                                  ) : null}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </MemberPanel>
            </div>
          ) : null}

          {tab === 'readings' ? (
            <MemberPanel labelledBy="readings-title">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <PanelTitle id="readings-title" icon={Bookmark} description={t('dashboard.recentReadingsDescription')}>
                  {t('dashboard.recentReadings')}
                </PanelTitle>
                {readingCount > 12 ? (
                  <ButtonLink href={href(locale, { key: 'myReadings' })} variant="secondary" size="sm" className="mb-6 h-11 w-fit shrink-0">
                    {t('dashboard.viewAllReadings')}
                    <ChevronRight className="size-4" aria-hidden />
                  </ButtonLink>
                ) : null}
              </div>
              {recent.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title={t('dashboard.noReadings')}
                  action={<ButtonLink href={href(locale, { key: 'reading' })}>{t('dashboard.startReading')}</ButtonLink>}
                />
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                  {recent.map(readingDto).map((r) => (
                    <li
                      key={r.id}
                      className="group relative flex flex-col overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/30 motion-reduce:hover:translate-y-0"
                    >
                      <div className="relative isolate flex h-40 items-end justify-center overflow-hidden bg-surface-sunken px-4 pb-0 pt-6">
                        <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-60 blur-xl" />
                        {r.cards.slice(0, 3).map((c, i, all) => (
                          <div
                            key={i}
                            className={cn(
                              'relative -mx-1.5 mb-[-1.75rem] w-[24%] max-w-[4.75rem] transition duration-300 motion-reduce:transition-none',
                              all.length > 1 && i === 0 && '-rotate-[8deg] group-hover:-rotate-[12deg]',
                              all.length > 1 && i === all.length - 1 && 'rotate-[8deg] group-hover:rotate-[12deg]',
                              (all.length === 1 || i === 1) && 'z-10 -translate-y-2 group-hover:-translate-y-3',
                            )}
                          >
                            <TarotCardImage cardId={c.cardId} alt="" reversed={c.reversed} sizes="80px" className="rounded-lg shadow-[var(--shadow-float)]" />
                          </div>
                        ))}
                        <Link
                          href={href(locale, { key: 'myReadings' })}
                          aria-label={t('dashboard.viewReading')}
                          className="absolute right-3 top-3 z-20 grid size-11 place-items-center rounded-full bg-surface-raised/85 text-ink shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur transition hover:text-accent"
                        >
                          <Eye className="size-4" aria-hidden />
                        </Link>
                      </div>
                      <div className="relative z-10 min-w-0 space-y-1.5 border-t border-line bg-surface-raised p-5">
                        <p className="line-clamp-2 font-serif text-lg leading-snug text-ink">
                          {r.topic}
                          {r.subtopic ? ` – ${r.subtopic}` : ''}
                        </p>
                        {r.question ? <p className="line-clamp-2 text-sm text-ink-muted">{r.question}</p> : null}
                        <p className="flex items-center gap-1.5 pt-1 text-xs font-semibold tabular-nums text-ink-muted">
                          <Calendar className="size-3.5 shrink-0" aria-hidden />
                          {formatDate(locale, r.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </MemberPanel>
          ) : null}

          {tab === 'settings' ? (
            <div className="space-y-5">
              <AccountSettings
                locale={locale}
                variant="dashboard"
                route={{ key: 'dashboard' }}
                account={{
                  email: user.email,
                  emailVerified: Boolean(user.emailVerified),
                  displayName: user.displayName,
                  preferredLanguage: user.preferredLanguage,
                }}
              />
              <EmailPreferences
                prefs={{
                  optIns: user.emailOptIns,
                  theme: (user.weeklyImpulseTheme as 'general' | 'love' | 'career' | 'spirituality' | null) ?? 'general',
                }}
              />
              <DangerZone locale={locale} />
            </div>
          ) : null}
        </div>
      </NewContentProvider>
    </I18nProvider>
  )
}
