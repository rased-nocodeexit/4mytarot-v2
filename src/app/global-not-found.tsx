import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslator } from '@/i18n/server'
import { LOCALES } from '@/routes/locales'
import { href } from '@/routes/registry'
import { NotFoundContent } from '@/shell/NotFoundContent.client'
import { themeInitScript } from '@/shell/ThemeToggle'
import { fontVariables } from '@/ui/fonts'
import './globals.css'

/** The <title> comes from NotFoundContent (it follows the language of the URL). */
export const metadata: Metadata = {
  robots: { index: false, follow: true },
}

const LANGUAGES = [
  { href: '/de/', lang: 'de', label: 'Deutsch' },
  { href: '/en/', lang: 'en', label: 'English' },
  { href: '/es/', lang: 'es', label: 'Español' },
  { href: '/it/', lang: 'it', label: 'Italiano' },
  { href: '/fr/', lang: 'fr', label: 'Français' },
  { href: '/tr/', lang: 'tr', label: 'Türkçe' },
]

/**
 * Served with status 404 for every URL the route registry does not know.
 * German first (primary market), with the other languages' homes linked.
 * Lumen: aurora + dot grid (CSS only), a giant gradient numeral, the stored theme applies.
 *
 * v1's 404 was shown in the language of the URL (/en/…, /fr/…). This file is one static
 * document for every unknown URL, so the texts of all six languages (v1 `notFound.*`) are
 * passed to a small client part that switches after mount when the path starts with another
 * language (src/shell/NotFoundContent.client).
 */
export default async function GlobalNotFound() {
  const texts = Object.fromEntries(
    await Promise.all(
      LOCALES.map(async (locale) => {
        const { t } = await getTranslator(locale)
        // A missing card article (v1 CardMeaningArticle): v1's sentence and the way back to the guide.
        const article = {
          prefix: href(locale, { key: 'cardArticle', slug: 'x' }).slice(0, -2),
          text: t('cardArticle.notFound'),
          back: t('guide.backToGuide'),
          href: href(locale, { key: 'guide' }),
        }
        return [locale, { title: t('notFound.subtitle'), text: t('notFound.description'), home: t('notFound.backHome'), article }] as const
      }),
    ),
  )
  // The numeral (v1 notFound.title) reads "404" in every language.
  const numeral = (await getTranslator('de')).t('notFound.title')
  return (
    <html lang="de" data-theme="dark" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="relative isolate grid min-h-dvh place-items-center overflow-x-hidden bg-surface px-4 py-16 antialiased">
        <div aria-hidden className="lumen-aurora pointer-events-none fixed -inset-x-40 -top-40 h-[40rem] -z-10 opacity-75 blur-2xl" />
        <div aria-hidden className="lumen-dots pointer-events-none fixed inset-x-0 top-0 -z-10 mx-auto h-[28rem] max-w-4xl" />
        <main className="w-full max-w-xl text-center">
          <p
            className="lumen-gradient-text font-serif text-[8.5rem] leading-[0.9] tracking-[-0.06em] [font-variation-settings:'opsz'_144,'SOFT'_100] sm:text-[12rem]"
          >
            {numeral}
          </p>
          <NotFoundContent texts={texts} fallback="de" />
          <nav aria-label="Other languages" className="mt-12">
            <ul className="inline-flex flex-wrap justify-center gap-1 rounded-3xl bg-surface-sunken p-1.5 ring-1 ring-line sm:rounded-full">
              {LANGUAGES.map((l) => (
                <li key={l.lang}>
                  <Link
                    href={l.href}
                    hrefLang={l.lang}
                    className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-ink-muted no-underline transition hover:bg-surface-raised hover:text-ink hover:shadow-[var(--shadow-card)]"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </main>
      </body>
    </html>
  )
}
