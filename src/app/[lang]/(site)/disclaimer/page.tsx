/** Disclaimer (v1 Haftungsausschluss): CMS text "disclaimer/content", else the v1 fallback sections. */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AlertTriangle } from 'lucide-react'
import { Bullets, CmsPanel, fallbackAsOf, LegalSection, LegalShell } from '@/features/legal/LegalShell'
import { LEGAL_TEXTS_MODIFIED, cmsHtml, metadataFromKeys } from '@/features/legal/server'
import { asOfLine, withToc } from '@/features/legal/toc'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'

type Props = PageProps<'/[lang]/disclaimer'>

const SECTIONS = ['importantNote', 'noReplacementTitle', 'noPredictionsTitle', 'responsibilityTitle', 'liabilityTitle', 'ageTitle', 'agreementTitle']

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFromKeys(await locale(props), { key: 'disclaimer' }, 'legal.disclaimer')
}

export default async function DisclaimerPage(props: Props) {
  const lang = await locale(props)
  const [{ t }, raw] = await Promise.all([getTranslator(lang), cmsHtml('disclaimer', lang, 'content', LEGAL_TEXTS_MODIFIED)])
  const cms = raw ? withToc(raw) : null
  const html = cms?.html
  const d = (key: string) => t(`legal.disclaimer.${key}`)
  const list = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => d(`${prefix}${i + 1}`))

  return (
    <LegalShell
      locale={lang}
      route={{ key: 'disclaimer' }}
      crumb={t('footer.disclaimer')}
      title={d('title')}
      description={t('legal.disclaimer.meta.description')}
      asOf={html ? asOfLine(html, t('common.asOf')) : await fallbackAsOf(lang)}
      toc={cms ? cms.toc : SECTIONS.map((key) => ({ id: key, title: d(key) }))}
    >
      {html ? (
        <CmsPanel html={html} />
      ) : (
        <div className="space-y-6">
          <LegalSection tone="warn" id="importantNote" title={d('importantNote')}>
            <p className="text-ink">{d('importantText')}</p>
          </LegalSection>

          <LegalSection id="noReplacementTitle" title={d('noReplacementTitle')}>
            <p>{d('noReplacementIntro')}</p>
            <ul className="space-y-3">
              {list('noReplacementItem', 5).map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <AlertTriangle className="mt-1 size-4 shrink-0 text-[hsl(30_80%_34%)] dark:text-[hsl(40_95%_70%)]" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </LegalSection>

          <LegalSection id="noPredictionsTitle" title={d('noPredictionsTitle')}>
            <p>{d('noPredictionsText1')}</p>
            <p>{d('noPredictionsText2')}</p>
            <Bullets items={list('noPredictionsItem', 3)} />
          </LegalSection>

          <LegalSection id="responsibilityTitle" title={d('responsibilityTitle')}>
            <p>{d('responsibilityText1')}</p>
            <p>{d('responsibilityText2')}</p>
          </LegalSection>

          <LegalSection id="liabilityTitle" title={d('liabilityTitle')}>
            <p>{d('liabilityIntro')}</p>
            <Bullets items={list('liabilityItem', 4)} />
          </LegalSection>

          <LegalSection id="ageTitle" title={d('ageTitle')}>
            <p>{d('ageText')}</p>
          </LegalSection>

          <LegalSection tone="accent" id="agreementTitle" title={d('agreementTitle')}>
            <p>{d('agreementText')}</p>
          </LegalSection>
        </div>
      )}
    </LegalShell>
  )
}
