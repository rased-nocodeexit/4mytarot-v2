/** Advertising notice (v1 WerbeDisclaimer): static v1 text, no CMS. */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AlertTriangle, CheckCircle2, Clock, FileText, Globe, Heart, Info, Scale, Users, type LucideIcon } from 'lucide-react'
import { IconTile, TONE_TEXT, type Tone } from '@/features/marketing/ui'
import { fallbackAsOf, LegalSection, LegalShell } from '@/features/legal/LegalShell'
import { metadataFromKeys } from '@/features/legal/server'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'

type Props = PageProps<'/[lang]/advertising-disclaimer'>

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFromKeys(await locale(props), { key: 'adsDisclaimer' }, 'adsDisclaimer')
}

const POINTS = [
  { key: 'entertainment', Icon: Heart, tone: 'ember' },
  { key: 'noAdvice', Icon: AlertTriangle, tone: 'warning' },
  { key: 'noPredictions', Icon: Scale, tone: 'accent' },
  { key: 'ageRestriction', Icon: Users, tone: 'sun' },
] as const satisfies readonly { key: string; Icon: LucideIcon; tone: Tone }[]

const COMPLIANCE = ['gdpr', 'chDsg', 'cookies', 'age', 'transparent', 'imprint'] as const

export default async function AdsDisclaimerPage(props: Props) {
  const lang = await locale(props)
  const { t } = await getTranslator(lang)
  const a = (key: string) => t(`adsDisclaimer.${key}`)

  return (
    <LegalShell
      locale={lang}
      route={{ key: 'adsDisclaimer' }}
      crumb={t('footer.adsDisclaimer')}
      title={a('title')}
      eyebrow={a('badge')}
      intro={a('subtitle')}
      description={t('adsDisclaimer.meta.description')}
      asOf={await fallbackAsOf(lang)}
      toc={['mainDisclaimer', ...POINTS.map((p) => p.key), 'compliance', 'service', 'contact'].map((key) => ({ id: `ads-${key}`, title: a(`${key}.title`) }))}
    >
      <div className="space-y-6">
        <LegalSection tone="accent" icon={<Info className="size-5" />} id="ads-mainDisclaimer" title={a('mainDisclaimer.title')}>
          <p className="text-lg text-ink">{a('mainDisclaimer.text')}</p>
        </LegalSection>

        <div className="grid gap-4 md:grid-cols-2">
          {POINTS.map(({ key, Icon, tone }) => (
            <section key={key} id={`ads-${key}`} className="scroll-mt-28 rounded-3xl bg-surface-sunken p-6 ring-1 ring-line sm:p-7">
              <IconTile icon={Icon} tone={tone} />
              <h2 className="mt-5 text-[1.4rem] font-[450] tracking-[-0.01em] text-ink">{a(`${key}.title`)}</h2>
              <p className="mt-3 leading-relaxed text-ink-muted">{a(`${key}.text`)}</p>
            </section>
          ))}
        </div>

        <LegalSection icon={<FileText className="size-5" />} id="ads-compliance" title={a('compliance.title')}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {COMPLIANCE.map((key) => (
              <li key={key} className="flex min-h-12 items-center gap-3 rounded-2xl bg-surface-sunken px-4 py-2 ring-1 ring-line">
                <CheckCircle2 className={`size-5 shrink-0 ${TONE_TEXT.success}`} aria-hidden />
                <span className="text-ink">{a(`compliance.${key}`)}</span>
              </li>
            ))}
          </ul>
        </LegalSection>

        <LegalSection icon={<Globe className="size-5" />} id="ads-service" title={a('service.title')}>
          <p>{a('service.description')}</p>
          <ul className="space-y-2">
            {[1, 2, 3].map((i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <span>{a(`service.item${i}`)}</span>
              </li>
            ))}
          </ul>
        </LegalSection>

        <LegalSection tone="accent" icon={<Clock className="size-5" />} id="ads-contact" title={a('contact.title')}>
          <div className="space-y-2">
            <p>
              <strong className="text-ink">{a('contact.company')}:</strong> Aare Beratung
            </p>
            <p>
              <strong className="text-ink">{a('contact.address')}:</strong> Sägeweg 9, 2545 Selzach, {a('contact.country')}
            </p>
            <p>
              <strong className="text-ink">{a('contact.responsible')}:</strong> Andrea Brotschi
            </p>
            <p>
              <strong className="text-ink">{a('contact.website')}:</strong> 4mytarot.com
            </p>
          </div>
        </LegalSection>
      </div>
    </LegalShell>
  )
}
