/** Terms (v1 AGB): CMS text "terms/content", else the v1 fallback §1–§11. */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FileCheck, FileText, Gavel, Lock, RefreshCw, Scale, Shield, Sparkles, Wallet } from 'lucide-react'
import { Bullets, CmsPanel, fallbackAsOf, LegalSection, LegalShell, SubHeading } from '@/features/legal/LegalShell'
import { LEGAL_TEXTS_MODIFIED, cmsHtml, metadataFromKeys } from '@/features/legal/server'
import { asOfLine, withToc } from '@/features/legal/toc'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'

type Props = PageProps<'/[lang]/terms'>

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFromKeys(await locale(props), { key: 'terms' }, 'legal.terms')
}

export default async function TermsPage(props: Props) {
  const lang = await locale(props)
  const [{ t }, raw] = await Promise.all([getTranslator(lang), cmsHtml('terms', lang, 'content', LEGAL_TEXTS_MODIFIED)])
  const cms = raw ? withToc(raw) : null
  const html = cms?.html
  /** "§n.m" subsection: h3 + paragraph. */
  const sub = (key: string) => (
    <div key={key} className="space-y-2">
      <SubHeading>{t(`legal.terms.${key}`)}</SubHeading>
      <p>{t(`legal.terms.${key}_text`)}</p>
    </div>
  )

  return (
    <LegalShell
      locale={lang}
      route={{ key: 'terms' }}
      crumb={t('footer.terms')}
      title={t('legal.terms.title')}
      description={t('legal.terms.meta.description')}
      asOf={html ? asOfLine(html, t('common.asOf')) : await fallbackAsOf(lang)}
      toc={cms?.toc}
    >
      {html ? (
        <CmsPanel html={html} />
      ) : (
        <div className="space-y-6">
          <LegalSection icon={<FileCheck className="size-5" />}>
            <div className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-[1.5rem] font-[450] tracking-[-0.01em] text-ink sm:text-[1.75rem]">{t('legal.terms.section1')}</h2>
                <p>{t('legal.terms.section1_text')}</p>
              </div>
              <div className="space-y-3">
                <h2 className="text-[1.5rem] font-[450] tracking-[-0.01em] text-ink sm:text-[1.75rem]">{t('legal.terms.section2')}</h2>
                <div>
                  <p className="font-medium text-ink">4mytarot.com</p>
                  <p>{t('legal.terms.section2_operatedAs')}</p>
                  <p>{t('legal.terms.section2_country')}</p>
                </div>
              </div>
            </div>
          </LegalSection>

          <LegalSection icon={<Sparkles className="size-5" />} title={t('legal.terms.section3')}>
            {['section3_1', 'section3_2'].map(sub)}
          </LegalSection>

          <LegalSection icon={<Wallet className="size-5" />} title={t('legal.terms.section4')}>
            {['section4_1', 'section4_2', 'section4_3'].map(sub)}
          </LegalSection>

          <LegalSection icon={<Shield className="size-5" />} title={t('legal.terms.section5')}>
            {['section5_1', 'section5_2', 'section5_3'].map(sub)}
          </LegalSection>

          <LegalSection tone="warn" icon={<Scale className="size-5" />} title={t('legal.terms.section6')}>
            {['section6_1', 'section6_2'].map(sub)}
          </LegalSection>

          <div className="grid gap-6 md:grid-cols-2">
            <LegalSection headingSize="md" icon={<FileText className="size-5" />} title={t('legal.terms.section7')}>
              <p className="text-sm">{t('legal.terms.section7_text')}</p>
            </LegalSection>
            <LegalSection headingSize="md" icon={<Lock className="size-5" />} title={t('legal.terms.section8')}>
              <p className="text-sm">{t('legal.terms.section8_intro')}</p>
              <Bullets className="text-sm" items={[1, 2, 3, 4].map((i) => t(`legal.terms.section8_item${i}`))} />
              <p className="text-sm">{t('legal.terms.section8_outro')}</p>
            </LegalSection>
          </div>

          <LegalSection tone="ok" icon={<RefreshCw className="size-5" />} title={t('legal.terms.section9')}>
            <p>{t('legal.terms.section9_text')}</p>
          </LegalSection>

          <LegalSection icon={<Gavel className="size-5" />}>
            <div className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-[1.5rem] font-[450] tracking-[-0.01em] text-ink sm:text-[1.75rem]">{t('legal.terms.section10')}</h2>
                <p>{t('legal.terms.section10_text')}</p>
              </div>
              <div className="space-y-4">
                <h2 className="text-[1.5rem] font-[450] tracking-[-0.01em] text-ink sm:text-[1.75rem]">{t('legal.terms.section11')}</h2>
                {['section11_1', 'section11_2', 'section11_3'].map(sub)}
              </div>
            </div>
          </LegalSection>
        </div>
      )}
    </LegalShell>
  )
}
