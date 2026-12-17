import 'server-only'
import { ObjectId } from 'mongodb'
import type { Purchase, Subscription } from '@/db/schemas/commerce'
import type { EmailLog } from '@/db/schemas/system'
import type { User } from '@/db/schemas/users'
import { canContinue, DELAY_BETWEEN_EMAILS_MS, newCounters, sleep } from '@/features/jobs/batch'
import { classifyProduct } from '@/server/entitlements'
import { sendMail } from '@/server/mailer'
import { subscriptionTypeFor } from './catalog'
import { asLocale, conversionEmail, dashboardUrl, paymentFailedEmail } from './emails'
import { isResourceMissing, requireStripePort, type BillingDeps } from './ports'
import { get, num, purchaseKeyForInvoice, readPeriod, shouldSendConversionEmail, str, toDate } from './shapes'
import { NOT_STRIPE_ID } from './sources'

const log = (msg: string, details?: unknown) => console.log(`[BILLING-JOBS] ${msg}${details ? ` - ${JSON.stringify(details)}` : ''}`)

/** Sends the "your trial converted" mail (type trial_conversion, or trial_conversion_test for admin tests). */
export async function sendTrialConversionEmail(
  userId: ObjectId,
  opts: { test?: boolean; db: BillingDeps['db']; to?: string } ,
): Promise<boolean> {
  const user = await opts.db.collection<User>('users').findOne({ _id: userId })
  const to = opts.to ?? user?.email
  if (!to) return false
  const mail = conversionEmail(user?.preferredLanguage, user?.displayName ?? null)
  const res = await sendMail({ type: opts.test ? 'trial_conversion_test' : 'trial_conversion', to, subject: mail.subject, html: mail.html, userId })
  return res.status === 'sent'
}

/** Backfills every paid invoice of one subscription into purchases (v1 recordSubscriptionInvoices). */
async function recordSubscriptionInvoices(deps: BillingDeps, sub: Subscription, dryRun: boolean) {
  const stripe = requireStripePort(deps)
  const purchases = deps.db.collection<Purchase>('purchases')
  let recorded = 0
  let amountCents = 0
  const invoices = await stripe.invoices.list({ subscription: sub.stripeSubscriptionId, status: 'paid', limit: 100 })
  for (const invoice of invoices.data) {
    const amount = num(get(invoice, 'amount_paid')) ?? 0
    const invoiceId = str(get(invoice, 'id'))
    if (amount <= 0 || !invoiceId) continue
    const key = purchaseKeyForInvoice(invoiceId)
    if (await purchases.findOne({ stripePaymentIntentId: key }, { projection: { _id: 1 } })) continue

    // A trial fee recorded at checkout without a key is the same money as the first invoice.
    if (str(get(invoice, 'billing_reason')) === 'subscription_create') {
      const orphan = await purchases.findOne({ userId: sub.userId, 'price.amount': amount, stripePaymentIntentId: null, stripeCheckoutSessionId: { $ne: null } })
      if (orphan) {
        if (!dryRun) await purchases.updateOne({ _id: orphan._id }, { $set: { stripePaymentIntentId: key, updatedAt: new Date() } })
        continue
      }
    }
    if (!dryRun) {
      const created = toDate(num(get(invoice, 'created'))) ?? new Date()
      await purchases.updateOne(
        { stripePaymentIntentId: key },
        {
          $setOnInsert: {
            _id: new ObjectId(),
            userId: sub.userId,
            price: { amount, currency: str(get(invoice, 'currency')) ?? 'eur' },
            status: 'completed',
            stripeCheckoutSessionId: null,
            stripePaymentIntentId: key,
            stripePriceId: sub.stripePriceId,
            stripeProductId: sub.stripeProductId,
            usedAt: null,
            createdAt: created,
            updatedAt: new Date(),
          },
        },
        { upsert: true },
      )
    }
    recorded++
    amountCents += amount
  }
  return { recorded, amountCents }
}

/**
 * Daily reconciler (v1 convert-trial-subscriptions): mirrors every subscription's Stripe
 * status, relabels converted trials, backfills missed invoices and sends the conversion
 * e-mail at most once (emailLogs) while the conversion is less than 7 days old.
 */
export async function convertTrialSubscriptions(deps: BillingDeps, opts: { dryRun?: boolean } = {}) {
  const dryRun = opts.dryRun === true
  const stripe = requireStripePort(deps)
  // Admin grants and app-store rows (RevenueCat) are not in Stripe: never reconcile (or cancel) them.
  const subs = await deps.db.collection<Subscription>('subscriptions').find({ stripeSubscriptionId: { $not: NOT_STRIPE_ID } }).toArray()
  let converted = 0
  let errors = 0
  let emailsSent = 0
  let invoicesRecorded = 0
  let revenueRecoveredCents = 0
  const details: Record<string, unknown>[] = []

  for (const sub of subs) {
    try {
      const stripeSub = await stripe.subscriptions.retrieve(sub.stripeSubscriptionId)
      const status = str(get(stripeSub, 'status')) ?? sub.status
      const typeNow = subscriptionTypeFor(status, classifyProduct(sub.stripeProductId))
      // A renewal whose webhook was lost only moves the period: that counts as a change too,
      // otherwise the member loses access at the old period end.
      const { start, end } = readPeriod(stripeSub)
      const periodEnd = toDate(end)
      const periodMoved = periodEnd !== null && periodEnd.getTime() !== (sub.currentPeriodEnd?.getTime() ?? 0)
      const needsRowUpdate = status !== sub.status || typeNow !== sub.subscriptionType || periodMoved
      if (needsRowUpdate) {
        const update: Partial<Subscription> = { status, subscriptionType: typeNow, cancelAtPeriodEnd: get(stripeSub, 'cancel_at_period_end') === true, updatedAt: new Date() }
        const s = toDate(start)
        const e = toDate(end)
        if (s) update.currentPeriodStart = s
        if (e) update.currentPeriodEnd = e
        // Relabel in Stripe only for a row that was still filed as a trial.
        if (sub.subscriptionType === 'trial' && typeNow !== 'trial' && !dryRun) {
          await stripe.subscriptions.update(sub.stripeSubscriptionId, { metadata: { subscription_type: 'monthly', plan_type: 'monthly' } })
        }
        if (!dryRun) await deps.db.collection<Subscription>('subscriptions').updateOne({ _id: sub._id }, { $set: update })
        if (status !== sub.status || typeNow !== sub.subscriptionType) converted++
      }

      const { recorded, amountCents } = await recordSubscriptionInvoices(deps, sub, dryRun)
      invoicesRecorded += recorded
      revenueRecoveredCents += amountCents

      const nowSeconds = Math.floor(Date.now() / 1000)
      const trialEnd = num(get(stripeSub, 'trial_end'))
      if (shouldSendConversionEmail(status, trialEnd, nowSeconds) && !dryRun) {
        const already = await deps.db
          .collection<EmailLog>('emailLogs')
          .findOne({ userId: sub.userId, type: 'trial_conversion', status: 'sent' }, { projection: { _id: 1 } })
        if (!already && (await sendTrialConversionEmail(sub.userId, { db: deps.db }))) emailsSent++
      }
      if (needsRowUpdate || recorded > 0) {
        details.push({
          userId: sub.userId.toHexString(),
          stripeSubscriptionId: sub.stripeSubscriptionId,
          statusWas: sub.status,
          statusNow: status,
          typeWas: sub.subscriptionType,
          typeNow,
          invoicesRecorded: recorded,
          revenueRecoveredEur: amountCents / 100,
        })
      }
    } catch (error) {
      if (isResourceMissing(error)) {
        log('Stripe subscription not found, marking as canceled', { id: sub._id.toHexString() })
        if (!dryRun) await deps.db.collection<Subscription>('subscriptions').updateOne({ _id: sub._id }, { $set: { status: 'canceled', updatedAt: new Date() } })
      } else {
        log('Error processing subscription', { id: sub._id.toHexString(), error: String(error) })
        errors++
      }
    }
  }
  return { dryRun, total: subs.length, converted, invoicesRecorded, revenueRecoveredEur: revenueRecoveredCents / 100, emailsSent, errors, details }
}

/**
 * Dunning notice (v1 send-payment-failed-emails): every past_due subscription's customer,
 * at most once every 3 days, with a Stripe customer-portal link; batched like every job.
 */
export async function sendPaymentFailedEmails(deps: BillingDeps) {
  const stripe = requireStripePort(deps)
  const pastDue = await stripe.subscriptions.list({ status: 'past_due', limit: 100, expand: ['data.customer'] })
  if (pastDue.data.length === 0) return { sent: 0, skipped: 0, errors: 0 }

  const counters = newCounters()
  let skipped = 0
  for (const sub of pastDue.data) {
    if (!canContinue(counters)) break
    try {
      const customer = get(sub, 'customer')
      const email = str(get(customer, 'email'))
      const customerId = str(get(customer, 'id')) ?? str(customer)
      if (!email || !customerId) {
        skipped++
        continue
      }
      const recent = await deps.db.collection<EmailLog>('emailLogs').findOne(
        { recipient: email, type: 'payment_failed', status: 'sent', createdAt: { $gte: new Date(Date.now() - 3 * 86_400_000) } },
        { projection: { _id: 1 } },
      )
      if (recent) {
        skipped++
        continue
      }
      const user = await deps.db.collection<User>('users').findOne({ email: email.toLowerCase() })
      const locale = asLocale(user?.preferredLanguage)
      let portalUrl = dashboardUrl(locale)
      try {
        portalUrl = str(get(await stripe.billingPortal.sessions.create({ customer: customerId, return_url: dashboardUrl(locale) }), 'url')) ?? portalUrl
      } catch (error) {
        log('Could not create portal session, using fallback URL', { error: String(error) })
      }
      const mail = paymentFailedEmail(locale, user?.displayName ?? null, portalUrl)
      const res = await sendMail({ type: 'payment_failed', to: email, subject: mail.subject, html: mail.html, userId: user?._id ?? null })
      if (res.status === 'sent') counters.sent++
      else if (res.status === 'failed') counters.errors++
      else {
        skipped++
        break // SMTP not configured: nothing else will go out either
      }
      await sleep(DELAY_BETWEEN_EMAILS_MS)
    } catch (error) {
      log('Error processing subscription', { id: str(get(sub, 'id')), error: String(error) })
      counters.errors++
    }
  }
  return { sent: counters.sent, skipped, errors: counters.errors }
}
