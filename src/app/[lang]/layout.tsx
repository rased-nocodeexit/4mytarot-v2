import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { AdTags } from '@/features/adtags/AdTags'
import { AffiliateCapture } from '@/features/affiliate/AffiliateCapture'
import { I18nProvider } from '@/i18n/client'
import { pickMessages } from '@/i18n/server'
import { LOCALES, isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { SITE_URL } from '@/seo/site'
import { Analytics } from '@/shell/Analytics'
import { OpenAIPixelMount } from '@/features/ads/openai/OpenAIPixelMount'
import { CONSENT_INIT_SCRIPT } from '@/shell/consent'
import { CookieConsent } from '@/shell/CookieConsent'
import { themeInitScript } from '@/shell/ThemeToggle'
import { VisitTracker } from '@/shell/VisitTracker'
import { DialogHost } from '@/ui/dialog/DialogHost.client'
import { fontVariables } from '@/ui/fonts'
import '../globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: '4mytarot',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-touch-icon.png',
  },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#060605',
  colorScheme: 'light dark',
}

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const messages = await pickMessages(lang, ['cookies.', 'common.', 'errorBoundary.', 'checkout.errorTitle', 'dialog.'])

  return (
    <html lang={lang} data-theme="dark" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* No stored cookie choice yet → show the server-rendered consent banner from the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-surface antialiased has-[[data-cosmos]]:bg-transparent">
        {/* Admin-managed ad/tracking tags: injected client-side only after marketing consent. */}
        <AdTags placement="head" />
        <AdTags placement="body_start" />
        <I18nProvider locale={lang} messages={messages}>
          {children}
          <CookieConsent privacyHref={href(lang, { key: 'privacy' })} />
          <DialogHost />
        </I18nProvider>
        <Analytics />
        <OpenAIPixelMount />
        <VisitTracker />
        <AffiliateCapture />
        <AdTags placement="body_end" />
      </body>
    </html>
  )
}
