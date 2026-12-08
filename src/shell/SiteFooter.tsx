import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { SocialLinkView } from '@/server/content'
import { Logo } from '@/ui/Logo'
import { overlineClass } from '@/ui/page'
import { CookieSettingsLink } from './CookieConsent'
import type { NavModel } from './navigation'
import { PaymentMarks } from './PaymentMarks'

const colLink =
  'group/link inline-flex items-center gap-0 py-0.5 text-[0.95rem] text-ink-muted no-underline transition-colors duration-300 hover:text-ink'
/** A short gold dash that slides in before a link on hover. */
const dash = 'h-px w-0 bg-[var(--aura-1)] transition-all duration-300 ease-out group-hover/link:mr-2.5 group-hover/link:w-4'

function ColumnTitle({ children }: { children: string }) {
  return (
    <p className={`${overlineClass} flex items-center gap-3 text-accent`}>
      <span aria-hidden className="h-px w-6 bg-[linear-gradient(90deg,var(--aura-1),transparent)]" />
      {children}
    </p>
  )
}

/**
 * Footer (Noir & Or): four columns on the black canvas, opened by a foil hairline.
 * 1 the site — logo, the tagline, the social profiles as outlined chips; 2–3 the link
 * columns (every page is at most two clicks away via the HTML site map); 4 legal.
 * The accepted payment methods sit in column 1 under the social profiles. Below: the legal row.
 */
export function SiteFooter({ nav, social }: { nav: NavModel; social: SocialLinkView[] }) {
  return (
    <footer className="relative isolate mt-24 overflow-hidden">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--aura-2)_30%,var(--aura-1)_50%,var(--aura-2)_70%,transparent)] opacity-60" />
      <div aria-hidden className="aurora pointer-events-none absolute inset-x-0 -bottom-40 -z-10 h-[30rem] opacity-50 blur-3xl" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid gap-x-8 gap-y-12 py-14 sm:grid-cols-2 sm:py-20 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-x-12">
          {/* 1 · The site */}
          <div className="sm:col-span-2 lg:col-span-1 lg:pr-8">
            <Link href={nav.home} className="inline-block no-underline" aria-label="4mytarot.com">
              <Logo className="h-9" />
            </Link>
            <p className="mt-6 max-w-sm text-[0.98rem] leading-relaxed text-ink-muted">{nav.labels.tagline}</p>
            {social.length ? (
              <ul aria-label="Social" className="mt-7 flex flex-wrap gap-2">
                {social.map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.url}
                      rel="noopener me"
                      target="_blank"
                      className="group/chip inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-[0.9rem] capitalize text-ink no-underline ring-1 ring-inset ring-line transition duration-300 hover:bg-accent hover:text-accent-ink hover:ring-accent"
                    >
                      {s.platform}
                      <ArrowUpRight className="size-3.5 opacity-60 transition-transform duration-300 group-hover/chip:-translate-y-0.5 group-hover/chip:translate-x-0.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            {/* Accepted payment methods, under the social profiles. */}
            <div className="mt-7">
              {/* Same size as the tagline above. */}
              <p className="text-[0.98rem] leading-relaxed text-ink-muted">{nav.labels.payments}</p>
              <PaymentMarks label={nav.labels.payments} className="mt-3" />
            </div>
          </div>

          {/* 2–3 · Link columns */}
          {nav.footer.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <ColumnTitle>{col.title}</ColumnTitle>
              <ul className="mt-6 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={colLink}>
                      <span aria-hidden className={dash} />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* 4 · Legal */}
          <nav aria-label={nav.labels.legal}>
            <ColumnTitle>{nav.labels.legal}</ColumnTitle>
            <ul className="mt-6 space-y-2">
              {nav.legal.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={colLink}>
                    <span aria-hidden className={dash} />
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="py-0.5 [&_button]:text-[0.95rem] [&_button]:text-ink-muted hover:[&_button]:text-ink">
                <CookieSettingsLink label={nav.labels.cookieSettings} />
              </li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-line py-6 text-[0.82rem] text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{nav.labels.copyright}</p>
          <p>
            {nav.labels.noAdvice} · {nav.labels.madeIn}
          </p>
        </div>
      </div>
    </footer>
  )
}
