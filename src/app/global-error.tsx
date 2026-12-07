'use client'

import { fontVariables } from '@/ui/fonts'
import { buttonClass } from '@/ui/primitives'
import './globals.css'

/**
 * Last-resort error page when a root layout itself fails (no layout, no translations).
 * German like the global 404. Brings its own stylesheet and fonts so it renders in Lumen
 * (aurora + dot grid in CSS, raised card, the two actions); light theme only, as the
 * theme script lives in the layout that failed.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="de" data-theme="dark" className={fontVariables}>
      <body className="relative isolate grid min-h-dvh place-items-center overflow-x-hidden bg-surface px-4 py-16 text-ink antialiased">
        <div aria-hidden className="lumen-aurora pointer-events-none fixed -inset-x-40 -top-40 h-[40rem] -z-10 opacity-75 blur-2xl" />
        <div aria-hidden className="lumen-dots pointer-events-none fixed inset-x-0 top-0 -z-10 mx-auto h-[28rem] max-w-4xl" />
        <main className="w-full max-w-lg rounded-3xl bg-surface-raised/90 p-7 text-center shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl sm:p-12">
          <span aria-hidden className="mx-auto grid size-16 place-items-center rounded-3xl bg-[hsl(4_90%_95%)] text-[hsl(4_70%_42%)]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-7">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
              <path d="M12 9v4M12 17h.01" />
            </svg>
          </span>
          <h1 className="mt-7 text-[2.2rem] leading-[1.06] sm:text-5xl">Etwas ist schiefgelaufen</h1>
          <p className="mx-auto mt-4 max-w-sm text-lg leading-relaxed text-ink-muted">Bitte versuche es erneut oder kehre zur Startseite zurück.</p>
          <p className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={reset} className={buttonClass('secondary', 'lg')}>
              Erneut versuchen
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the app shell is broken here; force a full load */}
            <a href="/de/" className={buttonClass('primary', 'lg')}>
              Zur Startseite
            </a>
          </p>
        </main>
      </body>
    </html>
  )
}
