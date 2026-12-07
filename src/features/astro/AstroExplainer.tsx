/**
 * v1 PageExplainer: the long-form explainer below a tool page's own content, from Git
 * (content/pages/<lang>/<page>.md). The front-matter `title` is the section heading.
 * Renders nothing when the language has no file, exactly like v1. Place it inside the
 * page's <Container>. One raised page-kit panel; with `aside` a sticky side column on desktop
 * (decorative art or a short facts card) gives the long text structure.
 */
import type { ReactNode } from 'react'
import type { Locale } from '@/routes/locales'
import { readLongform } from '@/server/markdown'
import { cn } from '@/ui/cn'
import { h2Class, overlineClass, panelClass } from '@/ui/page'
import { Prose } from '@/ui/primitives'

export async function AstroExplainer({ locale, page, id = 'explainer', eyebrow, aside }: { locale: Locale; page: string; id?: string; eyebrow?: ReactNode; aside?: ReactNode }) {
  const data = await readLongform('pages', locale, page)
  if (!data) return null
  return (
    <section id={id} aria-labelledby={data.meta.title ? `${id}-title` : undefined} className="scroll-mt-24 py-10 sm:py-14">
      <div className={cn('relative isolate overflow-hidden px-5 py-10 sm:px-10 sm:py-14 lg:px-14', panelClass)}>
        <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-48 -top-48 -z-10 h-96 w-[40rem] opacity-40 blur-3xl" />
        <div className={cn(aside && 'lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-14')}>
          <div className="min-w-0">
            {eyebrow ? (
              <p className={cn(overlineClass, 'mb-4 inline-flex items-center gap-2 text-accent before:size-1.5 before:rounded-full before:bg-highlight')}>{eyebrow}</p>
            ) : (
              <span aria-hidden className="mb-6 block h-1 w-12 rounded-full bg-[linear-gradient(90deg,var(--color-uv-500),var(--color-ember-500))]" />
            )}
            {data.meta.title ? (
              <h2 id={`${id}-title`} className={cn(h2Class, 'mb-8 max-w-3xl')}>
                {data.meta.title}
              </h2>
            ) : null}
            <Prose html={data.html} className="[&_h2:first-child]:mt-0" />
          </div>
          {aside ? <aside className="hidden lg:block">{<div className="sticky top-28">{aside}</div>}</aside> : null}
        </div>
      </div>
    </section>
  )
}
