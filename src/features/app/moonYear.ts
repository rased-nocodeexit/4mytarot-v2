/**
 * GET /api/app/v1/moon/<lang>/year?year=YYYY: the full-moon page (/de/vollmond/: the next twelve
 * full moons from today with supermoons, blue moons and lunar eclipses), the moon-calendar year
 * page's data (all full and new moons, lunar and solar eclipses of the year, seen from Zurich, in Turkish from Istanbul)
 * and the retrograde page of the year (/de/ruecklaeufige-planeten/<year>/: every retrograde
 * period overlapping it). All values are computed by the website's modules
 * (src/features/calendar/moonYear.ts, astro.ts); this module only adds names and the pages'
 * fixed texts. Instants are ISO (UTC); the website shows them in `timeZone` (Europe/Zurich; Europe/Istanbul in Turkish).
 *
 * Pure: the caller passes the computed data.
 */
import type { PlanetKey, RetroPeriod, SignKey } from '@/features/calendar/astro'
import { PLANETS, zoneDayKey } from '@/features/calendar/astro'
import { calendarCopy, monthName } from '@/features/calendar/copy'
import { daysBetween, zoneOffsetHours, type FullMoonOutlook, type MoonYear } from '@/features/calendar/moonYear'
import { zoneOf, type CalendarZone } from '@/features/calendar/zone'
import { moonYearCopy } from '@/features/calendar/moonYearCopy'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import type { Locale } from '@/routes/locales'

interface Named {
  sign: SignKey
  signName: string
}

export interface AppFullMoon extends Named {
  time: string
  /** Local calendar day and month of the full moon (the "name" the website gives it is the month's). */
  date: string
  monthName: string
  /** Time-zone abbreviation the website prints next to the time (MEZ/MESZ, CET/CEST, TSİ …). */
  zone: string
  distanceKm: number
  supermoon: boolean
  blueMoon: boolean
  lunarEclipse: { kind: string; name: string } | null
}

export interface AppMoonYear {
  lang: Locale
  year: number
  timeZone: CalendarZone
  /** The local day the outlook starts from (a full moon earlier today is still listed first). */
  today: string
  next: (AppFullMoon & { daysUntil: number })[]
  fullMoons: AppFullMoon[]
  newMoons: (Named & { time: string; date: string })[]
  lunarEclipses: { kind: string; name: string; peak: string; start: string; end: string; umbralPercent: number; visibility: string; visibilityText: string }[]
  solarEclipses: { kind: string; name: string; peak: string; local: { peak: string; obscurationPercent: number; visibility: string } | null }[]
  retrogrades: {
    planet: PlanetKey
    planetName: string
    note: string
    start: Named & { time: string; degree: number; minute: number }
    end: Named & { time: string; degree: number; minute: number }
  }[]
  copy: {
    fullMoon: {
      title: string
      listTitle: string
      listCaption: string
      after: string
      whatTitle: string
      whatText: string[]
      zoneTitle: string
      zoneText: string
      supermoon: string
      supermoonDefinition: string
      blueMoon: string
      km: string
      th: Record<string, string>
    }
    year: { title: string; intro: string; fullTitle: string; fullIntro: string; newTitle: string; newIntro: string; eclipsesTitle: string; eclipsesIntro: string; lunarTitle: string; solarTitle: string; solarSafety: string; penumbralNote: string; methodTitle: string; methodText: string }
    retrogrades: {
      title: string
      intro: string
      hubTitle: string
      hubIntro: string
      whatTitle: string
      whatText: string[]
      planetsTitle: string
      th: Record<string, string>
      stationRetrograde: string
      stationDirect: string
      none: string
      nowTitle: string
      nowNone: string
      until: string
      faqTitle: string
      faq: { question: string; answer: string }[]
    }
    timeNote: string
  }
}

export function buildAppMoonYear(lang: Locale, year: number, data: MoonYear, outlook: FullMoonOutlook, retro: Record<PlanetKey, RetroPeriod[]>): AppMoonYear {
  const c = moonYearCopy(lang)
  const dayOf = (iso: string) => zoneDayKey(new Date(iso), zoneOf(lang))
  const cal = calendarCopy(lang)
  const signName = (sign: SignKey) => WESTERN_SIGN_NAMES[lang][sign]
  const fullMoon = (f: MoonYear['fullMoons'][number], eclipse: string | null): AppFullMoon => {
    const date = dayOf(f.time)
    return {
      time: f.time,
      date,
      monthName: monthName(lang, Number(date.slice(5, 7))),
      zone: zoneOffsetHours(new Date(f.time), zoneOf(lang)) === 2 ? c.zone.summer : c.zone.winter,
      sign: f.sign,
      signName: signName(f.sign),
      distanceKm: f.distanceKm,
      supermoon: f.supermoon,
      blueMoon: f.blueMoon,
      lunarEclipse: eclipse ? { kind: eclipse, name: c.lunarEclipse[eclipse as keyof typeof c.lunarEclipse] } : null,
    }
  }
  const eclipseNear = (time: string) =>
    data.lunarEclipses.find((e) => Math.abs(new Date(e.peak).getTime() - new Date(time).getTime()) < 24 * 3600 * 1000)?.kind ?? null
  const station = (s: RetroPeriod['start']) => ({ time: s.time, sign: s.sign, signName: signName(s.sign), degree: s.degree, minute: s.minute })
  return {
    lang,
    year,
    timeZone: zoneOf(lang),
    today: outlook.today,
    next: outlook.fullMoons.map((f) => ({ ...fullMoon(f, f.lunarEclipse), daysUntil: daysBetween(outlook.today, dayOf(f.time)) })),
    fullMoons: data.fullMoons.map((f) => fullMoon(f, eclipseNear(f.time))),
    newMoons: data.newMoons.map((n) => ({ time: n.time, date: dayOf(n.time), sign: n.sign, signName: signName(n.sign) })),
    lunarEclipses: data.lunarEclipses.map((e) => ({
      kind: e.kind,
      name: c.lunarEclipse[e.kind],
      peak: e.peak,
      start: e.start,
      end: e.end,
      umbralPercent: e.umbralPercent,
      visibility: e.visibility,
      visibilityText: c.year.lunarVisibility[e.visibility],
    })),
    solarEclipses: data.solarEclipses.map((e) => ({ kind: e.kind, name: c.solarEclipse[e.kind], peak: e.peak, local: e.local ? { ...e.local } : null })),
    retrogrades: PLANETS.flatMap((planet) =>
      (retro[planet] ?? []).map((p) => ({
        planet,
        planetName: cal.retro.planets[planet].name,
        note: cal.retro.planets[planet].note,
        start: station(p.start),
        end: station(p.end),
      })),
    ).sort((a, b) => a.start.time.localeCompare(b.start.time)),
    copy: {
      fullMoon: {
        title: c.next.title,
        listTitle: c.next.listTitle,
        listCaption: c.next.listCaption,
        after: c.next.after,
        whatTitle: c.next.whatTitle,
        whatText: [...c.next.whatText],
        zoneTitle: c.next.zoneTitle,
        zoneText: c.next.zoneText,
        supermoon: c.supermoon,
        supermoonDefinition: c.year.supermoonDefinition,
        blueMoon: c.blueMoon,
        km: c.km,
        th: { ...c.th },
      },
      year: {
        title: c.year.title(year),
        intro: c.year.intro(year),
        fullTitle: c.year.fullTitle(year),
        fullIntro: c.year.fullIntro,
        newTitle: c.year.newTitle(year),
        newIntro: c.year.newIntro,
        eclipsesTitle: c.year.eclipsesTitle(year),
        eclipsesIntro: c.year.eclipsesIntro,
        lunarTitle: c.year.lunarTitle,
        solarTitle: c.year.solarTitle,
        solarSafety: c.year.solarSafety,
        penumbralNote: c.year.penumbralNote,
        methodTitle: c.year.methodTitle,
        methodText: c.year.methodText,
      },
      retrogrades: {
        title: cal.retro.yearTitle(year),
        intro: cal.retro.yearIntro(year),
        hubTitle: cal.retro.hubTitle,
        hubIntro: cal.retro.hubIntro,
        whatTitle: cal.retro.whatTitle,
        whatText: [...cal.retro.whatText],
        planetsTitle: cal.retro.planetsTitle,
        th: { ...cal.retro.th },
        stationRetrograde: cal.retro.stationRetrograde,
        stationDirect: cal.retro.stationDirect,
        none: cal.retro.none(year),
        nowTitle: cal.retro.nowTitle,
        nowNone: cal.retro.nowNone,
        until: cal.retro.until,
        faqTitle: cal.retro.faqTitle,
        faq: cal.retro.faq.map((f) => ({ question: f.question, answer: f.answer })),
      },
      timeNote: cal.timeNote,
    },
  }
}
