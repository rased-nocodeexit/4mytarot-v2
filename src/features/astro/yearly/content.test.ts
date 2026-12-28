/**
 * The written 2027 texts of every language against the computed sky: every date they quote must
 * be the day of a computed event (ingress, station or eclipse, Zurich time), each language keeps
 * the German sign's dates, no two signs may share sentences or read like the same text with the
 * name swapped (scaled-content check), and each market gets its keyword, its informal address,
 * its own sign names and no German.
 */
import { describe, expect, it } from 'vitest'
import { yearlyTexts, type YearlyTexts } from '@core/data/yearlyHoroscopeContent'
import { ZODIAC_ORDER } from '@core/lib/astroDay'
import { zoneDayKey } from '@/features/calendar/astro'
import { TIME_ZONE, zoneOf, type CalendarZone } from '@/features/calendar/zone'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import { LOCALES, type Locale } from '@/routes/locales'
import { YEARLY_HOROSCOPE_YEARS } from '@/routes/yearly'
import { intlLocale } from '../shared'
import { yearlyCopy } from './copy'
import { signRows, skyFacts } from './rows'
import { YEAR_PLANETS, yearSky } from './transits'

const sky = yearSky(2027)
type Sign = (typeof ZODIAC_ORDER)[number]

/** Whole words (or word prefixes with `prefix`), Unicode-aware: \b only knows ASCII letters. */
const words = (list: string[], flags = 'iu', prefix = false) =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join('|')})${prefix ? '' : '(?![\\p{L}\\p{N}])'}`, flags)

const MONTHS: Record<Locale, string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
}
const alt = (l: Locale) => MONTHS[l].join('|')

interface LangRules {
  /** Every full date ("7. Oktober", "October 7", "7 octobre", "7 de octubre", "7 Ekim"). */
  single: RegExp
  /** The first day of a same-month range ("7. bis 28. Oktober", "October 7–28", "du 7 au 28 octobre"). */
  range: RegExp
  /** Order of day and month in both patterns. */
  order: 'dm' | 'md'
  /** The keyword every sign's meta description carries (keyword research, per market). */
  keyword: (sign: string) => RegExp
  /** At least one form of the informal "you" per sign. */
  informal: RegExp
  formal: RegExp
  /** Predictions of events, guarantees, medical wording. */
  banned: RegExp
}

const RULES: Record<Locale, LangRules> = {
  de: {
    single: new RegExp(`(\\d{1,2})\\. (${alt('de')})`, 'g'),
    range: new RegExp(`(\\d{1,2})\\. (?:bis|und) \\d{1,2}\\. (${alt('de')})`, 'g'),
    order: 'dm',
    keyword: (s) => new RegExp(`Jahreshoroskop 2027 ${s}`),
    informal: /\b(du|dich|dir|dein\w*)\b/i,
    formal: /\b(Sie|Ihr|Ihre|Ihnen)\b(?! (?:ist|sind|war))/,
    banned: /\bwird (?:passieren|geschehen|eintreffen)\b|\bgarantiert\b|\bArzt\b|\bTherapie\b|\bDiät\b/i,
  },
  en: {
    single: new RegExp(`(${alt('en')}) (\\d{1,2})(?!\\d)`, 'g'),
    range: new RegExp(`(${alt('en')}) (\\d{1,2})(?:–|-| to | and | through )\\d{1,2}(?!\\d)`, 'g'),
    order: 'md',
    keyword: (s) => new RegExp(`${s} horoscope 2027`, 'i'),
    informal: /\byou(r|rs|rself)?\b/i,
    formal: /\b(thee|thou|thy)\b/i,
    banned: /\bwill (?:definitely |surely )?(?:happen|occur)\b|\bguarantee|\bdoctor|\btherap|\bdiet\b|\bdieting\b/i,
  },
  fr: {
    single: new RegExp(`(\\d{1,2})(?:er)? (${alt('fr')})`, 'gi'),
    range: new RegExp(`(\\d{1,2})(?:er)? (?:au|et) \\d{1,2}(?:er)? (${alt('fr')})`, 'gi'),
    order: 'dm',
    keyword: (s) => new RegExp(`horoscope ${s} 2027`, 'i'),
    informal: words(['tu', 'te', 't', 'toi', 'ton', 'ta', 'tes']),
    formal: words(['vous', 'votre', 'vos']),
    banned: words(['va arriver', 'vont arriver', 'arrivera', 'garanti', 'médecin', 'thérapie', 'régime'], 'iu', true),
  },
  it: {
    single: new RegExp(`(\\d{1,2})[°º]? (${alt('it')})`, 'gi'),
    range: new RegExp(`(\\d{1,2})[°º]? (?:al |all’|all'|e |ed )\\d{1,2}[°º]? (${alt('it')})`, 'gi'),
    order: 'dm',
    keyword: (s) => new RegExp(`oroscopo ${s} 2027`, 'i'),
    informal: words(['tu', 'ti', 'te', 'tuo', 'tua', 'tuoi', 'tue']),
    // Courtesy form, capitalised (the texts avoid starting a sentence with "Lei" = she).
    formal: words(['Lei', 'Suo', 'Sua', 'Suoi', 'Sue', 'Voi'], 'u'),
    banned: words(['accadrà', 'succederà', 'garantit', 'medico', 'terapi', 'dieta'], 'iu', true),
  },
  es: {
    single: new RegExp(`(\\d{1,2}) de (${alt('es')})`, 'gi'),
    range: new RegExp(`(\\d{1,2}) (?:al|y|a) \\d{1,2} de (${alt('es')})`, 'gi'),
    order: 'dm',
    keyword: (s) => new RegExp(`horóscopo (?:de )?${s} 2027`, 'i'),
    informal: words(['tú', 'tu', 'tus', 'te', 'ti', 'contigo']),
    formal: words(['usted', 'ustedes']),
    banned: words(['pasará', 'sucederá', 'garantiz', 'médico', 'terapi', 'dieta'], 'iu', true),
  },
  tr: {
    single: new RegExp(`(\\d{1,2}) (${alt('tr')})`, 'g'),
    range: new RegExp(`(\\d{1,2})\\s*(?:–|-| ile )\\s*\\d{1,2} (${alt('tr')})`, 'g'),
    order: 'dm',
    keyword: (s) => new RegExp(`${s} burcu 2027 yorumu`, 'iu'),
    informal: words(['sen', 'senin', 'sana', 'seni', 'sende', 'senden', 'kendin'], 'iu', true),
    // "-siniz" verb endings and "siz" pronouns; "ikiniz" (you two) stays allowed.
    formal: /\p{L}(?:sınız|siniz|sunuz|sünüz)(?!\p{L})|(?<!\p{L})(?:siz|sizin|size|sizi|sizinle)(?!\p{L})/iu,
    banned: words(['kesinlikle olacak', 'garanti', 'doktor', 'terapi', 'diyet'], 'iu', true),
  },
}

/** Zurich days ("YYYY-MM-DD") a paragraph quotes, ranges included ("7. bis 28. Oktober" → 7 and 28). */
function quotedDays(locale: Locale, text: string): string[] {
  const rules = RULES[locale]
  const key = (day: string, month: string, end: number) => {
    const m = MONTHS[locale].findIndex((n) => n.toLowerCase() === month.toLowerCase()) + 1
    // "13. Dezember 2026": a date of the previous year names its year.
    const year = /^,?(?: de)? 2026/.test(text.slice(end)) ? 2026 : 2027
    return `${year}-${String(m).padStart(2, '0')}-${day.padStart(2, '0')}`
  }
  const out: string[] = []
  for (const re of [rules.single, rules.range]) {
    for (const m of text.matchAll(re)) {
      const [day, month] = rules.order === 'dm' ? [m[1], m[2]] : [m[2], m[1]]
      out.push(key(day, month, m.index! + m[0].length))
    }
  }
  return out
}

/** Zurich days of every computed event of 2027 and the turn of the year before. */
function eventDays(zone: CalendarZone = TIME_ZONE): Set<string> {
  const days = new Set<string>()
  const add = (iso: string | null) => {
    if (iso) days.add(zoneDayKey(new Date(iso), zone))
  }
  for (const planet of YEAR_PLANETS) {
    for (const s of sky.stays[planet]) {
      add(s.start)
      add(s.end)
    }
    for (const r of sky.retrogrades[planet]) {
      add(r.start.time)
      add(r.end.time)
    }
  }
  for (const e of sky.eclipses) add(e.time)
  return days
}

const signText = (texts: YearlyTexts, sign: Sign) => {
  const s = texts.signs[sign]
  return [...s.summary, ...s.love, ...s.career, ...s.firstHalf, ...s.secondHalf]
}

const allText = (texts: YearlyTexts) => [
  texts.hubIntro,
  ...texts.hubOverview,
  ...ZODIAC_ORDER.flatMap((s) => [...signText(texts, s), texts.signs[s].description]),
]

/** German words and letters that must not survive in another language's text. */
const GERMAN = words(
  ['und', 'nicht', 'dein', 'deine', 'deinem', 'deinen', 'deiner', 'Januar', 'Jahreshoroskop', 'Sternzeichen', 'Steinbock', 'Wassermann', 'Widder', 'Löwe', 'Jungfrau', 'Schütze', 'Zwillinge', 'Krebs', 'Skorpion', 'Waage', 'Fische', 'Stier', 'rückläufig', 'Finsternis', 'Halbjahr', 'Merkur', 'Bereich', 'Uhr'],
  'u',
)
const GERMAN_LETTERS = /[äß]/

/** Sign names of the other languages that are neither names nor plain words in this one. */
const foreignSignNames = (locale: Locale) => {
  const own = new Set(Object.values(WESTERN_SIGN_NAMES[locale]))
  const common = new Set(['Balance', 'Lion', 'Yay', 'Cancer'])
  return [...new Set(LOCALES.filter((l) => l !== locale).flatMap((l) => Object.values(WESTERN_SIGN_NAMES[l])))].filter((n) => !own.has(n) && !common.has(n))
}

const german = yearlyTexts('de', 2027)!

describe('languages', () => {
  it('has the 2027 texts and copy in all six languages', () => {
    for (const locale of LOCALES) {
      expect(YEARLY_HOROSCOPE_YEARS[locale], locale).toEqual([2027])
      expect(yearlyTexts(locale, 2027), locale).not.toBeNull()
      expect(yearlyCopy(locale), locale).not.toBeNull()
    }
  })

  it('dates each language by its own texts (sitemap lastmod, dateModified), never "today"', () => {
    expect(german.modified.toISOString().slice(0, 10)).toBe('2026-12-08')
    for (const locale of LOCALES.filter((l) => l !== 'de')) {
      const t = yearlyTexts(locale, 2027)!
      expect(t.modified.toISOString().slice(0, 10), locale).toBe('2026-12-14')
      expect(t.published.getTime(), locale).toBeLessThanOrEqual(t.modified.getTime())
    }
  })
})

for (const locale of LOCALES) {
  const rules = RULES[locale]
  const texts = yearlyTexts(locale, 2027)!
  const names = WESTERN_SIGN_NAMES[locale]

  describe(`2027 texts (${locale})`, () => {
    it('has every section for all 12 signs, like the German texts', () => {
      expect(texts.year).toBe(2027)
      expect(texts.hubOverview).toHaveLength(german.hubOverview.length)
      for (const sign of ZODIAC_ORDER) {
        const s = texts.signs[sign]
        const de = german.signs[sign]
        expect(s.summary).toHaveLength(3)
        for (const part of ['love', 'career', 'firstHalf', 'secondHalf'] as const) expect(s[part].length, `${sign} ${part}`).toBe(de[part].length)
      }
    })

    it('has a meta description of at most 160 characters with the local keyword', () => {
      for (const sign of ZODIAC_ORDER) {
        const d = texts.signs[sign].description
        expect(d.length, `${sign}: ${d.length}`).toBeLessThanOrEqual(160)
        expect(d.length, `${sign}: ${d.length}`).toBeGreaterThan(locale === 'de' ? 110 : 120)
        expect(d, sign).toMatch(rules.keyword(names[sign]))
      }
    })

    it('quotes only dates of computed events', () => {
      const days = eventDays(zoneOf(locale))
      const wrong: string[] = []
      let quoted = 0
      for (const paragraph of allText(texts)) {
        for (const day of quotedDays(locale, paragraph)) {
          quoted++
          if (!days.has(day)) wrong.push(`${day} in: ${paragraph.slice(0, 60)}…`)
        }
      }
      expect(wrong).toEqual([])
      // The patterns have to find the dates the texts quote, or this test proves nothing.
      expect(quoted).toBeGreaterThan(200)
    })

    if (locale === 'de') {
      it('has between 420 and 750 written words per sign', () => {
        for (const sign of ZODIAC_ORDER) {
          const n = signText(texts, sign).join(' ').split(/\s+/).length
          expect(n, sign).toBeGreaterThan(420)
          expect(n, sign).toBeLessThan(750)
        }
      })
    } else {
      it('keeps the German sign’s dates and adds none of its own', () => {
        for (const sign of ZODIAC_ORDER) {
          const de = new Set(signText(german, sign).flatMap((p) => quotedDays('de', p)))
          // Venus enters Taurus on 14 May, 23:01 in Zurich: 15 May in Türkiye.
          if (locale === 'tr' && de.has('2027-05-14')) de.add('2027-05-15')
          const own = new Set(signText(texts, sign).flatMap((p) => quotedDays(locale, p)))
          expect([...own].filter((d) => !de.has(d)), sign).toEqual([])
          expect([...de].filter((d) => own.has(d)).length / de.size, sign).toBeGreaterThanOrEqual(0.75)
        }
      })

      it('is about as long as the German text', () => {
        for (const sign of ZODIAC_ORDER) {
          const chars = signText(texts, sign).join(' ').length
          const de = signText(german, sign).join(' ').length
          expect(chars / de, `${sign}: ${chars} vs ${de}`).toBeGreaterThanOrEqual(0.8)
          expect(chars / de, `${sign}: ${chars} vs ${de}`).toBeLessThanOrEqual(1.35)
          expect(signText(texts, sign).join(' ').split(/\s+/).length, sign).toBeGreaterThanOrEqual(300)
        }
      })
    }

    it('shares no sentence between two signs, and no sign reads like another with the name swapped', () => {
      const sentences = new Map<string, string>()
      const trigrams = (list: string[]) => new Set(list.slice(2).map((_, i) => list.slice(i, i + 3).join(' ')))
      const grams: Record<string, Set<string>> = {}
      for (const sign of ZODIAC_ORDER) {
        const text = signText(texts, sign).join(' ')
        // A sentence ends after a letter ("am 6. Februar" does not end one).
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
          expect(inter / (grams[a].size + grams[b].size - inter), `${a} / ${b}`).toBeLessThan(0.12)
        }
      }
    })

    it('uses the informal you and no predictive or medical wording', () => {
      for (const sign of ZODIAC_ORDER) {
        const text = signText(texts, sign).join(' ')
        expect(text, sign).toMatch(rules.informal)
        expect(text, sign).not.toMatch(rules.formal)
        expect(text, sign).not.toMatch(rules.banned)
        expect(texts.signs[sign].description, sign).not.toMatch(rules.formal)
      }
      for (const p of [texts.hubIntro, ...texts.hubOverview]) {
        expect(p).not.toMatch(rules.formal)
        expect(p).not.toMatch(rules.banned)
      }
    })

    if (locale !== 'de') {
      it('has no German left and uses the site’s own sign names', () => {
        const foreign = words(foreignSignNames(locale), 'u')
        for (const p of allText(texts)) {
          expect(p).not.toMatch(GERMAN)
          expect(p).not.toMatch(GERMAN_LETTERS)
          expect(p).not.toMatch(foreign)
        }
      })
    }
  })
}

describe('titles', () => {
  it('follows the German keyword research', () => {
    const copy = yearlyCopy('de')!
    expect(copy.hubMetaTitle(2027)).toBe('Jahreshoroskop 2027: alle 12 Sternzeichen im Überblick')
    expect(copy.signMetaTitle(2027, 'Widder')).toBe('Jahreshoroskop 2027 Widder: Liebe, Beruf & Geld')
  })

  it('puts the local keyword into the titles of the other languages', () => {
    expect(yearlyCopy('en')!.signMetaTitle(2027, 'Aries')).toBe('Aries Horoscope 2027: Love, Career & Money')
    expect(yearlyCopy('fr')!.signMetaTitle(2027, 'Bélier')).toBe('Horoscope Bélier 2027\u00a0: amour, travail et argent')
    expect(yearlyCopy('it')!.signMetaTitle(2027, 'Ariete')).toBe('Oroscopo Ariete 2027: amore, lavoro e soldi')
    expect(yearlyCopy('es')!.signMetaTitle(2027, 'Aries')).toBe('Horóscopo Aries 2027: amor, trabajo y dinero')
    expect(yearlyCopy('tr')!.signMetaTitle(2027, 'Koç')).toBe('Koç Burcu 2027 Yorumu: Aşk, Kariyer ve Para')
    expect(yearlyCopy('en')!.hubMetaTitle(2027)).toBe('Horoscope 2027: The Year Ahead for All 12 Zodiac Signs')
    expect(yearlyCopy('tr')!.hubMetaTitle(2027)).toBe('2027 Burç Yorumları: 12 Burç İçin Yıllık Yorum')
  })

  for (const locale of LOCALES) {
    it(`stays within 60 characters for every sign and carries the keyword (${locale})`, () => {
      const copy = yearlyCopy(locale)!
      for (const [sign, name] of Object.entries(WESTERN_SIGN_NAMES[locale])) {
        const title = copy.signMetaTitle(2027, name)
        expect(title.length, title).toBeLessThanOrEqual(60)
        expect(title.replace(/\s?:.*$/u, ''), sign).toMatch(RULES[locale].keyword(name))
      }
      expect(copy.hubMetaTitle(2027).length, copy.hubMetaTitle(2027)).toBeLessThanOrEqual(60)
      expect(copy.hubMetaTitle(2027)).toContain('2027')
      const d = copy.hubMetaDescription(2027)
      expect(d.length, d).toBeGreaterThanOrEqual(120)
      expect(d.length, d).toBeLessThanOrEqual(160)
    })
  }
})

describe('page copy', () => {
  for (const locale of LOCALES.filter((l) => l !== 'de')) {
    it(`has no German in the ${locale} page chrome and computed rows`, () => {
      const c = yearlyCopy(locale)!
      const intl = intlLocale(locale)
      const strings = [
        c.nav,
        c.hubTitle(2027),
        c.hubMetaTitle(2027),
        c.hubMetaDescription(2027),
        c.signTitle(2027, 'X'),
        c.signMetaTitle(2027, 'X'),
        c.linkLabel(2027, 'X'),
        c.linkTeaser(2027),
        c.eyebrow,
        c.yearPill(2027),
        c.yearTab(2027),
        c.skyTitle(2027),
        c.skyIntro,
        c.signsTitle(2027),
        c.signsIntro,
        c.readMore('X', 2027),
        c.summaryTitle(2027),
        c.loveTitle(2027),
        c.careerTitle(2027),
        c.halvesTitle,
        c.firstHalfTitle,
        c.secondHalfTitle,
        c.periodsTitle(2027),
        c.periodsIntro,
        ...Object.values(c.th),
        c.noVenusRetro(2027),
        c.methodTitle,
        ...c.method,
        c.otherSigns(2027),
        c.relatedTitle,
        ...c.related.retrogrades(2027),
        ...c.related.moonCalendar,
        ...c.related.daily,
        ...c.related.profile('X'),
        c.backToHub(2027),
        c.hubCta(2027),
        ...ZODIAC_ORDER.flatMap((s) => signRows(sky, s, c, intl).map((r) => `${r.when} ${r.what} ${r.forYou}`)),
        ...skyFacts(sky, c, intl).map((f) => `${f.label} ${f.text}`),
      ]
      for (const s of strings) {
        expect(s).not.toMatch(GERMAN)
        expect(s).not.toMatch(GERMAN_LETTERS)
        expect(s).not.toMatch(RULES[locale].formal)
      }
    })
  }
})

describe('computed rows', () => {
  const copy = yearlyCopy('de')!

  it('words the key periods of Leo from the sky', () => {
    const rows = signRows(sky, 'leo', copy, 'de-DE')
    expect(rows[0]).toMatchObject({ when: '13. Dezember 2026 – 13. April', what: 'Jupiter rückläufig (im Löwen)', strong: true })
    expect(rows.find((r) => r.what.startsWith('Totale Sonnenfinsternis'))).toMatchObject({ when: '2. August', what: 'Totale Sonnenfinsternis im Löwen (9°)' })
    expect(rows.find((r) => r.what === 'Jupiter in der Jungfrau')).toMatchObject({ when: 'ab 26. Juli', forYou: '2. Bereich: Geld, Besitz und Selbstwert' })
    expect(rows.find((r) => r.what === 'Saturn im Widder')).toMatchObject({ when: 'das ganze Jahr', forYou: '9. Bereich: Reisen, Weiterbildung und Weltbild (Trigon zu deinem Zeichen)' })
  })

  it('words the same rows in every language', () => {
    const leo = (locale: Locale) => signRows(sky, 'leo', yearlyCopy(locale)!, intlLocale(locale))
    expect(leo('en')[0]).toMatchObject({ when: 'December 13, 2026 – April 13', what: 'Jupiter retrograde (in Leo)' })
    expect(leo('en').find((r) => r.what === 'Jupiter in Virgo')).toMatchObject({ when: 'from July 26', forYou: '2nd house: money, possessions and self-worth' })
    expect(leo('fr').find((r) => r.what.startsWith('Mars rétrograde'))).toMatchObject({ when: '10 janvier – 1er avril', what: 'Mars rétrograde (en Vierge → en Lion)' })
    expect(leo('it').find((r) => r.what === 'Giove in Leone')).toMatchObject({ when: 'fino al 26 luglio' })
    expect(leo('it').find((r) => r.what.startsWith('Marte retrogrado'))!.when).toBe('10 gennaio – 1° aprile')
    expect(leo('es').find((r) => r.what.startsWith('Eclipse total'))).toMatchObject({ when: '2 de agosto', what: 'Eclipse total de Sol en Leo (9°)' })
    expect(leo('tr').find((r) => r.what === 'Satürn Koç burcunda')).toMatchObject({ when: 'bütün yıl', forYou: '9. ev: seyahat, eğitim ve dünya görüşü (burcuna üçgen açıda)' })
  })

  it('summarises the year for the hub', () => {
    const facts = Object.fromEntries(skyFacts(sky, copy, 'de-DE').map((f) => [f.label, f.text]))
    expect(facts.Jupiter).toBe('im Löwen bis 26. Juli, in der Jungfrau ab 26. Juli; rückläufig 13. Dezember 2026 – 13. April (im Löwen)')
    expect(facts.Venus).toBe('Venus läuft 2027 nicht rückläufig.')
    expect(facts['Merkur rückläufig']).toBe(
      '9. Februar – 3. März (in den Fischen → im Wassermann) · 10. Juni – 4. Juli (im Krebs → in den Zwillingen) · 7. Oktober – 28. Oktober (im Skorpion → in der Waage)',
    )
    const en = Object.fromEntries(skyFacts(sky, yearlyCopy('en')!, 'en').map((f) => [f.label, f.text]))
    expect(en.Jupiter).toBe('in Leo until July 26, in Virgo from July 26; retrograde December 13, 2026 – April 13 (in Leo)')
    expect(en.Venus).toBe('Venus does not go retrograde in 2027.')
  })
})
