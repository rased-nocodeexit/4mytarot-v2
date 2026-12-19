/**
 * The partner area of the apps (GET /api/app/v1/partner): what the website's partner portal
 * shows (dashboard, referrals, commissions, credit notes, link & code with the share kit),
 * built from the same portal data and helpers, shaped for a phone:
 * - numbers as the website computes them (computePartnerStats, monthlyCommissions, next payout);
 * - the share kit in the request language (the website's partner.share.* texts and embeds);
 * - no admin notes, no address and no decrypted payout data (masked only: the app shows the
 *   payout method, changing it stays on the website behind the password check);
 * - promote links only to pages that sell nothing (no pricing / premium page in an app:
 *   App Store rule 3.1.1); the website's link builder keeps them.
 */
import { nextPayoutDate } from '@/features/affiliate/calc'
import { trackingLinkFor } from '@/features/affiliate/emails'
import { maskIban } from '@/features/affiliate/payout'
import { partnerGateReason, type GateReason } from '@/features/affiliate/portal/format'
import { computePartnerStats, monthlyCommissions, type PartnerPortalData, type PartnerStats } from '@/features/affiliate/server'
import { buildEmbeds, buildPosts, discountPhrase, fillTemplate, type ShareEmbeds, type SharePosts } from '@/features/affiliate/shareKit'
import { LOCALES, type Locale } from '@/routes/locales'
import { href, type Route } from '@/routes/registry'

/** Landing pages the app offers in its link builder (the website's list without pricing and premium). */
export const APP_PROMOTE_TARGETS = [
  { key: 'home', route: { key: 'home' } },
  { key: 'dailyCard', route: { key: 'dailyCard' } },
  { key: 'reading', route: { key: 'reading' } },
  { key: 'horoscopesOverview', route: { key: 'horoscopesOverview' } },
] as const satisfies readonly { key: string; route: Route }[]

export type AppPromoteTarget = (typeof APP_PROMOTE_TARGETS)[number]['key']

export interface AppPartnerProfile {
  status: string
  firstName: string
  lastName: string
  company: string | null
  country: string
  email: string
  discountCode: string | null
  createdAt: string
  approvedAt: string | null
  pausedAt: string | null
  /** Which payout method is on file, masked ("DE89 •••• 3000", "pa••@example.com"). */
  payout: { iban: string | null; paypal: string | null }
}

export interface AppPartnerData {
  isPartner: true
  partner: AppPartnerProfile | null
  /** Why the numbers cannot be shown yet (website PartnerGate); null = the full area. */
  gate: GateReason | null
  paused: boolean
  code: string | null
  /** The personal tracking link (home page with ?code=). */
  link: string | null
  stats: (PartnerStats & { redemptions: number; newCustomers: number; nextPayout: string }) | null
  /** Commission per month, the last 12 months, oldest first (cents). */
  monthly: { month: string; value: number }[]
  referrals: { id: string; customer: string; discountCode: string | null; createdAt: string; converted: boolean }[]
  commissions: {
    id: string
    type: string
    status: string
    customer: string
    gross: number
    commission: number
    paymentDate: string
    releaseDate: string
    statementId: string | null
  }[]
  statements: {
    id: string
    period: string
    creditNoteNumber: string
    conversionCount: number
    total: number
    status: string
    payoutDate: string | null
    paymentReference: string | null
    /** GET with the bearer → the PDF (null while no PDF was stored). */
    pdfPath: string | null
  }[]
  promote: {
    discount: string
    discountNote: string
    posts: SharePosts
    embeds: ShareEmbeds
    links: { target: AppPromoteTarget; lang: Locale; url: string }[]
  } | null
  /** Website pages for what the app leaves to the browser (profile and payout details). */
  web: { account: string; dashboard: string }
}

export type AppPartnerResponse = { isPartner: false } | AppPartnerData

const iso = (d: Date | string) => new Date(d).toISOString()
const isoOrNull = (d: Date | string | null | undefined) => (d ? iso(d) : null)

/** "pa••@example.com" (the website's maskEmail rule for a PayPal address). */
function maskMail(email: string | null): string | null {
  if (!email) return null
  const [local, domain] = email.split('@')
  if (!domain) return null
  return `${local.slice(0, 2)}${'•'.repeat(Math.max(local.length - 2, 1))}@${domain}`
}

const eur = (cents: number, lang: Locale) =>
  new Intl.NumberFormat({ de: 'de-DE', en: 'en-US', es: 'es-ES', it: 'it-IT', fr: 'fr-FR', tr: 'tr-TR' }[lang], { style: 'currency', currency: 'EUR' }).format(cents / 100)

/** Builds the app answer from the website's portal data (pure; tested in partner.test.ts). */
export function appPartnerData(data: PartnerPortalData, ctx: { lang: Locale; t: (key: string) => string; siteUrl: string; now?: Date }): AppPartnerData {
  const { lang, t, siteUrl } = ctx
  const site = siteUrl.replace(/\/$/, '')
  const p = data.partner
  const gate = partnerGateReason(p)
  const web = {
    account: `${site}${href(lang, { key: 'partnerArea', section: 'dashboard/account' })}`,
    dashboard: `${site}${href(lang, { key: 'partnerArea', section: 'dashboard' })}`,
  }
  const partner: AppPartnerProfile | null = p
    ? {
        status: p.status,
        firstName: p.firstName,
        lastName: p.lastName,
        company: p.company,
        country: p.country,
        email: p.email,
        discountCode: p.discountCode,
        createdAt: iso(p.createdAt),
        approvedAt: isoOrNull(p.approvedAt),
        pausedAt: isoOrNull(p.pausedAt),
        payout: { iban: maskIban(p.iban), paypal: maskMail(p.paypalEmail) },
      }
    : null
  const base = { isPartner: true as const, partner, gate, paused: p?.status === 'paused', web }
  if (gate || !p?.discountCode) {
    return { ...base, code: null, link: null, stats: null, monthly: [], referrals: [], commissions: [], statements: [], promote: null }
  }

  const code = p.discountCode
  const link = trackingLinkFor(site, code)
  const stats = computePartnerStats(data.commissions, data.statements)
  const discount = discountPhrase(
    { discountWith: t('partner.share.discountWith'), discountGeneric: t('partner.share.discountGeneric') },
    { percent: data.discountPercent, amountEur: data.discountAmount },
    (value) => eur(Math.round(value * 100), lang),
  )
  const context = {
    link,
    code,
    discount,
    copy: {
      cta: t('partner.share.cta'),
      bannerHeadline: t('partner.share.bannerHeadline'),
      bannerSub: t('partner.share.bannerSub'),
      bannerCode: t('partner.share.bannerCode'),
      postShort: t('partner.share.postShort'),
      postLong: t('partner.share.postLong'),
      postBio: t('partner.share.postBio'),
    },
  }
  // ?code= is captured on every path, so the language prefix only picks the page version (website rule).
  const links = APP_PROMOTE_TARGETS.flatMap((target) =>
    LOCALES.map((l) => ({ target: target.key, lang: l, url: `${site}${href(l, target.route)}?code=${encodeURIComponent(code)}` })),
  )

  return {
    ...base,
    code,
    link,
    stats: {
      ...stats,
      redemptions: data.redemptions,
      newCustomers: data.referrals.length,
      nextPayout: nextPayoutDate(ctx.now ?? new Date()).toISOString().slice(0, 10),
    },
    monthly: monthlyCommissions(data.commissions, ctx.now ?? new Date()),
    referrals: data.referrals.map((r) => ({ id: r.id, customer: r.customer, discountCode: r.discountCode, createdAt: iso(r.createdAt), converted: r.converted })),
    commissions: data.commissions.map((c) => ({
      id: c.id,
      type: c.type,
      status: c.status,
      customer: c.customer,
      gross: c.gross,
      commission: c.commission,
      paymentDate: iso(c.paymentDate),
      releaseDate: iso(c.releaseDate),
      statementId: c.statementId,
    })),
    statements: data.statements.map((s) => ({
      id: s.id,
      period: s.period,
      creditNoteNumber: s.creditNoteNumber,
      conversionCount: s.conversionCount,
      total: s.total,
      status: s.status,
      payoutDate: isoOrNull(s.payoutDate),
      paymentReference: s.paymentReference,
      pdfPath: s.hasPdf ? `/api/partners/statements/${encodeURIComponent(s.id)}/pdf` : null,
    })),
    promote: {
      discount,
      discountNote: fillTemplate(t('partner.share.discountNote'), { discount }),
      posts: buildPosts(context),
      embeds: buildEmbeds(context),
      links,
    },
  }
}
