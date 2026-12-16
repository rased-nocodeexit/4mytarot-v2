/**
 * Home scene 1 (Noir & Or): the opening, "the drawn card". A real 3D scene fills the whole
 * first screen behind the text (./HeroStage.client, three.js): one large gold-rimmed tarot
 * card floats on the right in front of a glowing core and turns to a new card every few
 * seconds, an armillary of gold rings turns around it, and a galaxy of smaller cards circles
 * through the whole scene. On the left, clear of the cards behind a veil of the page colour:
 * the gold overline, a very large serif h1 that names the site's breadth, the slogan line (CMS
 * hero title, its last words italic in gold foil), one sentence, the foil button and a quiet second button. (The trust line "100 % digital ·
 * anonym · keine Wahrsagerei" was removed at the client's request, December 2026.) The site header is transparent over this scene.
 *
 * Performance: the h1 text is the LCP element. Until the 3D scene is ready (and without
 * WebGL / with reduced motion) the drawn card is a normal image in the same place.
 */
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

export function Hero({ t, locale, cms }: { t: Translator['t']; locale: Locale; cms: HomeData['cms'] }) {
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
            {/* The h1 names what the site offers (hero.h1, fixed in code): tarot, card of the day,
                horoscopes. "Free online tarot reading" belongs to the tarotOnline page. The CMS hero
                title + highlight (admin: Pages → Home) is the slogan line under it, so an admin
                edit can never take the keywords out of the h1. */}
            <h1 id="home-title" className="mt-7 hyphens-auto text-[2.75rem] leading-[1] tracking-[-0.02em] text-ink sm:text-[4rem] lg:text-[4.5rem] xl:text-[5.25rem]">
              {t('hero.h1')}
            </h1>
            <p className="mt-5 font-serif text-[1.6rem] leading-[1.15] text-ink sm:text-[2rem] lg:text-[2.25rem]">
              {cms.heroTitle ?? t('hero.title')} <span className="aura-text italic">{t('hero.titleHighlight')}</span>
            </p>
            <p className="mx-auto mt-5 max-w-xl whitespace-pre-line text-lg leading-relaxed text-ink-muted sm:text-[1.2rem] lg:mx-0">{cms.heroSubtitle ?? t('hero.subtitle')}</p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Cta href={href(locale, { key: 'firstCard' })}>{plain(t('hero.cta'))}</Cta>
              {/* The page for the head searches, linked with its own words ("Tarotkarten online legen – kostenlos"). */}
              <ButtonLink href={href(locale, { key: 'tarotOnline' })} size="lg" variant="outline" className="h-auto min-h-12 py-2.5 text-center leading-snug">
                {t('tarotOnline.h1')}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
