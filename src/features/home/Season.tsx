/**
 * "In season now" under the home tool index: the pages people search for at this time of year
 * (the yearly horoscope and its twelve signs, the moon calendar of this and next month, the year
 * card with its year), linked from the most-crawled page so search engines find them early.
 * Everything follows the Zurich calendar (cached hourly); a year without yearly horoscope texts
 * simply shows no horoscope links.
 */
import Link from 'next/link'
import { monthName } from '@/features/calendar/copy'
import { currentYearCardYear, currentZurichMonth } from '@/features/reading/server'
import type { Translator } from '@/i18n/server'
import { WESTERN_SIGNS } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { hrefOrNull } from '@/routes/registry'
import { latestYearlyHoroscopeYear } from '@/routes/yearly'

interface SeasonCopy {
  title: string
  horoscope: (year: number) => string
  horoscopeIntro: string
  moon: (month: string, year: number) => string
  yearCard: (year: number) => string
}

const COPY: Record<Locale, SeasonCopy> = {
  de: {
    title: 'Gerade aktuell',
    horoscope: (y) => `Jahreshoroskop ${y}`,
    horoscopeIntro: 'Liebe, Beruf und Geld für jedes Sternzeichen:',
    moon: (m, y) => `Mondkalender ${m} ${y}`,
    yearCard: (y) => `Tarot-Jahreskarte ${y} berechnen`,
  },
  en: {
    title: 'In season now',
    horoscope: (y) => `Horoscope ${y}`,
    horoscopeIntro: 'Love, career and money for every sign:',
    moon: (m, y) => `Moon calendar ${m} ${y}`,
    yearCard: (y) => `Tarot year card ${y}`,
  },
  es: {
    title: 'De actualidad',
    horoscope: (y) => `Horóscopo ${y}`,
    horoscopeIntro: 'Amor, trabajo y dinero para cada signo:',
    moon: (m, y) => `Calendario lunar ${m} ${y}`,
    yearCard: (y) => `Arcano del año ${y}`,
  },
  it: {
    title: 'In primo piano',
    horoscope: (y) => `Oroscopo ${y}`,
    horoscopeIntro: 'Amore, lavoro e denaro per ogni segno:',
    moon: (m, y) => `Calendario lunare ${m} ${y}`,
    yearCard: (y) => `Arcano dell’anno ${y}`,
  },
  fr: {
    title: 'En ce moment',
    horoscope: (y) => `Horoscope ${y}`,
    horoscopeIntro: 'Amour, travail et argent pour chaque signe :',
    moon: (m, y) => `Calendrier lunaire ${m} ${y}`,
    yearCard: (y) => `Carte de l’année tarot ${y}`,
  },
  tr: {
    title: 'Şu an gündemde',
    horoscope: (y) => `${y} burç yorumları`,
    horoscopeIntro: 'Her burç için aşk, kariyer ve para:',
    moon: (m, y) => `${m} ${y} ay takvimi`,
    yearCard: (y) => `${y} tarot yıl kartı`,
  },
}

const chip =
  'inline-flex min-h-11 items-center rounded-full border border-line px-4 text-[0.95rem] font-medium text-ink no-underline transition-colors hover:border-accent hover:text-accent'
const signLink = 'inline-flex min-h-11 items-center px-1 text-[0.95rem] text-link no-underline transition-colors hover:text-ink'

export async function SeasonLinks({ t, locale }: { t: Translator['t']; locale: Locale }) {
  const [{ year, month }, cardYear] = await Promise.all([currentZurichMonth(), currentYearCardYear()])
  const c = COPY[locale]
  const next = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 }
  const moons = [{ year, month }, next]
    .map((m) => ({ ...m, href: hrefOrNull(locale, { key: 'moonCalendarMonth', year: m.year, month: m.month }) }))
    .filter((m): m is typeof m & { href: string } => m.href !== null)
  const yearCard = hrefOrNull(locale, { key: 'yearCard' })
  // The newest yearly horoscope, while it is this year's or next year's.
  const latest = latestYearlyHoroscopeYear(locale)
  const horoscopeYear = latest !== null && latest >= year ? latest : null
  const hub = horoscopeYear === null ? null : hrefOrNull(locale, { key: 'yearlyHoroscope', year: horoscopeYear })
  const signs =
    horoscopeYear === null
      ? []
      : WESTERN_SIGNS.map((sign) => ({ sign, href: hrefOrNull(locale, { key: 'yearlyHoroscopeSign', year: horoscopeYear, sign }) })).filter(
          (s): s is typeof s & { href: string } => s.href !== null,
        )

  return (
    <section aria-labelledby="season-heading" className="scene-in mt-10 rounded-3xl border border-line p-5 sm:mt-12 sm:p-7">
      <h3 id="season-heading" className="font-serif text-[1.35rem] leading-tight text-ink sm:text-[1.5rem]">
        {c.title}
      </h3>
      <ul className="mt-4 flex flex-wrap gap-2.5">
        {hub && horoscopeYear !== null ? (
          <li>
            <Link href={hub} className={chip}>
              {c.horoscope(horoscopeYear)}
            </Link>
          </li>
        ) : null}
        {yearCard ? (
          <li>
            <Link href={yearCard} className={chip}>
              {c.yearCard(cardYear)}
            </Link>
          </li>
        ) : null}
        {moons.map((m) => (
          <li key={`${m.year}-${m.month}`}>
            <Link href={m.href} className={chip}>
              {c.moon(monthName(locale, m.month), m.year)}
            </Link>
          </li>
        ))}
      </ul>
      {signs.length ? (
        <>
          <p className="mt-5 text-sm leading-snug text-ink-muted">{c.horoscopeIntro}</p>
          <ul className="mt-1 flex flex-wrap gap-x-3">
            {signs.map((s) => (
              <li key={s.sign}>
                <Link href={s.href} className={signLink}>
                  {t(`zodiac.${s.sign}`)}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  )
}
