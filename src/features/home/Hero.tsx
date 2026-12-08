/**
 * Home scene 1 (Noir & Or): the opening, "the drawn card". A real 3D scene fills the whole
 * first screen behind the text (./HeroStage.client, three.js): one large gold-rimmed tarot
 * card floats on the right in front of a glowing core and turns to a new card every few
 * seconds, an armillary of gold rings turns around it, and a galaxy of smaller cards circles
 * through the whole scene. On the left, clear of the cards behind a veil of the page colour:
 * the gold overline, a very large serif h1 whose last line is italic in gold foil, one
 * sentence, the foil button and a quiet second button. Along the bottom: the trust line as
 * one slim highlighted pill, an icon with each of the three promises. The site header is transparent over this scene.
 *
 * Performance: the h1 text is the LCP element. Until the 3D scene is ready (and without
 * WebGL / with reduced motion) the drawn card is a normal image in the same place.
 */
import { Compass, EyeOff, MonitorSmartphone, ShieldCheck } from 'lucide-react'
import type { Translator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { ButtonLink } from '@/ui/primitives'
import { HeroStage } from './HeroStage.client'
import type { HomeData } from './server'
import { Cta, Display, Overline, column } from './ui'

/** Button labels in the translations start with an emoji; the design shows the words only. */
export const plain = (label: string) => label.replace(/^\p{Extended_Pictographic}️?\s*/u, '')

/** Cards the drawn card cycles through, and the cards of the vortex (never the Star). */
const DRAWN_CARDS = [18, 19, 10, 21, 1, 2]
const ORBIT_CARDS = [0, 3, 11, 5, 14, 8, 16, 4, 7, 9, 19, 10, 21, 1, 2, 18]
/** In the order of 'hero.disclaimer': digital, anonymous, self-reflection (no fortune telling). */
const TRUST_ICONS = [MonitorSmartphone, EyeOff, Compass]

export function Hero({ t, locale, cms }: { t: Translator['t']; locale: Locale; cms: HomeData['cms'] }) {
  const trust = t('hero.disclaimer')
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean)
  // Only site paths and https URLs, and nothing that could break out of the CSS url("…").
  const heroImage = cms.heroImage && /^(\/(?!\/)|https:\/\/)[^"\\\s()]+$/.test(cms.heroImage) ? cms.heroImage : null
  return (
    <section id="start" aria-labelledby="home-title" className="scene -mt-16 justify-start overflow-hidden pt-16">
      <div aria-hidden className="aurora pointer-events-none absolute -inset-x-[10%] -top-40 -z-10 h-[56rem] blur-3xl" />
      <div aria-hidden className="stars pointer-events-none absolute inset-0 -z-10" />
      {/* v1: the hero image chosen in the admin (Pages → Home) lies behind the stage. */}
      {heroImage ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center opacity-30" style={{ backgroundImage: `url("${heroImage}")` }} />
      ) : null}

      <div className={cn(column, 'flex flex-1 flex-col justify-center py-8 lg:py-4')}>
        <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
          {/* Order in the DOM = paint order of the layers: 3D canvas, veil, text. */}
          <HeroStage drawn={DRAWN_CARDS} orbit={ORBIT_CARDS} label={t('alt.heroBackground')} className="order-last h-[24rem] sm:h-[30rem] lg:h-[40rem] lg:translate-x-5 xl:h-[44rem]">
            <div className="w-44 sm:w-56 lg:w-72">
              <Display cardId={DRAWN_CARDS[0]} sizes="(min-width: 1024px) 288px, (min-width: 640px) 224px, 176px" />
            </div>
          </HeroStage>
          {/* A veil of the page colour keeps the text side calm. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--surface)_18%,transparent_56%)] lg:bg-[linear-gradient(90deg,var(--surface)_26%,color-mix(in_oklab,var(--surface)_82%,transparent)_41%,transparent_55%)]"
          />

          <div className="text-center lg:text-left">
            <Overline className="mx-auto lg:mx-0">{t('hero.badge')}</Overline>
            <h1 id="home-title" className="mt-7 hyphens-auto text-[3.1rem] leading-[0.97] tracking-[-0.02em] text-ink sm:text-[4.6rem] lg:text-[5.25rem] xl:text-[6.25rem]">
              {cms.heroTitle ?? t('hero.title')} <span className="aura-text block italic">{t('hero.titleHighlight')}</span>
            </h1>
            <p className="mx-auto mt-7 max-w-xl whitespace-pre-line text-lg leading-relaxed text-ink-muted sm:text-[1.2rem] lg:mx-0">{cms.heroSubtitle ?? t('hero.subtitle')}</p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Cta href={href(locale, { key: 'firstCard' })}>{plain(t('hero.cta'))}</Cta>
              <ButtonLink href={href(locale, { key: 'reading' })} size="lg" variant="outline">
                {t('nav.reading')}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>

      {/* Trust line: the three promises (the client's key points: 100 % digital, anonymous,
          no fortune telling) in one slim gold-rimmed glass pill, centred under the scene;
          on phones three small columns with the icon above the words. */}
      <div className={cn(column, 'pb-8')}>
        <p className="mx-auto grid w-full max-w-sm grid-cols-3 divide-x divide-[color-mix(in_oklab,var(--aura-1)_22%,transparent)] rounded-2xl bg-[color-mix(in_oklab,var(--surface)_62%,transparent)] py-3 shadow-[0_18px_50px_-24px_hsl(42_90%_50%/0.45)] ring-1 ring-inset ring-[color-mix(in_oklab,var(--aura-1)_38%,transparent)] backdrop-blur-md sm:flex sm:w-fit sm:max-w-none sm:rounded-full sm:p-1.5">
          {trust.map((item, i) => {
            const Icon = TRUST_ICONS[i] ?? ShieldCheck
            return (
              <span key={item} className="flex flex-col items-center gap-1.5 px-2 text-center sm:flex-row sm:gap-2.5 sm:px-5 sm:py-1.5">
                <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--aura-1)_15%,transparent)] text-accent ring-1 ring-inset ring-[color-mix(in_oklab,var(--aura-1)_45%,transparent)]">
                  <Icon className="size-3.5" strokeWidth={1.8} />
                </span>
                <span className="text-[0.76rem] font-medium leading-tight tracking-wide text-ink sm:whitespace-nowrap sm:text-[0.9rem]">{item}</span>
                {i < trust.length - 1 ? <span className="sr-only"> · </span> : null}
              </span>
            )
          })}
        </p>
      </div>
    </section>
  )
}
