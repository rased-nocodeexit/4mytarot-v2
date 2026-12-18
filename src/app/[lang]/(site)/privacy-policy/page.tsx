/**
 * Privacy policy: the complete text in the code — the v1 sections (translation tables,
 * legal.privacy.*) plus the parts added in Dec 2026 (src/features/legal/privacy: address, legal
 * bases, service providers incl. Google Analytics via GTM and the OpenAI pixel / Conversions API,
 * cookie categories, transfers, retention, complaint right). A CMS text "privacy/content" wins only
 * when it was saved in the admin after LEGAL_TEXTS_MODIFIED. Section numbers are counted here, so
 * the stored titles' own numbers are ignored.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Archive, Cookie, Database, Globe, RefreshCw, Scale, Share2, User, UserCheck } from 'lucide-react'
import { Bullets, CmsPanel, fallbackAsOf, LegalSection, LegalShell, SubHeading } from '@/features/legal/LegalShell'
import { LEGAL_TEXTS_MODIFIED, cmsHtml, metadataFromKeys } from '@/features/legal/server'
import { ACCOUNT_DELETION } from '@/features/legal/accountDeletion'
import { PRIVACY_EXTRA } from '@/features/legal/privacy'
import { asOfLine, withToc } from '@/features/legal/toc'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'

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

/** "4. Weitergabe an Dritte" / "4.1 Dienstleister" → the text without its number. */
const unnumbered = (title: string) => title.replace(/^\s*\d+(?:\.\d+)*\.?\s+/, '')

export default async function PrivacyPage(props: Props) {
  const lang = await locale(props)
  const [{ t }, raw] = await Promise.all([getTranslator(lang), cmsHtml('privacy', lang, 'content', LEGAL_TEXTS_MODIFIED)])
  const cms = raw ? withToc(raw) : null
  const html = cms?.html
  const x = PRIVACY_EXTRA[lang]
  const items = (prefix: string, n: number) => range(n).map((i) => t(`legal.privacy.${prefix}_item${i}`))
  const key = (k: string) => unnumbered(t(`legal.privacy.${k}`))
  /** The sections in their order; ids and numbers follow it. */
  const titles = [
    key('section1'),
    key('section2'),
    key('section3'),
    x.legalBases.title,
    key('section4'),
    key('section5'),
    x.transfers.title,
    x.retention.title,
    key('section6'),
    key('section7'),
    key('section8'),
  ]
  const sections = titles.map((title, i) => ({ id: `section-${i + 1}`, title: `${i + 1}. ${title}` }))
  const s = (n: number) => sections[n - 1]
  // How to delete the account (the page Google Play requires), shown with the rights in both versions.
  const deletion = ACCOUNT_DELETION[lang]
  const [hintBefore, hintAfter] = deletion.privacyHint.split('{link}')
  const deletionHint = (
    <p>
      {hintBefore}
      <Link href={href(lang, { key: 'accountDeletion' })}>{deletion.title}</Link>
      {hintAfter}
    </p>
  )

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
        <div className="space-y-6">
          <CmsPanel html={html} />
          <div className="text-[1.02rem] leading-[1.8] text-ink/80 [&_a]:font-semibold [&_a]:text-link">{deletionHint}</div>
        </div>
      ) : (
        <div className="space-y-6">
          <LegalSection tone="accent" icon={<User className="size-5" />} id={s(1).id} title={s(1).title}>
            <div className="space-y-1">
              <p className="font-medium text-ink">4mytarot.com</p>
              <p>Aare Beratung</p>
              <address className="not-italic">
                {x.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <p>
                {t('legal.privacy.emailLabel')}{' '}
                <a href="mailto:datenschutz@4mytarot.com" className="text-accent">
                  datenschutz@4mytarot.com
                </a>
              </p>
            </div>
          </LegalSection>

          <LegalSection icon={<Database className="size-5" />} id={s(2).id} title={s(2).title}>
            <div className="space-y-6">
              <div className="space-y-3">
                <SubHeading>2.1 {key('section2_1')}</SubHeading>
                <p>{t('legal.privacy.section2_1_intro')}</p>
                <Bullets items={items('section2_1', 5)} />
                <p>{t('legal.privacy.section2_1_outro')}</p>
              </div>
              <div className="space-y-3">
                <SubHeading>2.2 {key('section2_2')}</SubHeading>
                <p>{t('legal.privacy.section2_2_intro')}</p>
                <Bullets items={[...items('section2_2', 3), ...x.enteredItems]} />
                <p>{t('legal.privacy.section2_2_outro')}</p>
              </div>
            </div>
          </LegalSection>

          <LegalSection tone="ok" icon={<UserCheck className="size-5" />} id={s(3).id} title={s(3).title}>
            <Bullets items={items('section3', 5)} />
          </LegalSection>

          <LegalSection icon={<Scale className="size-5" />} id={s(4).id} title={s(4).title}>
            <p>{x.legalBases.intro}</p>
            <Bullets items={[...x.legalBases.items]} />
            <p>{x.legalBases.swiss}</p>
          </LegalSection>

          <LegalSection icon={<Share2 className="size-5" />} id={s(5).id} title={s(5).title}>
            <p>{t('legal.privacy.section4_intro')}</p>
            <Bullets items={items('section4', 3)} />
            <div className="space-y-3 pt-2">
              <SubHeading>5.1 {key('section4_1')}</SubHeading>
              <p>{t('legal.privacy.section4_1_intro')}</p>
              <dl className="space-y-4">
                {x.providers.map((provider) => (
                  <div key={provider.name}>
                    <dt className="font-medium text-ink">{provider.name}</dt>
                    <dd className="mt-1">{provider.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </LegalSection>

          <LegalSection icon={<Cookie className="size-5" />} id={s(6).id} title={s(6).title}>
            <p>{t('legal.privacy.section5_text1')}</p>
            <div className="space-y-3">
              <SubHeading>6.1 {x.cookies.categoriesTitle}</SubHeading>
              <dl className="space-y-4">
                {x.cookies.categories.map((category) => (
                  <div key={category.name}>
                    <dt className="font-medium text-ink">{category.name}</dt>
                    <dd className="mt-1">{category.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p>{x.cookies.consentText}</p>
            <p>{t('legal.privacy.section5_text2')}</p>
          </LegalSection>

          <LegalSection icon={<Globe className="size-5" />} id={s(7).id} title={s(7).title}>
            <p>{x.transfers.text}</p>
          </LegalSection>

          <LegalSection icon={<Archive className="size-5" />} id={s(8).id} title={s(8).title}>
            <Bullets items={[...x.retention.items]} />
          </LegalSection>

          <LegalSection icon={<Database className="size-5" />} id={s(9).id} title={s(9).title}>
            <p>{t('legal.privacy.section6_intro')}</p>
            <Bullets items={[...items('section6', 6), x.complaintRight]} />
            <p>{t('legal.privacy.section6_outro')}</p>
            {deletionHint}
          </LegalSection>

          <div className="grid gap-6 md:grid-cols-2">
            <LegalSection headingSize="md" icon={<User className="size-5" />} id={s(10).id} title={s(10).title}>
              <p className="text-sm">{t('legal.privacy.section7_text')}</p>
            </LegalSection>
            <LegalSection headingSize="md" icon={<RefreshCw className="size-5" />} id={s(11).id} title={s(11).title}>
              <p className="text-sm">{t('legal.privacy.section8_text')}</p>
            </LegalSection>
          </div>
        </div>
      )}
    </LegalShell>
  )
}
