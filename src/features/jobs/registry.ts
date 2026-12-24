import 'server-only'
import { getDb } from '@/db/client'
import { convertTrialSubscriptions, sendPaymentFailedEmails } from '@/features/billing/jobs'
import { billingDeps } from '@/features/billing/stripe'
import { releaseDueCommissions, runAffiliateSettlement } from '@/features/affiliate/server'
import { runHoroscopeJob } from '@/features/astro/fresh/server'
import { checkDatedPages, markDayStale } from '@/features/astro/rollover'
import { sendDailyHoroscopeEmails } from '@/features/newsletter/job'
import { sendDailyCardPush } from '@/features/push/job'
import { runSeoSnapshot } from '@/features/seo-tracking/server'
import { sendMonthlyMessageEmails, sendNewMoonEmails, sendWeeklyImpulseEmails } from './mailJobs'
import { TAGS, revalidateContent } from '@/server/revalidate'
import { sitemapHealthCheck, submitIndexNow, submitSitemapToSearchConsole } from './search'

/** Body of POST /api/cron/<job> (all optional). */
export interface JobInput {
  dryRun?: boolean
  urls?: string[]
  sinceHours?: number
}

/**
 * Every scheduled job (one per v1 edge function / pg_cron entry). Schedules and the Coolify
 * commands are in docs/OPERATIONS.md.
 */
export const JOBS: Record<string, (input: JobInput) => Promise<unknown>> = {
  'send-weekly-impulse-emails': async () => sendWeeklyImpulseEmails(await getDb()),
  'send-monthly-message-emails': async () => sendMonthlyMessageEmails(await getDb()),
  'send-new-moon-emails': async () => sendNewMoonEmails(await getDb()),
  'send-daily-horoscope-emails': async () => sendDailyHoroscopeEmails(await getDb()),
  // Generated daily / weekly horoscope texts (src/features/astro/fresh/job.ts): fills gaps, idempotent.
  'generate-horoscopes': async (input) => runHoroscopeJob({ dryRun: input.dryRun }),
  // Zurich midnight and after new texts (src/features/astro/rollover.ts): mark the dated pages stale, then rebuild and check them.
  'day-rollover': async () => markDayStale(),
  'check-dated-pages': async () => checkDatedPages(),
  'convert-trial-subscriptions': async (input) => convertTrialSubscriptions(await billingDeps(), { dryRun: input.dryRun }),
  'send-payment-failed-emails': async () => sendPaymentFailedEmails(await billingDeps()),
  // Daily-card reminder of the mobile apps (src/features/push): every 5 minutes, per device time zone.
  'send-daily-card-push': async (input) => sendDailyCardPush(await getDb(), { dryRun: input.dryRun }),
  'release-affiliate-commissions': async () => releaseDueCommissions(),
  'run-affiliate-settlement': async (input) => runAffiliateSettlement({ dryRun: input.dryRun }),
  'sitemap-health-check': async () => sitemapHealthCheck(),
  indexnow: async (input) => submitIndexNow({ urls: input.urls, sinceHours: input.sinceHours }),
  'search-console-sitemap': async () => submitSitemapToSearchConsole(),
  // Weekly Search Console snapshot for the admin page "SEO-Erfolgskontrolle" (src/features/seo-tracking).
  'seo-weekly-snapshot': async () => runSeoSnapshot(),
  // After the maintenance scripts (scripts/maintenance) wrote lexicon entries or card
  // articles straight into the database: refresh the cached pages and the slug index.
  'revalidate-content': async () => {
    const tags = [TAGS.lexicon, TAGS.cardArticles, 'sitemap']
    revalidateContent(...tags)
    return { tags }
  },
}

export type JobName = keyof typeof JOBS
