/** Imprint (v1 Impressum): CMS text "imprint/content", else the v1 fallback layout. */
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { Building2, ExternalLink, Mail, MapPin, Scale, User } from 'lucide-react'
import { CmsPanel, fallbackAsOf, LegalSection, LegalShell, SubHeading } from '@/features/legal/LegalShell'
import { PRIVACY_EXTRA } from '@/features/legal/privacy'
import { LEGAL_TEXTS_MODIFIED, cmsHtml, metadataFromKeys } from '@/features/legal/server'
import { asOfLine, withToc } from '@/features/legal/toc'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'

type Props = PageProps<'/[lang]/imprint'>

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFromKeys(await locale(props), { key: 'imprint' }, 'legal.imprint')
}

export default async function ImprintPage(props: Props) {
  const lang = await locale(props)
  const [{ t }, raw] = await Promise.all([getTranslator(lang), cmsHtml('imprint', lang, 'content', LEGAL_TEXTS_MODIFIED)])
  const cms = raw ? withToc(raw) : null
  const html = cms?.html

  return (
    <LegalShell
      locale={lang}
      route={{ key: 'imprint' }}
      crumb={t('footer.imprint')}
      title={t('legal.imprint.title')}
      intro={t('legal.imprint.subtitle')}
      description={t('legal.imprint.meta.description')}
      asOf={html ? asOfLine(html, t('common.asOf')) : await fallbackAsOf(lang)}
      toc={cms?.toc}
    >
      {html ? (
        <CmsPanel html={html} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Block icon={<Building2 className="size-5" />} title={t('legal.imprint.operator')}>
              <p className="font-serif text-2xl text-ink">4mytarot.com</p>
              <p>Aare Beratung</p>
            </Block>
            <Block icon={<MapPin className="size-5" />} title={t('legal.imprint.address')}>
              <address className="not-italic">
                Sägeweg 9
                <br />
                2545 Selzach
                <br />
                {PRIVACY_EXTRA[lang].address[2]}
              </address>
            </Block>
            <Block icon={<Mail className="size-5" />} title={t('legal.imprint.contact')}>
              <a
                href="mailto:kontakt@4mytarot.com"
                className="inline-flex min-h-11 items-center gap-2 break-all font-semibold text-link underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent"
              >
                kontakt@4mytarot.com <ExternalLink className="size-3.5 shrink-0" aria-hidden />
              </a>
            </Block>
            <Block icon={<User className="size-5" />} title={t('legal.imprint.responsible')}>
              <p className="font-serif text-2xl text-ink">Andrea Brotschi</p>
            </Block>
          </div>

          <LegalSection tone="warn" icon={<Scale className="size-5" />} title={t('legal.imprint.liability')}>
            <div className="space-y-6">
              <div className="space-y-3">
                <SubHeading>{t('legal.imprint.contentTitle')}</SubHeading>
                <p>{t('legal.imprint.contentText1')}</p>
                <p>{t('legal.imprint.contentText2')}</p>
              </div>
              <div className="space-y-3">
                <SubHeading>{t('legal.imprint.linksTitle')}</SubHeading>
                <p>{t('legal.imprint.linksText')}</p>
              </div>
              <div className="space-y-3">
                <SubHeading>{t('legal.imprint.copyrightTitle')}</SubHeading>
                <p>{t('legal.imprint.copyrightText')}</p>
              </div>
            </div>
          </LegalSection>
        </div>
      )}
    </LegalShell>
  )
}

function Block({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl bg-surface-sunken p-6 ring-1 ring-line sm:p-7">
      <span aria-hidden className="grid size-11 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-card)]">
        {icon}
      </span>
      <h2 className="mt-5 font-sans text-xs font-bold uppercase tracking-[0.18em] text-ink-muted">{title}</h2>
      <div className="mt-2 space-y-1 leading-relaxed text-ink/80">{children}</div>
    </div>
  )
}
