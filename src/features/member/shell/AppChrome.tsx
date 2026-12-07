/**
 * Chrome of the logged-in app (member area + partner portal): a quiet top bar on the page's
 * paper (same recipe as the public header, so the product reads as one site), the page frame
 * (sidebar column + content) and a one-line app footer.
 * Server components; only the theme toggle and language switcher are client islands.
 */
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Locale } from '@/routes/locales'
import { CookieSettingsLink } from '@/shell/CookieConsent'
import { LanguageSwitcher } from '@/shell/LanguageSwitcher'
import type { NavModel } from '@/shell/navigation'
import { ThemeToggle } from '@/shell/ThemeToggle'
import { cn } from '@/ui/cn'
import { Logo } from '@/ui/Logo'

/** Shared column of the app: bar, sidebar + content and footer line up on both edges. */
export const appColumn = 'mx-auto w-full max-w-[84rem] px-5 sm:px-8'

export function AppBar({
  locale,
  nav,
  area,
  crumb,
  actions,
}: {
  locale: Locale
  nav: NavModel
  /** Area label next to the logo (e.g. "Mein Bereich" → dashboard). */
  area: { label: string; href: string; icon: LucideIcon }
  /** Optional breadcrumb after the area label (partner portal). */
  crumb?: ReactNode
  /** Extra controls on the right (CTA, account chip). */
  actions?: ReactNode
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/70 backdrop-blur-xl">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-surface"
      >
        {nav.labels.skip}
      </a>
      <div className={cn(appColumn, 'flex h-16 items-center gap-4')}>
        <Link href={nav.home} className="flex shrink-0 items-center no-underline" aria-label="4mytarot.com">
          <Logo eager className="h-8" />
        </Link>
        <span aria-hidden className="hidden h-5 w-px bg-line md:block" />
        <div className="hidden min-w-0 items-center gap-3 text-[0.9rem] md:flex">
          <Link href={area.href} className="shrink-0 font-medium text-ink no-underline transition-colors hover:text-ink-muted">
            {area.label}
          </Link>
          {crumb ? <div className="min-w-0 text-ink-muted">{crumb}</div> : null}
        </div>
        <div className="ml-auto flex items-center gap-0.5">
          <LanguageSwitcher locale={locale} label={nav.labels.language} />
          <ThemeToggle
            label={nav.labels.themeToggle}
            options={{
              light: nav.labels.themeLight,
              dark: nav.labels.themeDark,
              system: nav.labels.themeSystem,
              lightEnabled: nav.labels.themeLightEnabled,
              darkEnabled: nav.labels.themeDarkEnabled,
              systemEnabled: nav.labels.themeSystemEnabled,
            }}
          />
          {actions}
        </div>
      </div>
    </header>
  )
}

/** One-line footer of the app: copyright, the main legal links, cookie settings. */
export function AppFooter({ nav, className }: { nav: NavModel; className?: string }) {
  const legal = nav.legal.slice(0, 3)
  const link = 'inline-flex min-h-11 items-center px-2 text-ink-muted no-underline transition-colors hover:text-ink'
  return (
    <footer className={cn('mt-16 border-t border-line pb-24 lg:pb-0', className)}>
      <div className={cn(appColumn, 'flex flex-col gap-2 py-4 text-[0.8rem] text-ink-muted lg:flex-row lg:items-center lg:justify-between')}>
        <p className="leading-relaxed">
          {nav.labels.copyright}
          <span className="hidden sm:inline"> · {nav.labels.noAdvice}</span>
        </p>
        <nav aria-label={nav.labels.legal}>
          <ul className="-mx-2 flex flex-wrap items-center gap-x-2">
            {legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="[&_button]:inline-flex [&_button]:min-h-11 [&_button]:items-center [&_button]:px-2 [&_button]:text-[0.8rem] [&_button]:text-ink-muted hover:[&_button]:text-ink">
              <CookieSettingsLink label={nav.labels.cookieSettings} />
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
