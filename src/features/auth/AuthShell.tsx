import type { ReactNode } from 'react'
import { OrbitArt, StarGlyph } from '@/ui/decor'
import { CardArt, CardFan } from '@/ui/page'
import { Container } from '@/ui/primitives'

/**
 * Split sign-in frame (page kit, docs/DESIGN.md): one rounded panel in the column. On lg+
 * the left half is an ink stage with an ultraviolet glow, orbit lines, a fan of three real
 * cards (Star, Moon, Sun) and the welcome line; the right half holds the form. On phones a
 * slim ink strip with three small cards and the welcome line sits on top of the form.
 * All art is decorative (aria-hidden); the page's h1 lives in the route.
 */
export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative isolate overflow-x-clip">
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-40 -top-32 -z-10 h-[36rem] opacity-70 blur-3xl" />
      <Container className="py-6 sm:py-12">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-float)] ring-1 ring-line lg:grid-cols-[1.02fr_1fr]">
          {/* Desktop stage */}
          <div
            aria-hidden
            className="relative isolate hidden min-h-[620px] flex-col justify-between overflow-hidden bg-ink-950 p-10 text-white dark:bg-ink-900 lg:flex"
          >
            <div className="absolute -left-24 -top-32 -z-10 size-[30rem] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.6),transparent)] blur-2xl" />
            <div className="absolute -bottom-40 -right-24 -z-10 size-[26rem] rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_65%/0.28),transparent)] blur-2xl" />
            <div className="lumen-aurora absolute inset-0 -z-10 opacity-20 blur-2xl" />
            <OrbitArt bare rings={5} className="absolute -right-48 top-1/2 -z-10 w-[44rem] -translate-y-1/2 text-white/[0.08]" />
            <StarGlyph className="size-7 text-ember-300" />
            <CardFan ids={[10, 18, 19]} className="my-6 max-w-[24rem]" />
            <div>
              <span className="mb-5 block h-1 w-12 rounded-full bg-[linear-gradient(90deg,var(--color-ember-300),var(--color-sun-300))]" />
              <p className="max-w-sm hyphens-auto font-serif text-[2.4rem] font-[450] leading-[1.04] tracking-[-0.02em] text-white">{title}</p>
            </div>
          </div>

          {/* Phone strip */}
          <div aria-hidden className="relative isolate flex items-center gap-5 overflow-hidden bg-ink-950 px-6 py-6 text-white dark:bg-ink-900 lg:hidden">
            <div className="absolute -left-16 -top-24 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)] blur-2xl" />
            <OrbitArt bare rings={3} className="absolute -right-24 top-1/2 -z-10 w-80 -translate-y-1/2 text-white/[0.08]" />
            <span className="flex w-24 shrink-0 justify-center">
              <span className="w-[34%] translate-x-2 translate-y-1 -rotate-[10deg]">
                <CardArt cardId={10} sizes="40px" eager className="rounded-md ring-white/15" />
              </span>
              <span className="relative z-10 w-[38%]">
                <CardArt cardId={18} sizes="44px" eager className="rounded-md ring-white/20" />
              </span>
              <span className="w-[34%] -translate-x-2 translate-y-1 rotate-[10deg]">
                <CardArt cardId={19} sizes="40px" eager className="rounded-md ring-white/15" />
              </span>
            </span>
            <p className="min-w-0 hyphens-auto font-serif text-[1.45rem] font-[450] leading-[1.08] tracking-[-0.015em] text-white">{title}</p>
          </div>

          <div className="flex flex-col justify-center px-5 py-8 sm:p-10 lg:p-12">{children}</div>
        </div>
      </Container>
    </div>
  )
}
