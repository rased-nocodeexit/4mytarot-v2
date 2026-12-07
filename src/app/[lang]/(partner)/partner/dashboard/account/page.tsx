import type { Metadata } from 'next'
import { UserRound } from 'lucide-react'
import { notFound } from 'next/navigation'
import { PartnerAccountForm } from '@/features/affiliate/portal/AccountForm.client'
import { loadPartnerPortal } from '@/features/affiliate/portal/data'
import { PARTNER_STATUS_KEYS, formatDate, partnerStatusClass } from '@/features/affiliate/portal/format'
import { PartnerGate, PausedBanner, Pill, PortalHeader } from '@/features/affiliate/portal/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { privateMetadata } from '@/seo/metadata'

type Props = PageProps<'/[lang]/partner/dashboard/account'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  return privateMetadata((await getTranslator(lang)).t('partner.account.title'))
}

/**
 * v1 PartnerAccount: master data and payout details. Open to pending and paused partners
 * (a wrong IBAN must be fixable before the first payout), walled off for rejected ones.
 */
export default async function PartnerAccountPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const [{ t }, { data }] = await Promise.all([getTranslator(lang), loadPartnerPortal(lang)])
  const title = t('partner.account.title')
  const description = t('partner.account.subtitle')
  const partner = data.partner
  if (!partner || partner.status === 'rejected') {
    return (
      <>
        <PortalHeader icon={UserRound} title={title} description={description} />
        <PartnerGate reason={partner?.status === 'rejected' ? 'rejected' : 'pending'} t={t} />
      </>
    )
  }

  const readOnly = [
    { label: t('partner.account.email'), value: partner.email },
    {
      label: t('partner.account.status'),
      value: <Pill className={partnerStatusClass(partner.status)}>{t(PARTNER_STATUS_KEYS[partner.status] ?? partner.status)}</Pill>,
    },
    { label: t('partner.account.memberSince'), value: formatDate(partner.createdAt, lang) },
    { label: t('partner.account.approvedOn'), value: formatDate(partner.approvedAt, lang) },
  ]

  return (
    <>
      <PortalHeader icon={UserRound} title={title} description={description} />
      <PausedBanner status={partner.status} t={t} />
      <PartnerAccountForm
        initial={{
          firstName: partner.firstName ?? '',
          lastName: partner.lastName ?? '',
          company: partner.company ?? '',
          address: partner.address ?? '',
          country: partner.country ?? '',
          iban: partner.iban ?? '',
          paypalEmail: partner.paypalEmail ?? '',
          socialMediaLink: partner.socialMediaLink ?? '',
        }}
        labels={{
          personalTitle: t('partner.account.personalTitle'),
          personalDescription: t('partner.account.personalDescription'),
          payoutTitle: t('partner.account.payoutTitle'),
          payoutDescription: t('partner.account.payoutDescription'),
          payoutHint: t('partner.account.payoutHint'),
          save: t('partner.account.save'),
          saved: t('partner.account.saved'),
          saveError: t('partner.account.saveError'),
          currentPassword: t('partner.account.currentPassword'),
          payoutPasswordHint: t('partner.account.payoutPasswordHint'),
          wrongPassword: t('partner.account.wrongPassword'),
          fields: {
            firstName: t('partner.account.firstName'),
            lastName: t('partner.account.lastName'),
            company: t('partner.account.company'),
            address: t('partner.account.address'),
            country: t('partner.account.country'),
            iban: t('partner.account.iban'),
            paypalEmail: t('partner.account.paypal'),
            socialMediaLink: t('partner.account.social'),
          },
        }}
      >
        <section
          className="space-y-5 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7"
          aria-labelledby="pa-account"
        >
          <div className="space-y-0.5">
            <h2 id="pa-account" className="text-xl text-ink sm:text-2xl">
              {t('partner.account.accountTitle')}
            </h2>
            <p className="text-sm text-ink-muted">{t('partner.account.accountDescription')}</p>
          </div>
          <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {readOnly.map((r) => (
              <div key={r.label} className="min-w-0 space-y-1.5 rounded-2xl bg-surface-sunken p-4 ring-1 ring-line">
                <dt className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-muted">{r.label}</dt>
                <dd className="truncate text-sm font-semibold text-ink">{r.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </PartnerAccountForm>
    </>
  )
}
