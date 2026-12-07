/**
 * Affiliate programme demo: one approved partner (portal account, LUNA20 coupon, IBAN),
 * one pending and one rejected application, eight referred customers with real
 * payments, commissions in every status and two monthly commission statements
 * (one paid, one open) with consistent credit-note numbers.
 *
 * Timeline (S2 = the latest settlement cutoff, the 25th; S1 = one month earlier):
 *   ref1 trial fee + first monthly   → settled on S1 (paid statement)
 *   ref2 annual                      → settled on S1
 *   ref3 trial fee + first monthly   → settled on S2 (open statement)
 *   ref4 annual                      → settled on S2
 *   ref5 monthly → settled on S2, then upgrade to yearly → released (after S2)
 *   ref6 trial (still trialing)      → pending (inside the 20-day refund window)
 *   ref7 annual                      → pending
 *   ref8 monthly, refunded           → reversed
 */
import type { Coupon, Subscription } from '../../src/db/schemas/commerce'
import { commissionSchema, commissionStatementSchema, partnerReferralSchema, partnerSchema, type Commission, type CommissionStatement, type Partner, type PartnerReferral } from '../../src/db/schemas/partners'
import { PARTNER_DISCOUNT_PERCENT, baseCodeFor, computeCommissionCents, formatCreditNoteNumber, releaseDateFrom, settlementWindow } from '../../src/features/affiliate/calc'
import { sealPayout } from '../../src/features/affiliate/payout'
import type { AccountSpec } from './accounts'
import { commerce, coupon, discounted, invoice, monthlyInvoices, oneOff, redeem, stripeIds, subscription } from './commerce'
import { note, user, type SeedContext } from './context'
import { DAY, DEMO_DOMAIN, addMonths, ago, demoId, demoIdFilter, insertValidated } from './lib'

/** The latest settlement cutoff (00:00 UTC on the 25th) at or before `now`, and the one before. */
export function cutoffs(now: Date): { s1: Date; s2: Date } {
  const { cutoff } = settlementWindow(now)
  const s2 = now >= cutoff ? cutoff : addMonths(cutoff, -1)
  return { s1: addMonths(s2, -1), s2 }
}

/** First checkout of each referred customer (their account is created 90 minutes earlier). */
export function firstPayments(now: Date): Record<string, Date> {
  const { s1, s2 } = cutoffs(now)
  const at = (base: Date, days: number, hours = 10) => new Date(base.getTime() - days * DAY + hours * 3_600_000)
  return {
    ref1: at(s1, 40),
    ref2: at(s1, 30, 15),
    ref3: at(s2, 45, 8),
    ref4: at(s2, 35, 19),
    ref5: at(s2, 28, 12),
    ref6: ago(now, 6, 2),
    ref7: ago(now, 12, 5),
    ref8: at(s2, 30, 20),
  }
}

export const referredCreatedAt = (now: Date) => (spec: AccountSpec): Date | null => {
  const first = firstPayments(now)[spec.key]
  return first ? new Date(first.getTime() - 90 * 60_000) : null
}

interface Built {
  partners: Partner[]
  referrals: PartnerReferral[]
  commissions: Commission[]
  statements: CommissionStatement[]
}

export async function seedPartners(ctx: SeedContext): Promise<void> {
  const { now, db } = ctx
  const ids = stripeIds(ctx)
  const admin = user(ctx, 'admin')
  const partnerUser = user(ctx, 'partner')
  const approvedAt = partnerUser.createdAt
  const appliedAt = new Date(approvedAt.getTime() - 2 * DAY - 3 * 3_600_000)
  const code = baseCodeFor('Luna') // LUNA20, as the approval generates it

  const built: Built = { partners: [], referrals: [], commissions: [], statements: [] }
  const partnerId = demoId('partner:luna', appliedAt)
  const partnerCoupon: Coupon = coupon('partner:luna', approvedAt, {
    code,
    discountPercent: PARTNER_DISCOUNT_PERCENT,
    discountAmount: null,
    maxUses: null,
    validFrom: null,
    validUntil: null,
    isActive: true,
    partnerId,
    createdBy: admin._id,
  })

  built.partners.push({
    _id: partnerId,
    userId: partnerUser._id,
    status: 'approved',
    firstName: 'Luna',
    lastName: 'Fischer',
    company: 'Sternenpfad Coaching',
    email: partnerUser.email,
    address: 'Ehrenstraße 41, 50672 Köln',
    country: 'Deutschland',
    socialMediaLink: 'https://www.instagram.com/sternenpfad.luna',
    // Encrypted when SETTINGS_ENCRYPTION_KEY is set, else stored as entered (features/affiliate/payout.ts).
    iban: sealPayout('DE89370400440532013000'),
    paypalEmail: null,
    trackingSlug: code,
    discountCode: code,
    couponId: partnerCoupon._id,
    adminNotes: 'Instagram ca. 12.000 Follower, Tarot- und Mondritual-Content. Kooperation seit dem Sommer, sehr zuverlässig.',
    preferredLanguage: 'de',
    termsAcceptedAt: appliedAt,
    taxConfirmationAt: appliedAt,
    approvedAt,
    rejectedAt: null,
    pausedAt: null,
    createdAt: appliedAt,
    updatedAt: approvedAt,
  })

  const pendingAt = ago(now, 2, 5)
  built.partners.push({
    _id: demoId('partner:pending', pendingAt),
    userId: null,
    status: 'pending',
    firstName: 'Marco',
    lastName: 'Rossi',
    company: null,
    email: `bewerbung@${DEMO_DOMAIN}`,
    address: 'Via Roma 12, 20121 Milano',
    country: 'Italia',
    socialMediaLink: 'https://www.tiktok.com/@marco.tarocchi',
    iban: null,
    paypalEmail: `marco.rossi.paypal@${DEMO_DOMAIN}`,
    trackingSlug: null,
    discountCode: null,
    couponId: null,
    adminNotes: null,
    preferredLanguage: 'it',
    termsAcceptedAt: pendingAt,
    taxConfirmationAt: pendingAt,
    approvedAt: null,
    rejectedAt: null,
    pausedAt: null,
    createdAt: pendingAt,
    updatedAt: pendingAt,
  })

  const rejectedAt = ago(now, 33)
  built.partners.push({
    _id: demoId('partner:rejected', ago(now, 36)),
    userId: null,
    status: 'rejected',
    firstName: 'Tobias',
    lastName: 'Lehmann',
    company: 'Gutschein-Deals24',
    email: `abgelehnt@${DEMO_DOMAIN}`,
    address: 'Hauptstraße 5, 04109 Leipzig',
    country: 'Deutschland',
    socialMediaLink: 'https://gutschein-deals24.example',
    iban: sealPayout('DE02120300000000202051'),
    paypalEmail: null,
    trackingSlug: null,
    discountCode: null,
    couponId: null,
    adminNotes: 'Reine Gutscheinseite ohne eigenen Inhalt – passt nicht zu den Partnerrichtlinien.',
    preferredLanguage: 'de',
    termsAcceptedAt: ago(now, 36),
    taxConfirmationAt: ago(now, 36),
    approvedAt: null,
    rejectedAt,
    pausedAt: null,
    createdAt: ago(now, 36),
    updatedAt: rejectedAt,
  })

  // ---- Referred customers: payments, referrals, commissions -------------------------
  const first = firstPayments(now)
  const { s1, s2 } = cutoffs(now)
  const referrals = new Map<string, PartnerReferral>()

  const refer = (key: string, sessionId: string) => {
    const customer = user(ctx, key)
    const r: PartnerReferral = {
      _id: demoId(`referral:${key}`, first[key]),
      partnerId,
      customerUserId: customer._id,
      customerEmail: customer.email,
      couponId: partnerCoupon._id,
      discountCode: code,
      createdAt: first[key],
    }
    referrals.set(key, r)
    built.referrals.push(r)
    redeem(partnerCoupon, customer, sessionId, first[key])
    return customer
  }

  const commission = (key: string, type: Commission['type'], gross: number, paymentDate: Date, stripe: Partial<Commission['stripe']>, status: Commission['status'] = 'pending') => {
    const customer = user(ctx, key)
    const c: Commission = {
      _id: demoId(`commission:${key}:${type}`, paymentDate),
      partnerId,
      referralId: referrals.get(key)!._id,
      customerUserId: customer._id,
      customerEmail: customer.email,
      type,
      status,
      grossPayment: { amount: gross, currency: 'eur' },
      commission: { amount: computeCommissionCents(gross), currency: 'eur' },
      paymentDate,
      releaseDate: releaseDateFrom(paymentDate),
      statementId: null,
      stripe: { chargeId: null, invoiceId: null, paymentIntentId: null, reference: null, ...stripe },
      createdAt: paymentDate,
      updatedAt: paymentDate,
    }
    built.commissions.push(c)
    return c
  }

  /** Trial checkout: fee purchase + trialing subscription + trial commission. */
  const trialStart = (key: string, trialing: boolean) => {
    const customer = user(ctx, key)
    const at = first[key]
    const session = ids.checkout()
    refer(key, session)
    const fee = oneOff(ctx, `${key}:fee`, customer, 'trialFee', at, { amount: discounted(199, PARTNER_DISCOUNT_PERCENT), checkoutSessionId: session })
    commission(key, 'trial', fee.price.amount, at, { invoiceId: ids.invoice(), paymentIntentId: fee.stripePaymentIntentId, reference: `${session}:trial` })
    const trialEnd = new Date(at.getTime() + 7 * DAY)
    const sub = subscription(ctx, key, customer, 'monthly', at, trialing ? 'trialing' : 'active', { periodEnd: trialEnd })
    return { sub, trialEnd }
  }

  /** Stripe invoice → purchase + (first of its tier) commission. */
  const paidInvoice = (key: string, sub: Subscription, at: Date, type: Commission['type'], amount?: number) => {
    const p = invoice(ctx, `${key}:${type}`, sub, at, { amount })
    return commission(key, type, p.price.amount, at, { invoiceId: p.stripePaymentIntentId, paymentIntentId: ids.paymentIntent(), chargeId: ids.charge(), reference: p.stripePaymentIntentId })
  }

  /** Monthly renewals after the first (commissioned) invoice — revenue only ("no recurring"). */
  const renewals = (key: string, sub: Subscription, firstInvoice: Date) => {
    const later = monthlyInvoices(ctx, `${key}:renewal`, sub, addMonths(firstInvoice, 1), now)
    const last = later.at(-1)?.createdAt ?? firstInvoice
    sub.status = 'active'
    sub.subscriptionType = 'monthly'
    sub.currentPeriodStart = last
    sub.currentPeriodEnd = addMonths(last, 1)
    sub.updatedAt = last
  }

  // ref1: trial → monthly (both settled on S1)
  {
    const { sub, trialEnd } = trialStart('ref1', false)
    paidInvoice('ref1', sub, trialEnd, 'monthly')
    renewals('ref1', sub, trialEnd)
  }
  // ref2: annual (settled on S1)
  {
    const customer = user(ctx, 'ref2')
    refer('ref2', ids.checkout())
    const sub = subscription(ctx, 'ref2', customer, 'yearly', first.ref2, 'active')
    paidInvoice('ref2', sub, first.ref2, 'annual', discounted(7490, PARTNER_DISCOUNT_PERCENT))
  }
  // ref3: trial → monthly (settled on S2)
  {
    const { sub, trialEnd } = trialStart('ref3', false)
    paidInvoice('ref3', sub, trialEnd, 'monthly')
    renewals('ref3', sub, trialEnd)
  }
  // ref4: annual (settled on S2)
  {
    const customer = user(ctx, 'ref4')
    refer('ref4', ids.checkout())
    const sub = subscription(ctx, 'ref4', customer, 'yearly', first.ref4, 'active')
    paidInvoice('ref4', sub, first.ref4, 'annual', discounted(7490, PARTNER_DISCOUNT_PERCENT))
  }
  // ref5: monthly (settled on S2), then upgrade to yearly (released, not yet settled)
  {
    const customer = user(ctx, 'ref5')
    refer('ref5', ids.checkout())
    const release = new Date(s2.getTime() + (now.getTime() - s2.getTime()) / 2)
    const upgradeAt = new Date(release.getTime() - 20 * DAY)
    const monthly = subscription(ctx, 'ref5:monthly', customer, 'monthly', first.ref5, 'canceled', { periodEnd: upgradeAt, updatedAt: upgradeAt })
    paidInvoice('ref5', monthly, first.ref5, 'monthly', discounted(990, PARTNER_DISCOUNT_PERCENT))
    const yearly = subscription(ctx, 'ref5:yearly', customer, 'yearly', upgradeAt, 'active')
    paidInvoice('ref5', yearly, upgradeAt, 'upgrade')
  }
  // ref6: trial still running (pending)
  trialStart('ref6', true)
  // ref7: annual inside the refund window (pending)
  {
    const customer = user(ctx, 'ref7')
    refer('ref7', ids.checkout())
    const sub = subscription(ctx, 'ref7', customer, 'yearly', first.ref7, 'active')
    paidInvoice('ref7', sub, first.ref7, 'annual', discounted(7490, PARTNER_DISCOUNT_PERCENT))
  }
  // ref8: monthly, refunded after 6 days (reversed)
  {
    const customer = user(ctx, 'ref8')
    refer('ref8', ids.checkout())
    const refundAt = new Date(first.ref8.getTime() + 6 * DAY)
    const sub = subscription(ctx, 'ref8', customer, 'monthly', first.ref8, 'canceled', { periodEnd: refundAt, updatedAt: refundAt })
    const c = paidInvoice('ref8', sub, first.ref8, 'monthly', discounted(990, PARTNER_DISCOUNT_PERCENT))
    c.status = 'reversed'
    c.updatedAt = refundAt
    const p = commerce.purchases.find((x) => x.stripePaymentIntentId === c.stripe.invoiceId)!
    p.status = 'refunded'
    p.usedAt = refundAt
    p.updatedAt = refundAt
  }

  // ---- Status by date + statements --------------------------------------------------
  for (const c of built.commissions) {
    if (c.status === 'reversed') continue
    c.status = c.releaseDate <= now ? 'released' : 'pending'
    if (c.status === 'released') c.updatedAt = c.releaseDate
  }

  const numbers = await creditNoteNumbers(ctx, [s1, s2])
  const statement = (cutoff: Date, creditNoteNumber: string, paid: boolean): CommissionStatement => {
    const from = addMonths(cutoff, -1)
    const items = built.commissions.filter((c) => c.status !== 'reversed' && c.releaseDate < cutoff && c.releaseDate >= from)
    const createdAt = new Date(cutoff.getTime() + 2 * 3_600_000)
    const s: CommissionStatement = {
      _id: demoId(`statement:${creditNoteNumber}`, createdAt),
      partnerId,
      period: settlementWindow(cutoff).period,
      creditNoteNumber,
      conversionCount: items.length,
      total: { amount: items.reduce((sum, c) => sum + c.commission.amount, 0), currency: 'eur' },
      status: paid ? 'paid' : 'open',
      // No PDF in object storage locally: the admin can build it ("partners.buildCreditNote").
      pdfStorageKey: null,
      payoutDate: paid ? new Date(createdAt.getTime() + 3 * DAY) : null,
      paymentReference: paid ? `SEPA ${creditNoteNumber}` : null,
      createdAt,
      updatedAt: paid ? new Date(createdAt.getTime() + 3 * DAY) : createdAt,
    }
    for (const c of items) {
      c.statementId = s._id
      c.status = 'settled'
      c.updatedAt = createdAt
    }
    built.statements.push(s)
    return s
  }
  const paidStatement = statement(s1, numbers[0], true)
  const openStatement = statement(s2, numbers[1], false)

  await insertValidated(db, 'partners', partnerSchema, built.partners)
  await insertValidated(db, 'partnerReferrals', partnerReferralSchema, built.referrals)
  await insertValidated(db, 'commissionStatements', commissionStatementSchema, built.statements)
  await insertValidated(db, 'commissions', commissionSchema, built.commissions)

  const byStatus = (s: string) => built.commissions.filter((c) => c.status === s).length
  const eur = (cents: number) => `${(cents / 100).toFixed(2)} €`
  note(
    ctx,
    'partner',
    `code ${code} (20 %), 8 referred customers, commissions: ${byStatus('settled')} settled / ${byStatus('released')} released / ${byStatus('pending')} pending / ${byStatus('reversed')} reversed; ` +
      `statements: last month paid (${eur(paidStatement.total.amount)}), this month open (${eur(openStatement.total.amount)}); IBAN on file`,
  )
  console.log(`  statements: ${paidStatement.creditNoteNumber} ${paidStatement.period} paid, ${openStatement.creditNoteNumber} ${openStatement.period} open`)
}

/**
 * Credit-note numbers for the two demo statements: KG-<year>-000001/2 when no other
 * statement uses them, else fresh numbers from the counter. The counter is raised so the
 * next real settlement continues after the highest number in use.
 */
async function creditNoteNumbers(ctx: SeedContext, cutoffsList: Date[]): Promise<string[]> {
  const statements = ctx.db.collection<CommissionStatement>('commissionStatements')
  const counters = ctx.db.collection<{ _id: string; value: number }>('counters')
  const out: string[] = []
  let seq = 0
  for (const cutoff of cutoffsList) {
    const year = cutoff.getUTCFullYear()
    let number = formatCreditNoteNumber(year, ++seq)
    // Demo statements were removed before seeding, so anything found here is real data.
    while (await statements.findOne({ creditNoteNumber: number, $nor: [demoIdFilter()] }, { projection: { _id: 1 } })) {
      const next = await counters.findOneAndUpdate({ _id: 'creditNote' }, { $inc: { value: 1 } }, { upsert: true, returnDocument: 'after' })
      seq = next?.value ?? seq + 1
      number = formatCreditNoteNumber(year, seq)
    }
    out.push(number)
  }
  await counters.updateOne({ _id: 'creditNote' }, { $max: { value: seq } }, { upsert: true })
  return out
}

