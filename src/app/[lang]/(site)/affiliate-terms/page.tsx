/** Partner/affiliate terms (v1 AffiliateTerms): CMS "affiliate-terms/content", else the 12 clauses. */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Ban, CalendarClock, Gavel, Handshake, LogOut, Receipt, RefreshCw, ServerCog, ShieldAlert, Sparkles, UserPlus, Wallet } from 'lucide-react'
import { CmsPanel, LegalSection, LegalShell } from '@/features/legal/LegalShell'
import { cmsHtml, metadataFromKeys } from '@/features/legal/server'
import { withToc } from '@/features/legal/toc'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'

type Props = PageProps<'/[lang]/affiliate-terms'>

const SECTIONS = [
  { key: 's1', Icon: Handshake },
  { key: 's2', Icon: UserPlus },
  { key: 's3', Icon: Sparkles },
  { key: 's4', Icon: Wallet },
  { key: 's5', Icon: CalendarClock },
  { key: 's6', Icon: Receipt },
  { key: 's7', Icon: ShieldAlert },
  { key: 's8', Icon: Ban },
  { key: 's9', Icon: LogOut },
  { key: 's10', Icon: RefreshCw },
  { key: 's11', Icon: ServerCog },
  { key: 's12', Icon: Gavel },
] as const

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFromKeys(await locale(props), { key: 'affiliateTerms' }, 'legal.affiliateTerms')
}

export default async function AffiliateTermsPage(props: Props) {
  const lang = await locale(props)
  const [{ t }, raw] = await Promise.all([getTranslator(lang), cmsHtml('affiliate-terms', lang)])
  const cms = raw ? withToc(raw) : null
  const html = cms?.html

  return (
    <LegalShell
      locale={lang}
      route={{ key: 'affiliateTerms' }}
      crumb={t('legal.affiliateTerms.footerLink')}
      title={t('legal.affiliateTerms.title')}
      asOf={t('legal.affiliateTerms.version')}
      description={t('legal.affiliateTerms.meta.description')}
      toc={cms ? cms.toc : SECTIONS.map(({ key }) => ({ id: key, title: t(`legal.affiliateTerms.${key}.title`) }))}
    >
      {html ? (
        <CmsPanel html={html} />
      ) : (
        <div className="space-y-6">
          <LegalSection>
            <div className="space-y-2">
              <p>
                <span className="font-medium text-ink">{t('legal.affiliateTerms.operatorLabel')}:</span> {t('legal.affiliateTerms.operatorValue')}
              </p>
              <p>
                {t('legal.affiliateTerms.providerNote')}{' '}
                <Link href={href(lang, { key: 'imprint' })} className="underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent">
                  {t('footer.imprint')}
                </Link>
              </p>
              <p className="text-sm italic">{t('legal.affiliateTerms.langNote')}</p>
            </div>
          </LegalSection>

          {SECTIONS.map(({ key, Icon }) => (
            <LegalSection key={key} id={key} icon={<Icon className="size-5" />} title={t(`legal.affiliateTerms.${key}.title`)}>
              <p className="whitespace-pre-line">{t(`legal.affiliateTerms.${key}.body`)}</p>
            </LegalSection>
          ))}
        </div>
      )}
    </LegalShell>
  )
}
