import { notFound } from 'next/navigation'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { getSocialLinks } from '@/server/content'
import { JsonLd, organization, website } from '@/seo/jsonld'
import { Cosmos } from '@/shell/Cosmos.client'
import { buildNavigation } from '@/shell/navigation'
import { SiteFooter } from '@/shell/SiteFooter'
import { ScrollToTopButton } from '@/shell/ScrollToTopButton'
import { SiteHeader } from '@/shell/SiteHeader'

/** Public website shell: header with mega-menus, main content, footer. */
export default async function SiteLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const [nav, social, { t }] = await Promise.all([buildNavigation(lang), getSocialLinks(), getTranslator(lang)])

  return (
    <>
      <Cosmos />
      <SiteHeader locale={lang} nav={nav} />
      <main id="main" className="min-h-[60vh] overflow-x-clip">
        {children}
      </main>
      <SiteFooter nav={nav} social={social} />
      <ScrollToTopButton label={t('scrollToTop.label')} />
      <JsonLd data={[organization(social.map((s) => s.url)), website(lang)]} />
    </>
  )
}
