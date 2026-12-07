import type { Metadata, Viewport } from 'next'
import { themeInitScript } from '@/shell/ThemeToggle'
import { fontVariables } from '@/ui/fonts'
import '../globals.css'

/**
 * Root layout of the admin CMS (its own <html>, separate from the public [lang] tree:
 * no public header/footer, no consent banner, no analytics). Never indexed.
 */
export const metadata: Metadata = {
  title: { default: 'Admin · 4mytarot', template: '%s · Admin · 4mytarot' },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  icons: { icon: [{ url: '/favicon.ico', sizes: 'any' }] },
}

export const viewport: Viewport = {
  themeColor: '#060605',
  colorScheme: 'light dark',
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" data-theme="dark" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="admin-theme app-sans min-h-dvh bg-surface text-sm text-ink antialiased">{children}</body>
    </html>
  )
}
