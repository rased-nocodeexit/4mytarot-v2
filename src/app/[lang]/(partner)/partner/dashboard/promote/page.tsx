import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarClock, ExternalLink, Percent, Share2, Wand2, Megaphone } from 'lucide-react'
import { trackingLinkFor } from '@/features/affiliate/emails'
import { CopyField, CopySnippet } from '@/features/affiliate/portal/Copy.client'
import { loadPartnerPortal } from '@/features/affiliate/portal/data'
import { formatEur, partnerGateReason } from '@/features/affiliate/portal/format'
import { LinkBuilder, ShareTabs } from '@/features/affiliate/portal/Promote.client'
import { Panel, PartnerGate, PausedBanner, PortalHeader } from '@/features/affiliate/portal/ui'
import { buildEmbeds, buildPosts, discountPhrase, fillTemplate } from '@/features/affiliate/shareKit'
import { getTranslator } from '@/i18n/server'
import { LOCALES, isLocale } from '@/routes/locales'
import { href, type Route } from '@/routes/registry'
import { privateMetadata } from '@/seo/metadata'
import { Notice } from '@/features/member/ui'
import { SITE_URL } from '@/seo/site'
import { buttonClass } from '@/ui/primitives'

type Props = PageProps<'/[lang]/partner/dashboard/promote'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  return privateMetadata((await getTranslator(lang)).t('partner.promote.title'))
}

/** Landing pages worth sending an audience to, in the order they convert best (v1). */
const TARGETS: { key: string; route: Route; label: string }[] = [
  { key: 'home', route: { key: 'home' }, label: 'partner.promote.targetHome' },
  { key: 'prices', route: { key: 'prices' }, label: 'partner.promote.targetPrices' },
  { key: 'premium', route: { key: 'premium' }, label: 'partner.promote.targetPremium' },
  { key: 'dailyCard', route: { key: 'dailyCard' }, label: 'partner.promote.targetDailyCard' },
  { key: 'reading', route: { key: 'reading' }, label: 'partner.promote.targetReading' },
  { key: 'horoscopesOverview', route: { key: 'horoscopesOverview' }, label: 'partner.promote.targetHoroscopes' },
]

const TERMS = [
  { icon: Percent, title: 'partner.promote.termsRate', body: 'partner.promote.termsRateBody' },
  { icon: Wand2, title: 'partner.promote.termsWindow', body: 'partner.promote.termsWindowBody' },
  { icon: CalendarClock, title: 'partner.promote.termsPayout', body: 'partner.promote.termsPayoutBody' },
]

/** v1 PartnerPromote: code + link, share kit (embeds and posts), link builder, programme terms. */
export default async function PartnerPromotePage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const [{ t }, { data }] = await Promise.all([getTranslator(lang), loadPartnerPortal(lang)])
  const title = t('partner.promote.title')
  const description = t('partner.promote.subtitle')
  const gate = partnerGateReason(data.partner)
  if (gate) {
    return (
      <>
        <PortalHeader icon={Megaphone} title={title} description={description} />
        <PartnerGate reason={gate} t={t} />
      </>
    )
  }

  const code = data.partner!.discountCode!
  const personalLink = trackingLinkFor(SITE_URL, code)
  const discount = discountPhrase(
    { discountWith: t('partner.share.discountWith'), discountGeneric: t('partner.share.discountGeneric') },
    { percent: data.discountPercent, amountEur: data.discountAmount },
    (eur) => formatEur(Math.round(eur * 100), lang),
  )
  const context = {
    link: personalLink,
    code,
    discount,
    copy: {
      cta: t('partner.share.cta'),
      bannerHeadline: t('partner.share.bannerHeadline'),
      bannerSub: t('partner.share.bannerSub'),
      bannerCode: t('partner.share.bannerCode'),
      postShort: t('partner.share.postShort'),
      postLong: t('partner.share.postLong'),
      postBio: t('partner.share.postBio'),
    },
  }
  const embeds = buildEmbeds(context)
  const posts = buildPosts(context)
  const copy = { copyLabel: t('partner.promote.copy'), copiedLabel: t('partner.promote.copied') }
  const snippet = { ...copy, previewLabel: t('partner.share.preview') }
  // ?code= is captured on every path, so the language prefix only picks the page version.
  const links: Record<string, string> = {}
  for (const target of TARGETS) for (const l of LOCALES) links[`${target.key}:${l}`] = `${SITE_URL}${href(l, target.route)}?code=${encodeURIComponent(code)}`

  return (
    <>
      <PortalHeader
        icon={Megaphone}
        title={title}
        description={description}
        actions={
          <Link href={href(lang, { key: 'affiliateTerms' })} className={buttonClass('secondary', 'sm', 'h-11')}>
            <ExternalLink className="size-4" aria-hidden />
            {t('partner.promote.readTerms')}
          </Link>
        }
      />
      <PausedBanner status={data.partner?.status} t={t} />
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <CopyField label={t('partner.promote.yourCode')} value={code} icon="tag" hint={t('partner.promote.codeHint')} emphasis {...copy} />
          <CopyField label={t('partner.promote.yourLink')} value={personalLink} icon="link" hint={t('partner.promote.linkHint')} {...copy} />
        </div>
        <Notice status="info">{fillTemplate(t('partner.share.discountNote'), { discount })}</Notice>

        <Panel title={t('partner.share.title')} description={t('partner.share.subtitle')} icon={Share2}>
          <ShareTabs
            websiteLabel={t('partner.share.tabWebsite')}
            socialLabel={t('partner.share.tabSocial')}
            website={
              <>
                <p className="text-xs text-ink-muted">{t('partner.share.seoNote')}</p>
                <CopySnippet
                  title={t('partner.share.linkTitle')}
                  description={t('partner.share.linkDescription')}
                  value={embeds.textLink}
                  previewHtml={embeds.textLink}
                  {...snippet}
                />
                <CopySnippet
                  title={t('partner.share.buttonTitle')}
                  description={t('partner.share.buttonDescription')}
                  value={embeds.button}
                  previewHtml={embeds.button}
                  {...snippet}
                />
                <CopySnippet
                  title={t('partner.share.bannerTitle')}
                  description={t('partner.share.bannerDescription')}
                  value={embeds.banner}
                  previewHtml={embeds.banner}
                  {...snippet}
                />
              </>
            }
            social={
              <>
                <CopySnippet title={t('partner.share.postShortTitle')} description={t('partner.share.postShortDescription')} value={posts.short} {...snippet} />
                <CopySnippet title={t('partner.share.postLongTitle')} description={t('partner.share.postLongDescription')} value={posts.long} {...snippet} />
                <CopySnippet title={t('partner.share.postBioTitle')} description={t('partner.share.postBioDescription')} value={posts.bio} {...snippet} />
              </>
            }
          />
        </Panel>

        <Panel title={t('partner.promote.builderTitle')} description={t('partner.promote.builderDescription')} icon={Wand2}>
          <LinkBuilder
            targets={TARGETS.map((x) => ({ key: x.key, label: t(x.label) }))}
            languages={[...LOCALES]}
            links={links}
            defaultTarget="prices"
            defaultLanguage={lang}
            labels={{
              target: t('partner.promote.builderTarget'),
              language: t('partner.promote.builderLanguage'),
              result: t('partner.promote.builderResult'),
              copy: copy.copyLabel,
              copied: copy.copiedLabel,
            }}
          />
        </Panel>

        <section aria-labelledby="terms" className="space-y-4">
          <h2 id="terms" className="text-2xl text-ink sm:text-3xl">
            {t('partner.promote.termsTitle')}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {TERMS.map((term) => (
              <div
                key={term.title}
                className="space-y-3 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] motion-reduce:hover:translate-y-0 sm:p-6"
              >
                <span className="grid size-11 place-items-center rounded-2xl bg-accent-soft text-accent">
                  <term.icon className="size-5" aria-hidden />
                </span>
                <h3 className="text-xl text-ink">{t(term.title)}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{t(term.body)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
