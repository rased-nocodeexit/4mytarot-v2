/** Server pieces shared by the tarot landing pages (v1 TarotLegenOnline / TarotOnlineKostenlos / WhyUs). */
import { ArrowRight, Images } from 'lucide-react'
import { loadCards } from '@/features/cards/server'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { PageSection, h3Class } from '@/ui/page'
import { ButtonLink } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { FEATURED_CARDS } from './content'

/** "Card preview" band: five Major Arcana fanned in an arc (three on phones), link to the gallery. */
export async function CardPreview({ locale }: { locale: Locale }) {
  const [{ t }, cards] = await Promise.all([getTranslator(locale), loadCards(locale)])
  const fan = ['-rotate-[10deg] translate-y-7', '-rotate-[5deg] translate-y-2', '-translate-y-2', 'rotate-[5deg] translate-y-2', 'rotate-[10deg] translate-y-7']
  return (
    <PageSection
      id="card-preview"
      tone="tint"
      align="center"
      title={t('tarotOnline.cardPreview.title')}
      intro={t('tarotOnline.cardPreview.subtitle')}
      className="[&_h2]:text-balance"
    >
      <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-1/2 -z-10 h-80 w-[48rem] max-w-[200%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.25),transparent)] blur-2xl"
      />
      <ul className="mb-12 flex items-start justify-center">
        {FEATURED_CARDS.map((id, i) => (
          <li
            key={id}
            className={cn(
              '-mx-2 w-28 transition duration-500 hover:z-20 hover:-translate-y-3 motion-reduce:hover:translate-y-0 sm:-mx-3 md:w-36 lg:w-40',
              fan[i],
              i === 2 && 'z-10 scale-110',
              (i === 0 || i === 4) && 'hidden md:block',
            )}
          >
            <TarotCardImage
              cardId={id}
              alt={`${cards.name(id)} – ${t('alt.tarotCardSuffix')}`}
              sizes="(min-width: 1024px) 160px, (min-width: 768px) 144px, 112px"
              className="shadow-[0_30px_60px_-28px_hsl(42_80%_25%/0.55)]"
            />
          </li>
        ))}
      </ul>
      <div className="text-center">
        <ButtonLink href={href(locale, { key: 'gallery' })} variant="secondary" size="lg" className="group">
          <Images className="size-4 text-accent" aria-hidden />
          {t('tarotOnline.cardPreview.exploreAll')}
          <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
        </ButtonLink>
      </div>
    </PageSection>
  )
}

/** Visible how-it-works steps; returns the HowTo JSON-LD built from the same texts. */
export function howToSchema(name: string, steps: { title: string; description: string }[]) {
  return {
    '@type': 'HowTo',
    name,
    step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.description })),
  }
}

/** Numbered steps as raised cards joined by a gradient hairline on desktop. */
export function Steps({ steps, connector = false }: { steps: { title: string; description: string }[]; connector?: boolean }) {
  return (
    <ol className="relative grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {connector ? (
        <span
          aria-hidden
          className="absolute left-[12.5%] right-[12.5%] top-[3.25rem] hidden h-px bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-ember-400))] opacity-60 lg:block"
        />
      ) : null}
      {/* Phones: the number beside the title (stacked above it, each one-line step was a ~190 px card). */}
      {steps.map((s, i) => (
        <li key={s.title} className="relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:block sm:p-6">
          <span className="relative row-span-2 grid size-11 place-items-center self-start rounded-full bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] font-serif text-xl text-white shadow-[var(--shadow-glow)] ring-4 ring-surface-raised sm:mb-6 sm:size-12">
            {i + 1}
          </span>
          <h3 className={h3Class}>{s.title}</h3>
          <p className="mt-1 leading-relaxed text-ink-muted sm:mt-2">{s.description}</p>
        </li>
      ))}
    </ol>
  )
}
