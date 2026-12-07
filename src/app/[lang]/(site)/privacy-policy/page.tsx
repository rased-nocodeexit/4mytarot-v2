/** Privacy policy (v1 Datenschutz): CMS text "privacy/content", else the v1 fallback sections. */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Cookie, Database, Lock, RefreshCw, User, UserCheck } from 'lucide-react'
import { Bullets, CmsPanel, fallbackAsOf, LegalSection, LegalShell, SubHeading } from '@/features/legal/LegalShell'
import { cmsHtml, metadataFromKeys } from '@/features/legal/server'
import { asOfLine, withToc } from '@/features/legal/toc'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'

type Props = PageProps<'/[lang]/privacy-policy'>

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFromKeys(await locale(props), { key: 'privacy' }, 'legal.privacy')
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

export default async function PrivacyPage(props: Props) {
  const lang = await locale(props)
  const [{ t }, raw] = await Promise.all([getTranslator(lang), cmsHtml('privacy', lang)])
  const cms = raw ? withToc(raw) : null
  const html = cms?.html
  const sections = range(8).map((n) => ({ id: `section-${n}`, title: t(`legal.privacy.section${n}`) }))
  const items = (prefix: string, n: number) => range(n).map((i) => t(`legal.privacy.${prefix}_item${i}`))

  return (
    <LegalShell
      locale={lang}
      route={{ key: 'privacy' }}
      crumb={t('footer.privacy')}
      title={t('legal.privacy.title')}
      intro={t('legal.privacy.intro')}
      description={t('legal.privacy.meta.description')}
      asOf={html ? asOfLine(html, t('common.asOf')) : await fallbackAsOf(lang)}
      toc={cms ? cms.toc : sections}
    >
      {html ? (
        <CmsPanel html={html} />
      ) : (
        <div className="space-y-6">
          <LegalSection tone="accent" icon={<User className="size-5" />} id="section-1" title={t('legal.privacy.section1')}>
            <div className="space-y-1">
              <p className="font-medium text-ink">4mytarot.com</p>
              <p>Aare Beratung</p>
              <p>
                {t('legal.privacy.emailLabel')}{' '}
                <a href="mailto:datenschutz@4mytarot.com" className="text-accent">
                  datenschutz@4mytarot.com
                </a>
              </p>
            </div>
          </LegalSection>

          <LegalSection icon={<Database className="size-5" />} id="section-2" title={t('legal.privacy.section2')}>
            <div className="space-y-6">
              <div className="space-y-3">
                <SubHeading>{t('legal.privacy.section2_1')}</SubHeading>
                <p>{t('legal.privacy.section2_1_intro')}</p>
                <Bullets items={items('section2_1', 5)} />
                <p>{t('legal.privacy.section2_1_outro')}</p>
              </div>
              <div className="space-y-3">
                <SubHeading>{t('legal.privacy.section2_2')}</SubHeading>
                <p>{t('legal.privacy.section2_2_intro')}</p>
                <Bullets items={items('section2_2', 3)} />
                <p>{t('legal.privacy.section2_2_outro')}</p>
              </div>
            </div>
          </LegalSection>

          <LegalSection tone="ok" icon={<UserCheck className="size-5" />} id="section-3" title={t('legal.privacy.section3')}>
            <Bullets items={items('section3', 5)} />
          </LegalSection>

          <LegalSection icon={<Cookie className="size-5" />} id="section-4" title={t('legal.privacy.section4')}>
            <p>{t('legal.privacy.section4_intro')}</p>
            <Bullets items={items('section4', 3)} />
          </LegalSection>

          <LegalSection icon={<Lock className="size-5" />} id="section-5" title={t('legal.privacy.section5')}>
            <p>{t('legal.privacy.section5_text1')}</p>
            <p>{t('legal.privacy.section5_text2')}</p>
          </LegalSection>

          <LegalSection icon={<Database className="size-5" />} id="section-6" title={t('legal.privacy.section6')}>
            <p>{t('legal.privacy.section6_intro')}</p>
            <Bullets items={items('section6', 6)} />
            <p>{t('legal.privacy.section6_outro')}</p>
          </LegalSection>

          <div className="grid gap-6 md:grid-cols-2">
            <LegalSection headingSize="md" icon={<User className="size-5" />} id="section-7" title={t('legal.privacy.section7')}>
              <p className="text-sm">{t('legal.privacy.section7_text')}</p>
            </LegalSection>
            <LegalSection headingSize="md" icon={<RefreshCw className="size-5" />} id="section-8" title={t('legal.privacy.section8')}>
              <p className="text-sm">{t('legal.privacy.section8_text')}</p>
            </LegalSection>
          </div>
        </div>
      )}
    </LegalShell>
  )
}
