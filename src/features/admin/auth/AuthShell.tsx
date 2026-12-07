import type { ReactNode } from 'react'
import { Logo } from '@/ui/Logo'

/** The Lumen four-point star (decorative). */
function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <path d="M16 3c.9 7.6 3.7 10.6 11.3 11.5-7.6.9-10.4 3.9-11.3 11.5-.9-7.6-3.7-10.6-11.3-11.5C12.3 13.6 15.1 10.6 16 3Z" fill="currentColor" />
    </svg>
  )
}

/**
 * Split-screen frame for the admin sign-in steps (login, 2FA): a deep ink brand panel with a
 * CSS-only card fan on large screens, the form on porcelain. Decoration is aria-hidden and
 * costs no request (the logo is the original brand image).
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative isolate grid min-h-dvh bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 opacity-60 blur-2xl lg:hidden" />

      <div className="relative m-3 hidden overflow-hidden rounded-3xl bg-ink-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -left-24 size-[34rem] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)] blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -bottom-40 size-[30rem] rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_65%/0.28),transparent)] blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(hsl(0_0%_100%/0.14)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] bg-[size:22px_22px]"
        />

        <div className="relative flex items-center gap-3">
          <Logo tone="light" eager className="h-9 w-auto" />
          <span className="rounded-md bg-white/10 px-2.5 py-1 text-[0.65rem] font-bold tracking-[0.16em] text-white/85 uppercase ring-1 ring-white/15">
            Admin
          </span>
        </div>

        {/* Card fan */}
        <div aria-hidden className="relative mx-auto my-10 h-80 w-full max-w-md">
          {[
            { r: '-rotate-[14deg]', x: '-translate-x-[62%]', o: 'opacity-70' },
            { r: 'rotate-[14deg]', x: '-translate-x-[38%]', o: 'opacity-70' },
            { r: 'rotate-0', x: '-translate-x-1/2', o: '' },
          ].map((c, i) => (
            <div
              key={i}
              className={`absolute top-1/2 left-1/2 h-72 w-44 origin-bottom -translate-y-1/2 ${c.x} ${c.r} ${c.o} rounded-3xl bg-[linear-gradient(150deg,var(--color-uv-400),var(--color-uv-700)_60%,var(--color-uv-900))] p-2.5 shadow-[0_30px_60px_-20px_hsl(42_80%_10%/0.8)] ring-1 ring-white/20`}
            >
              <div className="grid size-full place-items-center rounded-2xl ring-1 ring-white/25">
                <Star className={i === 2 ? 'size-16 text-white animate-float' : 'size-10 text-white/70'} />
              </div>
            </div>
          ))}
          <Star className="absolute top-2 right-6 size-5 text-sun-300" />
          <Star className="absolute bottom-6 left-4 size-3.5 text-ember-300" />
        </div>

        <div aria-hidden className="relative flex items-center gap-2 text-sm text-white/60">
          <span className="size-1.5 rounded-full bg-ember-400" />
          4mytarot.com
        </div>
      </div>

      <div className="relative isolate flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div
          aria-hidden
          className="admin-grid pointer-events-none absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_55%_50%_at_50%_50%,#000_5%,transparent_80%)]"
        />
        <div className="mb-8 lg:hidden">
          <Logo eager className="h-9 w-auto" />
        </div>
        {children}
      </div>
    </main>
  )
}
