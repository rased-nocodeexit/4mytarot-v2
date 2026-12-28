/**
 * Monthly horoscope: which issue a date shows, and every written issue of every language against
 * its computed sky (sections, lengths, dates it quotes), against itself (no two signs alike),
 * against the German issue of the same month (same key days, similar length) and against its
 * market (keyword, informal address, no German left, the site's own sign names).
 */
import { describe, expect, it } from 'vitest'
import {
  monthKey,
  monthlyIssue,
  monthlyIssueAt,
  monthlyIssueKey,
  monthlyIssueKeys,
  monthlyIssueShownModified,
  zurichMonth,
  type MonthlyIssue,
} from '@core/data/monthlyHoroscope'
import { ZODIAC_ORDER } from '@core/lib/astroDay'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import { MONTHLY_HOROSCOPE_SEGMENT } from '@/routes/monthly'
import { LOCALES, type Locale } from '@/routes/locales'
import { monthlyCopy } from './copy'
import { backgroundRows, skyRows } from './rows'
import { eventDays, monthSky, moonDaysIn, type MonthSky } from './sky'
import { zoneDayKey } from '@/features/calendar/astro'
import { zoneOf } from '@/features/calendar/zone'

/** A German key day in another language's calendar: the Sun's late-evening ingress is the next day in Türkiye. */
const localKeyDay = (sky: MonthSky, d: { date: string; title: string }, locale: Locale) => {
  const sun = sky.events.find((e) => e.kind === 'ingress' && e.body === 'sun' && e.day === d.date)
  return sun && d.title.startsWith('Sonne') ? zoneDayKey(new Date(sun.time), zoneOf(locale)) : d.date
}

/** Whole words (or word prefixes with `prefix`), Unicode-aware: \b only knows ASCII letters. */
const words = (list: string[], flags = 'iu', prefix = false) =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join('|')})${prefix ? '' : '(?![\\p{L}\\p{N}])'}`, flags)

interface LangRules {
  /** Quoted calendar days in a text: "7. Januar", "January 7", "7 janvier", "7 de enero", "7 Ocak". */
  dates: (text: string) => { day: number; month: number; raw: string }[]
  /** What every sign's meta description must contain (keyword research, per market). */
  keyword: (year: number, month: number) => RegExp[]
  /** Description length range (German keeps its original, tighter range). */
  description: [number, number]
  /** At least one form of the informal "you" per sign. */
  informal: RegExp
  /** Formal address. */
  formal: RegExp
  /** Predictions of events, guarantees, medical wording. */
  banned: RegExp
}

const MONTHS: Record<Locale, string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
}
const alt = (l: Locale) => MONTHS[l].join('|')
const monthName = (l: Locale, m: number) => MONTHS[l][m - 1]

/** Matches of `re` as dates; `order` says whether the day ('dm') or the month ('md') comes first. */
const findDates = (locale: Locale, re: RegExp, order: 'dm' | 'md') => (text: string) =>
  [...text.matchAll(re)].map((m) => {
    const [day, name] = order === 'dm' ? [m[1], m[2]] : [m[2], m[1]]
    return { day: Number(day), month: MONTHS[locale].findIndex((n) => n.toLowerCase() === name.toLowerCase()) + 1, raw: m[0] }
  })

const RULES: Record<Locale, LangRules> = {
  de: {
    dates: findDates('de', new RegExp(`(\\d{1,2})\\. (${alt('de')})`, 'g'), 'dm'),
    keyword: () => [/monatshoroskop/i],
    description: [135, 158],
    informal: /\b(du|dich|dir|dein\w*)\b/i,
    formal: /\b(Sie|Ihr|Ihre|Ihnen)\b(?! (?:ist|sind|war))/,
    banned: /\bwird (?:passieren|geschehen|eintreffen)\b|\bgarantiert\b|\bArzt\b|\bTherapie\b|\bDiät\b/i,
  },
  en: {
    // US style "January 7"; "7 January" is caught as well.
    dates: (t) => [
      ...findDates('en', new RegExp(`(${alt('en')}) (\\d{1,2})(?!\\d)`, 'g'), 'md')(t),
      ...findDates('en', new RegExp(`(\\d{1,2})(?:st|nd|rd|th)? (${alt('en')})`, 'g'), 'dm')(t),
    ],
    keyword: (y, m) => [/monthly horoscope/i, new RegExp(`${monthName('en', m)} ${y}`)],
    description: [120, 158],
    informal: /\byou(r|rs|rself)?\b/i,
    formal: /\b(thee|thou|thy)\b/i,
    banned: /\bwill (?:definitely |surely )?(?:happen|occur)\b|\bguarantee|\bdoctor|\btherap|\bdiet\b|\bdieting\b/i,
  },
  fr: {
    dates: findDates('fr', new RegExp(`(\\d{1,2})(?:er)? (${alt('fr')})`, 'gi'), 'dm'),
    keyword: (y, m) => [/horoscope/i, new RegExp(`${monthName('fr', m)} ${y}`, 'i')],
    description: [120, 158],
    informal: words(['tu', 'te', 't', 'toi', 'ton', 'ta', 'tes']),
    formal: words(['vous', 'votre', 'vos']),
    banned: words(['va arriver', 'vont arriver', 'arrivera', 'garanti', 'médecin', 'thérapie', 'régime'], 'iu', true),
  },
  it: {
    dates: findDates('it', new RegExp(`(\\d{1,2})[°º]? (${alt('it')})`, 'gi'), 'dm'),
    keyword: (y, m) => [/oroscopo/i, new RegExp(`${monthName('it', m)} ${y}`, 'i')],
    description: [120, 158],
    informal: words(['tu', 'ti', 'te', 'tuo', 'tua', 'tuoi', 'tue']),
    // Courtesy form, capitalised (the texts avoid starting a sentence with "Lei" = she).
    formal: words(['Lei', 'Suo', 'Sua', 'Suoi', 'Sue', 'Voi'], 'u'),
    banned: words(['accadrà', 'succederà', 'garantit', 'medico', 'terapi', 'dieta'], 'iu', true),
  },
  es: {
    dates: findDates('es', new RegExp(`(\\d{1,2}) de (${alt('es')})`, 'gi'), 'dm'),
    keyword: (y, m) => [/horóscopo/i, new RegExp(`${monthName('es', m)} (?:de )?${y}`, 'i')],
    description: [120, 158],
    informal: words(['tú', 'tu', 'tus', 'te', 'ti', 'contigo']),
    formal: words(['usted', 'ustedes']),
    banned: words(['pasará', 'sucederá', 'garantiz', 'médico', 'terapi', 'dieta'], 'iu', true),
  },
  tr: {
    dates: findDates('tr', new RegExp(`(\\d{1,2}) (${alt('tr')})`, 'g'), 'dm'),
    keyword: (y, m) => [/burç yorum/i, new RegExp(`${monthName('tr', m)} ${y}`)],
    description: [120, 158],
    informal: words(['sen', 'senin', 'sana', 'seni', 'sende', 'senden', 'kendin'], 'iu', true),
    // "-siniz" verb endings and "siz" pronouns; "ikiniz" (you two) stays allowed.
    formal: /\p{L}(?:sınız|siniz|sunuz|sünüz)(?!\p{L})|(?<!\p{L})(?:siz|sizin|size|sizi|sizinle)(?!\p{L})/iu,
    banned: words(['kesinlikle olacak', 'garanti', 'doktor', 'terapi', 'diyet'], 'iu', true),
  },
}

/** German words and letters that must not survive in another language's text. */
const GERMAN = words(
  ['und', 'nicht', 'dein', 'deine', 'deinem', 'deinen', 'deiner', 'Januar', 'Monatshoroskop', 'Sternzeichen', 'Steinbock', 'Wassermann', 'Widder', 'Löwe', 'Jungfrau', 'Schütze', 'Zwillinge', 'Krebs', 'Skorpion', 'Waage', 'Fische', 'Stier', 'rückläufig', 'Vollmond', 'Neumond', 'Merkur', 'Bereich', 'Uhr'],
  'u',
)
const GERMAN_LETTERS = /[äß]/

/** Sign names of the other languages that are neither names nor plain words in this one. */
const foreignSignNames = (locale: Locale) => {
  const own = new Set(Object.values(WESTERN_SIGN_NAMES[locale]))
  const common = new Set(['Balance', 'Lion', 'Yay', 'Cancer'])
  return [...new Set(LOCALES.filter((l) => l !== locale).flatMap((l) => Object.values(WESTERN_SIGN_NAMES[l])))].filter((n) => !own.has(n) && !common.has(n))
}

const signText = (issue: MonthlyIssue, sign: (typeof ZODIAC_ORDER)[number]) => {
  const s = issue.signs[sign]
  return [...s.overview, ...s.love, ...s.career, ...s.wellbeing, ...s.keyDays.map((d) => d.text)]
}

const allText = (issue: MonthlyIssue) => [
  issue.hubIntro,
  ...issue.hubOverview,
  ...ZODIAC_ORDER.flatMap((sign) => {
    const s = issue.signs[sign]
    return [...signText(issue, sign), s.description, s.teaser, ...s.keyDays.map((d) => d.title)]
  }),
]

describe('issue selection', () => {
  const keys = ['2027-01', '2027-02', '2027-04']

  it('shows the current month when it has an issue', () => {
    expect(monthlyIssueKey(keys, '2027-02')).toBe('2027-02')
  })

  it('shows the first issue before it starts (goes live early) and the newest earlier one after a gap', () => {
    expect(monthlyIssueKey(keys, '2026-12')).toBe('2027-01')
    expect(monthlyIssueKey(keys, '2026-03')).toBe('2027-01')
    expect(monthlyIssueKey(keys, '2027-03')).toBe('2027-02')
    expect(monthlyIssueKey(keys, '2027-09')).toBe('2027-04')
    expect(monthlyIssueKey([], '2027-01')).toBeNull()
  })

  it('switches at midnight Swiss time, not UTC', () => {
    // 31 Dec 2026, 23:30 UTC is already 1 January in Zurich (UTC+1).
    expect(zurichMonth(new Date('2026-12-31T23:30:00Z'))).toEqual({ year: 2027, month: 1 })
    expect(zurichMonth(new Date('2027-01-31T22:59:00Z'))).toEqual({ year: 2027, month: 1 })
    expect(zurichMonth(new Date('2027-01-31T23:00:00Z'))).toEqual({ year: 2027, month: 2 })
    // Summer time: UTC+2.
    expect(zurichMonth(new Date('2027-06-30T22:30:00Z'))).toEqual({ year: 2027, month: 7 })
  })

  it('picks the same issue in every language for an injected date', () => {
    for (const locale of LOCALES) {
      expect(monthlyIssueAt(locale, new Date('2026-12-28T10:00:00Z'))?.key, locale).toBe('2027-01')
      expect(monthlyIssueAt(locale, new Date('2027-01-15T10:00:00Z'))?.key, locale).toBe('2027-01')
    }
  })

  it('dates each language by its own issue (sitemap lastmod, Article dateModified), never "today"', () => {
    const modified = (locale: Locale) => monthlyIssueAt(locale, new Date('2026-12-28T10:00:00Z'))!.modified.toISOString().slice(0, 10)
    expect(modified('de')).toBe('2026-12-09')
    for (const locale of LOCALES.filter((l) => l !== 'de')) expect(modified(locale), locale).toBe('2026-12-12')
  })

  it('switches every language to the February issue at midnight Swiss time on 1 February', () => {
    for (const locale of LOCALES) {
      expect(monthlyIssueAt(locale, new Date('2027-01-31T22:59:00Z'))?.key, locale).toBe('2027-01')
      expect(monthlyIssueAt(locale, new Date('2027-01-31T23:00:00Z'))?.key, locale).toBe('2027-02')
      expect(monthlyIssueAt(locale, new Date('2027-02-28T12:00:00Z'))?.key, locale).toBe('2027-02')
    }
  })

  it('dates the shown content by the day it went live, not the day it was written (sitemap lastmod, dateModified)', () => {
    const shown = (locale: Locale, iso: string) => {
      const issue = monthlyIssueAt(locale, new Date(iso))!
      return monthlyIssueShownModified(locale, issue).toISOString().slice(0, 10)
    }
    for (const locale of LOCALES) {
      const january = monthlyIssue(locale, '2027-01')!
      const february = monthlyIssue(locale, '2027-02')!
      // Both issues were written in December; February goes live on 1 February.
      expect(february.modified < new Date('2027-02-01T00:00:00Z'), locale).toBe(true)
      // The first issue is shown (early) from the day it went online: its own date, also in December.
      expect(shown(locale, '2026-12-28T10:00:00Z'), locale).toBe(january.modified.toISOString().slice(0, 10))
      expect(shown(locale, '2027-01-31T22:59:00Z'), locale).toBe(january.modified.toISOString().slice(0, 10))
      expect(shown(locale, '2027-01-31T23:00:00Z'), locale).toBe('2027-02-01')
      expect(shown(locale, '2027-02-20T12:00:00Z'), locale).toBe('2027-02-01')
      // A correction after the 1st moves the date on.
      const corrected = { ...february, modified: new Date('2027-02-10T00:00:00Z') }
      expect(monthlyIssueShownModified(locale, corrected).toISOString().slice(0, 10), locale).toBe('2027-02-10')
    }
  })

  it('has monthly pages, copy and the same issues in all six languages', () => {
    expect(Object.keys(MONTHLY_HOROSCOPE_SEGMENT).sort()).toEqual([...LOCALES].sort())
    for (const locale of LOCALES) {
      expect(monthlyIssueKeys(locale), locale).toEqual(monthlyIssueKeys('de'))
      expect(monthlyCopy(locale), locale).not.toBeNull()
    }
  })
})

describe('titles', () => {
  it('follows the German keyword research', () => {
    const copy = monthlyCopy('de')!
    expect(copy.signMetaTitle(2027, 1, 'Widder')).toBe('Monatshoroskop Widder Januar 2027: Liebe & Beruf')
    expect(copy.signTitle(2027, 1, 'Widder')).toBe('Monatshoroskop Widder: Januar 2027')
    expect(copy.hubMetaTitle(2027, 1)).toBe('Monatshoroskop Januar 2027: alle 12 Sternzeichen')
  })

  it('puts the local keyword into the titles of the other languages', () => {
    expect(monthlyCopy('en')!.signMetaTitle(2027, 1, 'Aries')).toBe('Aries Monthly Horoscope January 2027: Love & Career')
    expect(monthlyCopy('en')!.hubMetaTitle(2027, 1)).toBe('Monthly Horoscope January 2027: All 12 Zodiac Signs')
    expect(monthlyCopy('fr')!.signMetaTitle(2027, 1, 'Bélier')).toBe('Horoscope Bélier janvier 2027 : amour et travail')
    expect(monthlyCopy('it')!.signMetaTitle(2027, 1, 'Ariete')).toBe('Oroscopo Ariete gennaio 2027: amore e lavoro')
    expect(monthlyCopy('es')!.signMetaTitle(2027, 1, 'Aries')).toBe('Horóscopo de Aries enero 2027: amor y trabajo')
    expect(monthlyCopy('tr')!.signMetaTitle(2027, 1, 'Koç')).toBe('Koç Burcu Ocak 2027 Aylık Yorumu: Aşk ve Kariyer')
  })

  for (const locale of LOCALES) {
    it(`stays within 60 characters for every month and sign (${locale})`, () => {
      const copy = monthlyCopy(locale)!
      for (let m = 1; m <= 12; m++) {
        for (const sign of Object.values(WESTERN_SIGN_NAMES[locale])) {
          expect(copy.signMetaTitle(2027, m, sign).length, copy.signMetaTitle(2027, m, sign)).toBeLessThanOrEqual(60)
        }
        expect(copy.hubMetaTitle(2027, m).length, copy.hubMetaTitle(2027, m)).toBeLessThanOrEqual(60)
        const d = copy.hubMetaDescription(2027, m)
        expect(d.length, d).toBeGreaterThanOrEqual(locale === 'de' ? 130 : 120)
        expect(d.length, d).toBeLessThanOrEqual(160)
        for (const re of RULES[locale].keyword(2027, m)) expect(`${copy.hubMetaTitle(2027, m)} ${d}`, String(re)).toMatch(re)
      }
    })
  }
})

for (const locale of LOCALES) {
  const rules = RULES[locale]
  for (const key of monthlyIssueKeys(locale)) {
    const issue = monthlyIssue(locale, key)!
    const german = monthlyIssue('de', key)
    const sky = monthSky(issue.year, issue.month)

    describe(`issue ${key} (${locale})`, () => {
      it('is keyed by its own month', () => {
        expect(issue.key).toBe(key)
        expect(monthKey(issue.year, issue.month)).toBe(key)
        expect(issue.modified.getTime()).toBeGreaterThanOrEqual(issue.published.getTime())
      })

      it('has every section for all 12 signs, and a description with the local keyword', () => {
        const [min, max] = rules.description
        for (const sign of ZODIAC_ORDER) {
          const s = issue.signs[sign]
          for (const part of [s.overview, s.love, s.career, s.wellbeing]) expect(part.length, sign).toBeGreaterThan(0)
          expect(s.keyDays.length, sign).toBeGreaterThanOrEqual(3)
          expect(s.teaser.length, sign).toBeGreaterThan(40)
          expect(s.description.length, `${sign}: ${s.description.length}`).toBeGreaterThanOrEqual(min)
          expect(s.description.length, `${sign}: ${s.description.length}`).toBeLessThanOrEqual(max)
          for (const re of rules.keyword(issue.year, issue.month)) expect(s.description, `${sign}: ${String(re)}`).toMatch(re)
        }
        expect(issue.hubOverview.length).toBeGreaterThan(0)
      })

      if (locale === 'de') {
        it('has between 400 and 600 written words per sign', () => {
          for (const sign of ZODIAC_ORDER) {
            const n = signText(issue, sign).join(' ').split(/\s+/).length
            expect(n, sign).toBeGreaterThanOrEqual(400)
            expect(n, sign).toBeLessThanOrEqual(600)
          }
        })
      } else if (german) {
        it('is about as long as the German issue and keeps its key days', () => {
          for (const sign of ZODIAC_ORDER) {
            const chars = signText(issue, sign).join(' ').length
            const de = signText(german, sign).join(' ').length
            expect(chars / de, `${sign}: ${chars} vs ${de}`).toBeGreaterThanOrEqual(0.8)
            expect(chars / de, `${sign}: ${chars} vs ${de}`).toBeLessThanOrEqual(1.35)
            expect(signText(issue, sign).join(' ').split(/\s+/).length, sign).toBeGreaterThanOrEqual(300)
            expect(issue.signs[sign].keyDays.map((d) => d.date), sign).toEqual(german.signs[sign].keyDays.map((d) => localKeyDay(sky, d, locale)))
          }
          expect(issue.hubOverview.length).toBe(german.hubOverview.length)
        })
      }

      it('dates key days on computed events of the month (or the Moon in the sign), in order', () => {
        const days = eventDays(sky, zoneOf(locale))
        for (const sign of ZODIAC_ORDER) {
          const moon = moonDaysIn(sky, sign, zoneOf(locale))
          const list = issue.signs[sign].keyDays
          for (const d of list) {
            expect(d.date.startsWith(`${key}-`), `${sign} ${d.date}`).toBe(true)
            expect(days.has(d.date) || moon.has(d.date), `${sign} ${d.date} ${d.title}`).toBe(true)
            if (d.title.includes('Mond in deinem Zeichen')) expect(moon.has(d.date), `${sign} ${d.date}`).toBe(true)
          }
          expect([...list.map((d) => d.date)].sort(), sign).toEqual(list.map((d) => d.date))
        }
      })

      it('quotes only days of computed events, and no day of another month', () => {
        const days = eventDays(sky, zoneOf(locale))
        const wrong: string[] = []
        const texts = [
          ...issue.hubOverview.map((p) => ({ p, moon: new Set<string>() })),
          { p: issue.hubIntro, moon: new Set<string>() },
          ...ZODIAC_ORDER.flatMap((sign) => {
            const s = issue.signs[sign]
            const moon = moonDaysIn(sky, sign, zoneOf(locale))
            return [...signText(issue, sign), s.description, s.teaser].map((p) => ({ p, moon }))
          }),
        ]
        let quoted = 0
        for (const { p, moon } of texts) {
          for (const d of rules.dates(p)) {
            quoted++
            const day = `${monthKey(issue.year, d.month)}-${String(d.day).padStart(2, '0')}`
            if (d.month !== issue.month || !(days.has(day) || moon.has(day))) wrong.push(`${d.raw} in: ${p.slice(0, 60)}…`)
          }
        }
        expect(wrong).toEqual([])
        // The pattern has to find the dates the texts quote, or this test proves nothing.
        expect(quoted).toBeGreaterThan(50)
      })

      it('shares no sentence between two signs, and no sign reads like another with the name swapped', () => {
        const sentences = new Map<string, string>()
        const trigrams = (list: string[]) => new Set(list.slice(2).map((_, i) => list.slice(i, i + 3).join(' ')))
        const grams: Record<string, Set<string>> = {}
        for (const sign of ZODIAC_ORDER) {
          const text = signText(issue, sign).join(' ')
          for (const sentence of text.split(/(?<=\p{Ll}[.!?])\s+/u)) {
            const k = sentence.toLowerCase().trim()
            if (k.length < 40) continue
            expect(sentences.get(k), `"${sentence}" in ${sign} and ${sentences.get(k)}`).toBeUndefined()
            sentences.set(k, sign)
          }
          grams[sign] = trigrams(text.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean))
        }
        for (const a of ZODIAC_ORDER) {
          for (const b of ZODIAC_ORDER) {
            if (a >= b) continue
            const inter = [...grams[a]].filter((g) => grams[b].has(g)).length
            expect(inter / (grams[a].size + grams[b].size - inter), `${a} / ${b}`).toBeLessThan(0.1)
          }
        }
      })

      it('uses the informal you and no predictive or medical wording', () => {
        for (const sign of ZODIAC_ORDER) {
          const text = signText(issue, sign).join(' ')
          expect(text, sign).toMatch(rules.informal)
          expect(text, sign).not.toMatch(rules.formal)
          expect(text, sign).not.toMatch(rules.banned)
        }
        expect(issue.hubIntro).not.toMatch(rules.formal)
      })

      if (locale !== 'de') {
        it('has no German left and uses the site’s own sign names', () => {
          const foreign = words(foreignSignNames(locale), 'u')
          for (const p of allText(issue)) {
            expect(p).not.toMatch(GERMAN)
            expect(p).not.toMatch(GERMAN_LETTERS)
            expect(p).not.toMatch(foreign)
          }
        })
      }
    })
  }
}

describe('page copy', () => {
  for (const locale of LOCALES.filter((l) => l !== 'de')) {
    it(`has no German in the ${locale} page chrome`, () => {
      const c = monthlyCopy(locale)!
      const sky = monthSky(2027, 1)
      const strings = [
        c.hubTitle(2027, 1),
        c.hubMetaTitle(2027, 1),
        c.hubMetaDescription(2027, 1),
        c.signTitle(2027, 1, 'X'),
        c.signMetaTitle(2027, 1, 'X'),
        c.linkLabel('X'),
        c.linkTeaser,
        c.hubLinkLabel,
        c.hubLinkTeaser,
        c.hubCta,
        c.tab,
        c.eyebrow,
        c.monthPill(2027, 1),
        c.earlyNote(2027, 1),
        c.lateNote(2027, 1, 2027, 2),
        c.overviewTitle(1),
        c.loveTitle,
        c.careerTitle,
        c.wellbeingTitle,
        c.keyDaysTitle(1),
        c.keyDaysIntro,
        c.skyTitle(2027, 1),
        c.skyIntro,
        c.skyLink(1),
        c.backgroundTitle,
        c.signsTitle(1),
        c.signsIntro,
        c.readMore('X'),
        c.methodTitle,
        ...c.method,
        c.otherSigns,
        c.relatedTitle,
        ...c.related.yearly(2027),
        ...c.related.moonMonth(2027, 1),
        ...c.related.weekly,
        ...c.related.profile('X'),
        c.backToHub,
        ...skyRows(sky, c, locale).map((r) => `${r.when} ${r.what}`),
        ...backgroundRows(sky, c, locale).map((r) => `${r.what} ${r.when ?? ''}`),
      ]
      for (const s of strings) {
        expect(s).not.toMatch(GERMAN)
        expect(s).not.toMatch(GERMAN_LETTERS)
      }
      expect(c.monthName(1)).toBe(monthName(locale, 1))
    })
  }
})

describe('computed sky of February 2027', () => {
  const sky = monthSky(2027, 2)

  it('finds the phases, ingresses and stations (Zurich time), with "in die Fische"', () => {
    expect(skyRows(sky, monthlyCopy('de')!, 'de-DE').map((r) => `${r.when} ${r.what}`)).toEqual([
      '1. Februar, 02:26 Merkur wechselt in die Fische',
      '3. Februar, 15:30 Venus wechselt in den Steinbock',
      '6. Februar, 16:56 Neumond im Wassermann',
      '8. Februar, 13:23 Uranus wird wieder direktläufig (1° Zwillinge)',
      '9. Februar, 18:35 Merkur wird rückläufig (5° Fische)',
      '14. Februar, 08:59 Zunehmender Halbmond im Stier',
      '18. Februar, 13:17 Merkur wechselt in den Wassermann',
      '18. Februar, 22:33 Sonne wechselt in die Fische',
      '21. Februar, 00:24 Vollmond in der Jungfrau',
      '21. Februar, 15:15 Mars wechselt in den Löwen',
      '28. Februar, 06:17 Abnehmender Halbmond im Schützen',
    ])
    expect(monthlyCopy('de')!.ingress('uranus', 'gemini')).toBe('Uranus wechselt in die Zwillinge')
    expect(skyRows(sky, monthlyCopy('en')!, 'en').map((r) => r.what)).toEqual([
      'Mercury enters Pisces',
      'Venus enters Capricorn',
      'New Moon in Aquarius',
      'Uranus turns direct (1° Gemini)',
      'Mercury turns retrograde (5° Pisces)',
      'First Quarter Moon in Taurus',
      'Mercury enters Aquarius',
      'Sun enters Pisces',
      'Full Moon in Virgo',
      'Mars enters Leo',
      'Last Quarter Moon in Sagittarius',
    ])
  })

  it('lists Mercury retrograde and the periods carried over from January', () => {
    expect(backgroundRows(sky, monthlyCopy('de')!, 'de-DE')).toEqual([
      { what: 'Merkur rückläufig im Wassermann', when: 'ab 9. Februar, bis 3. März' },
      { what: 'Mars rückläufig in der Jungfrau', when: 'seit 10. Januar, bis 1. April' },
      { what: 'Jupiter rückläufig im Löwen', when: 'seit 13. Dezember 2026, bis 13. April' },
      { what: 'Saturn im Widder', when: null },
      { what: 'Uranus rückläufig in den Zwillingen', when: 'seit 10. September 2026, bis 8. Februar' },
      { what: 'Neptun im Widder', when: null },
      { what: 'Pluto im Wassermann', when: null },
    ])
  })

  it('knows the Moon in each sign', () => {
    expect([...moonDaysIn(sky, 'aries')]).toEqual(['2027-02-10', '2027-02-11', '2027-02-12'])
    expect([...moonDaysIn(sky, 'sagittarius')]).toEqual(['2027-02-01', '2027-02-02', '2027-02-27', '2027-02-28'])
  })
})

describe('computed sky of January 2027', () => {
  const sky = monthSky(2027, 1)
  const copy = monthlyCopy('de')!

  it('finds the phases, ingresses and the Mars station (Zurich time)', () => {
    const rows = skyRows(sky, copy, 'de-DE')
    expect(rows.map((r) => `${r.when} ${r.what}`)).toEqual([
      '7. Januar, 09:53 Venus wechselt in den Schützen',
      '7. Januar, 21:25 Neumond im Steinbock',
      '10. Januar, 14:01 Mars wird rückläufig (10° Jungfrau)',
      '13. Januar, 07:06 Merkur wechselt in den Wassermann',
      '15. Januar, 21:35 Zunehmender Halbmond im Widder',
      '20. Januar, 08:29 Sonne wechselt in den Wassermann',
      '22. Januar, 13:17 Vollmond im Löwen',
      '29. Januar, 11:56 Abnehmender Halbmond im Skorpion',
    ])
  })

  it('words the same sky in every language', () => {
    const what = (locale: Locale) => skyRows(sky, monthlyCopy(locale)!, locale).map((r) => r.what)
    expect(what('en')).toEqual([
      'Venus enters Sagittarius',
      'New Moon in Capricorn',
      'Mars turns retrograde (10° Virgo)',
      'Mercury enters Aquarius',
      'First Quarter Moon in Aries',
      'Sun enters Aquarius',
      'Full Moon in Leo',
      'Last Quarter Moon in Scorpio',
    ])
    expect(what('fr')[0]).toBe('Vénus entre en Sagittaire')
    expect(what('fr')[2]).toBe('Mars devient rétrograde (10° Vierge)')
    expect(what('it')[1]).toBe('Luna nuova in Capricorno')
    expect(what('es')[6]).toBe('Luna llena en Leo')
    expect(what('tr')[0]).toBe('Venüs Yay burcuna geçiyor')
    expect(what('tr')[6]).toBe('Aslan burcunda dolunay')
    expect(skyRows(sky, monthlyCopy('en')!, 'en')[0].when).toBe('January 7, 09:53')
  })

  it('lists the retrogrades and slow planets of the whole month', () => {
    expect(backgroundRows(sky, copy, 'de-DE')).toEqual([
      { what: 'Mars rückläufig in der Jungfrau', when: 'ab 10. Januar, bis 1. April' },
      { what: 'Jupiter rückläufig im Löwen', when: 'seit 13. Dezember 2026, bis 13. April' },
      { what: 'Saturn im Widder', when: null },
      { what: 'Uranus rückläufig in den Zwillingen', when: 'seit 10. September 2026, bis 8. Februar' },
      { what: 'Neptun im Widder', when: null },
      { what: 'Pluto im Wassermann', when: null },
    ])
    expect(backgroundRows(sky, monthlyCopy('en')!, 'en')).toEqual([
      { what: 'Mars retrograde in Virgo', when: 'from January 10 to April 1' },
      { what: 'Jupiter retrograde in Leo', when: 'since December 13, 2026, until April 13' },
      { what: 'Saturn in Aries', when: null },
      { what: 'Uranus retrograde in Gemini', when: 'since September 10, 2026, until February 8' },
      { what: 'Neptune in Aries', when: null },
      { what: 'Pluto in Aquarius', when: null },
    ])
  })

  it('knows the Moon in each sign', () => {
    expect([...moonDaysIn(sky, 'aries')]).toEqual(['2027-01-13', '2027-01-14', '2027-01-15', '2027-01-16'])
    expect(moonDaysIn(sky, 'scorpio').has('2027-01-02')).toBe(true)
    expect(moonDaysIn(sky, 'scorpio').has('2027-01-30')).toBe(true)
  })
})
