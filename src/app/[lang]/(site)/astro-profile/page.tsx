/**
 * Astro profile (v1 pages/AstroProfile.tsx): birth data → Sun, Moon and Ascendant,
 * element balance, Sun–Moon synergy and the premium AI personality analysis.
 *
 * Private like in v1 (signed-in users only, noindex, not in the sitemap): the server
 * renders the heading, intro and related links; the island redirects anonymous visitors
 * to the login page and does everything else after hydration.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BookOpen, Moon, Sun } from 'lucide-react'
import { AstroProfileIsland } from '@/features/astro/profile/AstroProfile.client'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { privateMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardFan, PageHeader, PageSection } from '@/ui/page'
import { Container, LinkGrid } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

const ZODIAC_KEYS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces']

/** Strings the island and the PDF generator read. */
const MESSAGE_PREFIXES = [
  'astroProfile.',
  'astroChart.',
  'astroSynergy.',
  'moonSignsPage.element.',
  'element.',
  'profile.saveChanges',
  'common.error',
  ...ZODIAC_KEYS.map((k) => `zodiac.${k}`),
]

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  // privateMetadata() appends the brand itself.
  return {
    ...privateMetadata(t('astroProfile.meta.title').replace(/\s*[|–-]\s*4mytarot(\.com)?\s*$/i, '')),
    description: t('astroProfile.meta.description'),
  }
}

export default async function AstroProfilePage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, messages] = await Promise.all([getTranslator(locale), pickMessages(locale, MESSAGE_PREFIXES)])
  const self = href(locale, { key: 'astroProfile' })

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astroProfile'), href: self },
        ]}
      />

      <PageHeader
        eyebrow={
          <>
            <Sun className="size-3.5" aria-hidden />
            {t('nav.astroProfile')}
            <Moon className="size-3.5" aria-hidden />
          </>
        }
        title={t('astroChart.title')}
        intro={<p>{t('astroChart.subtitle')}</p>}
        art={<CardFan ids={[19, 18, 10]} />}
        artOnMobile={false}
      />

      <I18nProvider locale={locale} messages={messages}>
        <AstroProfileIsland
          links={{
            self,
            login: href(locale, { key: 'login' }),
            prices: href(locale, { key: 'prices' }),
            moonSigns: href(locale, { key: 'moonSigns' }),
          }}
        />
      </I18nProvider>

      <PageSection title={t('nav.astrology')} id="astro-links">
        <LinkGrid
          items={[
            { href: href(locale, { key: 'moonSigns' }), title: t('nav.moonSigns'), icon: <Moon className="size-5" aria-hidden /> },
            { href: href(locale, { key: 'westernSigns' }), title: t('nav.astrology.allZodiacSigns'), icon: <Sun className="size-5" aria-hidden /> },
            { href: href(locale, { key: 'horoscopesOverview' }), title: t('nav.astrology.horoscopesOverview'), icon: <BookOpen className="size-5" aria-hidden /> },
          ]}
        />
      </PageSection>
    </Container>
  )
}
