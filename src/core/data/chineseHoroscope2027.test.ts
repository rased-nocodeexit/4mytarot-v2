/**
 * The 2027 texts (Year of the Fire Goat) in all six languages: complete for all twelve
 * animals, within the length range, no shared sentences and no two animals that read like the
 * same text with the name swapped (scaled-content check), nothing copied from the animal
 * page's explainer, no predictive, health or money wording, informal address, no German left
 * outside German; the hub facts (New Year date, times of the new moon per market, Lantern
 * Festival, duration) match the year table and the sky; titles, descriptions and headings carry
 * the keyword and read grammatically.
 */
import * as fs from 'node:fs'
import * as path from 'node:path'
import { MakeTime, SearchMoonPhase } from 'astronomy-engine'
import { describe, expect, it } from 'vitest'
import { de } from '@core/i18n/translations/de'
import { en } from '@core/i18n/translations/en'
import { es } from '@core/i18n/translations/es'
import { fr } from '@core/i18n/translations/fr'
import { it as itT } from '@core/i18n/translations/it'
import { tr } from '@core/i18n/translations/tr'
import { CHINESE_HOROSCOPE_META } from './astroSeoMeta'
import { chineseHoroscope2027, type ChineseSign, type Chinese2027Texts } from './chineseHoroscope2027'
import { chineseYearOfDate, chineseYearRow, formatDateDe } from './chineseNewYear'
import { chineseSignH1, signWithArticle, yearOfSign } from './chineseSignGrammar'
import { CHINESE_ZODIAC_SIGNS, getSignYears } from './chineseZodiacSigns'

type Lang = 'de' | 'en' | 'es' | 'fr' | 'it' | 'tr'
const ALL: Lang[] = ['de', 'en', 'es', 'fr', 'it', 'tr']
const NEW: Exclude<Lang, 'de'>[] = ['en', 'es', 'fr', 'it', 'tr']
const ANIMALS = CHINESE_ZODIAC_SIGNS.map((s) => s.key as ChineseSign)
const TRANSLATIONS: Record<Lang, Record<string, unknown>> = { de, en, es, fr, it: itT, tr }
const nameOf = (lang: Lang, a: ChineseSign) => TRANSLATIONS[lang][`chineseZodiac.${a}`] as string
const T = (lang: Lang) => chineseHoroscope2027(lang)!

/** Whole word / phrase match that also works for Turkish letters (JS \b is ASCII only). */
const words = (alts: string, flags = 'iu') => new RegExp(`(?<![\\p{L}\\p{N}])(?:${alts})(?![\\p{L}\\p{N}])`, flags)
const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length

function animalText(t: Chinese2027Texts, a: ChineseSign): string {
  const x = t.animals[a]
  return [x.intro, x.love, x.career, x.family, x.wellbeing, x.tradition ?? '', x.mantra, x.question].join(' ')
}
function hubText(t: Chinese2027Texts): string {
  return [
    t.hubH1,
    t.hubIntro ?? '',
    t.bannerTitle,
    t.bannerText,
    t.newYearTitle,
    ...t.newYear,
    t.tableTitle,
    t.tableIntro,
    t.calculatorNote,
    t.relationsTitle,
    ...t.newYearFacts.flatMap((f) => [f.label, f.value]),
    ...Object.values(t.labels),
  ].join(' ')
}

/** Per-language rules: keywords, informal address, banned wording, quotes. */
const RULES: Record<
  Exclude<Lang, 'de'>,
  {
    hubKeyword: RegExp
    signKeyword: RegExp
    goat: string
    saturday: RegExp
    informal: RegExp
    formal: RegExp
    banned: RegExp
    money: RegExp
    places: RegExp[]
    mantra: RegExp
  }
> = {
  en: {
    hubKeyword: /chinese horoscope 2027/i,
    signKeyword: /chinese zodiac/i,
    goat: 'Goat',
    saturday: /Saturday/,
    informal: words('you|your|yourself'),
    formal: words('thee|thou|one should|one must'),
    banned: words("you will|you'll|will bring|will happen|guaranteed?|for sure|illness|disease|doctor|diet|medication|cure|bad luck|misfortune|lottery"),
    money: words('money|savings|budget|invest(?:ing|ment|ments)?|stocks?|crypto|salary|finances?|financial|spending'),
    places: [/New York|Eastern/, /Los Angeles|Pacific/, /London|UK|Britain/],
    mantra: /^“[^“”]+”$/,
  },
  es: {
    hubKeyword: /horóscopo chino 2027/i,
    signKeyword: /horóscopo chino/i,
    goat: 'Cabra',
    saturday: /sábado/,
    informal: words('tú|te|ti|tu|tus|contigo'),
    formal: words('usted|ustedes'),
    banned: words('(?!atrás|detrás)\\p{L}+rás|garantizad[oa]s?|seguro que|enfermedad(?:es)?|médic[oa]s?|dieta|medicamentos?|lotería|mala suerte|desgracias?'),
    money: words('dinero|ahorros?|presupuesto|invertir|inversi(?:ón|ones)|salario|finanzas|gastos?'),
    places: [/España|Madrid/, /México/, /Argentina|Buenos Aires/, /Colombia|Bogotá/],
    mantra: /^(“[^“”]+”|«[^«»]+»)$/,
  },
  fr: {
    hubKeyword: /horoscope chinois 2027/i,
    signKeyword: /signe chinois|horoscope chinois/i,
    goat: 'Chèvre',
    saturday: /samedi/,
    informal: words("tu|te|toi|ton|ta|tes|t'|t’"),
    formal: words('vous|votre|vos'),
    banned: words('tu \\p{L}+ras|garantie?s?|maladies?|médecins?|régimes?|médicaments?|loterie|malchance|malheurs?'),
    money: words('budget|épargne|investir|investissements?|placements?|dépenses?|salaire|finances?'),
    places: [/France|Paris/, /Belgique|Bruxelles/, /Suisse|Genève|Zurich/, /Canada|Québec|Montréal/],
    mantra: /^«[\s  ][^«»]+[\s  ]»$/,
  },
  it: {
    hubKeyword: /oroscopo cinese 2027/i,
    signKeyword: /oroscopo cinese|segno cinese/i,
    goat: 'Capra',
    saturday: /sabato/,
    informal: words('tu|ti|tuo|tua|tuoi|tue|te'),
    formal: words('Lei|vostro|vostra|vostri|voi', 'u'),
    banned: words('\\p{L}+rai|garantit[oaie]|malattie?|medic[oi]|dieta|farmac[oi]|lotteria|sfortuna|disgrazie?'),
    money: words('soldi|risparmi(?:o)?|investire|investiment[oi]|budget|spese|stipendio|finanze'),
    places: [/Italia|Roma|Milano/],
    mantra: /^(«[^«»]+»|“[^“”]+”)$/,
  },
  tr: {
    hubKeyword: /çin burçları 2027|çin burcu 2027/i,
    signKeyword: /çin burcu/i,
    goat: 'Keçi',
    saturday: /Cumartesi/,
    informal: words('sen|senin|sana|seni|sende|kendin|kendine|kendini'),
    formal: /(?<![\p{L}])(?:siz|sizin|size|sizi|sizce)(?![\p{L}])|\p{L}+(?:sınız|siniz|sunuz|sünüz)(?![\p{L}])/iu,
    banned: /\p{L}+(?:acaksın|eceksin)(?![\p{L}])|(?<![\p{L}])(?:kesinlikle|garanti|hastalık|doktor|diyet|ilaç|piyango|uğursuzluk)(?![\p{L}])/iu,
    money: words('para|parası|paranı|birikim|yatırım|bütçe|maaş|harcama'),
    places: [/Türkiye|İstanbul/],
    mantra: /^“[^“”]+”$/,
  },
}

/** German leftovers in a non-German text. */
const GERMAN = words('und|der|das|nicht|ist|mit|für|Ziege|Jahr|eine|sich|auch|Feuer|Neujahr', 'u')

describe('Chinese horoscope 2027 texts', () => {
  it('exist in all six languages', () => {
    for (const lang of ALL) expect(chineseHoroscope2027(lang), lang).not.toBeNull()
  })

  for (const lang of ALL) {
    describe(lang, () => {
      const t = T(lang)

      it('has every part for all 12 animals, within the length range', () => {
        expect(Object.keys(t.animals).sort()).toEqual([...ANIMALS].sort())
        for (const a of ANIMALS) {
          const x = t.animals[a]
          for (const part of [x.relation, x.intro, x.love, x.career, x.family, x.wellbeing, x.mantra, x.question]) expect(part.trim().length, a).toBeGreaterThan(0)
          expect(wordCount(x.intro), `${a} intro`).toBeGreaterThanOrEqual(50)
          expect(wordCount(x.love), `${a} love`).toBeGreaterThanOrEqual(50)
          expect(wordCount(x.career), `${a} career`).toBeGreaterThanOrEqual(50)
          expect(wordCount(x.family), `${a} family`).toBeGreaterThanOrEqual(40)
          expect(wordCount(x.wellbeing), `${a} wellbeing`).toBeGreaterThanOrEqual(30)
          expect(x.question.trim().endsWith('?'), a).toBe(true)
          if (lang === 'es') expect(x.question.startsWith('¿'), a).toBe(true)
          if (lang === 'de') expect(x.mantra).toMatch(/^„.+“$/)
          else expect(x.mantra, a).toMatch(RULES[lang].mantra)
          const n = wordCount(animalText(t, a))
          expect(n, `${a}: ${n} words`).toBeGreaterThanOrEqual(lang === 'de' ? 350 : 380)
          expect(n, `${a}: ${n} words`).toBeLessThanOrEqual(lang === 'de' ? 500 : 620)
          if (lang !== 'de') {
            expect(x.tradition, a).toBeTruthy()
            expect(wordCount(x.tradition!), `${a} tradition`).toBeGreaterThanOrEqual(40)
            // The lucky numbers are the ones the page lists below the section.
            for (const num of CHINESE_ZODIAC_SIGNS.find((s) => s.key === a)!.luckyNumbers) {
              expect(x.tradition!, `${a} lucky ${num}`).toMatch(new RegExp(`(?<!\\d)${num}(?!\\d)`))
            }
          }
        }
      })

      it('shares no sentence between two animals, and no animal reads like another', () => {
        const seen = new Map<string, string>()
        const trigrams = (text: string) => {
          const w = text
            .toLowerCase()
            .replace(/[^\p{L}\p{N} ]/gu, ' ')
            .split(/\s+/)
            .filter(Boolean)
          return new Set(w.slice(2).map((_, i) => w.slice(i, i + 3).join(' ')))
        }
        const grams: Record<string, Set<string>> = {}
        for (const a of ANIMALS) {
          for (const sentence of animalText(t, a).split(/(?<=[.!?…“”»])\s+/)) {
            const key = sentence.toLowerCase().trim()
            if (key.length < 40) continue
            expect(seen.get(key), `"${sentence}" in ${a} and ${seen.get(key)}`).toBeUndefined()
            seen.set(key, a)
          }
          grams[a] = trigrams(animalText(t, a))
        }
        const limit = lang === 'de' ? 0.08 : 0.1
        for (const a of ANIMALS) {
          for (const b of ANIMALS) {
            if (a >= b) continue
            const inter = [...grams[a]].filter((g) => grams[b].has(g)).length
            expect(inter / (grams[a].size + grams[b].size - inter), `${a} / ${b}`).toBeLessThan(limit)
          }
        }
      })

      it('copies no sentence from the animal page explainer', () => {
        for (const a of ANIMALS) {
          const file = path.resolve(__dirname, `../../../content/pages/${lang}/chinese-${a}.md`)
          if (!fs.existsSync(file)) continue
          const md = fs.readFileSync(file, 'utf8').toLowerCase()
          for (const sentence of animalText(t, a).split(/(?<=[.!?…])\s+/)) {
            const key = sentence.toLowerCase().trim()
            if (key.length >= 40) expect(md.includes(key), `${a}: "${sentence}"`).toBe(false)
          }
        }
      })

      if (lang !== 'de') {
        const r = RULES[lang]
        it('reflects instead of predicting, without health or money advice', () => {
          for (const a of ANIMALS) {
            expect(animalText(t, a), a).not.toMatch(r.banned)
            expect(animalText(t, a), a).not.toMatch(r.money)
          }
          expect(hubText(t)).not.toMatch(r.banned)
          expect(hubText(t)).not.toMatch(r.money)
        })

        it('speaks informally and has no German left', () => {
          for (const a of ANIMALS) {
            const text = animalText(t, a)
            expect(text, a).toMatch(r.informal)
            expect(text, a).not.toMatch(r.formal)
            expect(text, a).not.toMatch(GERMAN)
            expect(t.animals[a].relation, a).not.toMatch(GERMAN)
            if (lang !== 'tr') expect(text, a).not.toMatch(/[äöüß]/i)
          }
          expect(hubText(t)).not.toMatch(r.formal)
          expect(hubText(t)).not.toMatch(GERMAN)
        })
      }
    })
  }
})

describe('hub', () => {
  const row = chineseYearRow(2027)!
  const lantern = (() => {
    const d = new Date(`${row.start}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + 14) // 15th day of the first month
    return d.toISOString().slice(0, 10)
  })()

  it('German: names the New Year date of the year table', () => {
    const texts = T('de')
    expect(row).toMatchObject({ sign: 'goat', element: 'fire', start: '2027-02-06' })
    expect(texts.bannerTitle).toBe(`2027: Jahr der Feuer-Ziege (ab ${formatDateDe(row.start, false)})`)
    expect(texts.bannerText).toContain(formatDateDe(row.start))
    expect(texts.bannerText).toContain(formatDateDe(row.end))
    expect(new Date(`${row.start}T12:00:00Z`).getUTCDay()).toBe(6) // "Samstag, den 6. Februar"
    expect(texts.newYear[0]).toContain('Samstag, den 6. Februar')
    expect(texts.newYear[0]).toContain(formatDateDe(chineseYearRow(1967)!.start))
    expect(texts.newYearTitle).toBe('Chinesisches Neujahr 2027: Datum und Tier')
    const facts = Object.fromEntries(texts.newYearFacts.map((f) => [f.label, f.value]))
    expect(facts.Datum).toBe(`Samstag, ${formatDateDe(row.start)}`)
    expect(facts.Dauer).toBe(`${formatDateDe(row.start)} bis ${formatDateDe(row.end)}`)
    expect(facts.Laternenfest).toBe(formatDateDe(lantern))
  })

  it('German: keeps titles and descriptions within the limits', () => {
    const texts = T('de')
    // CHINESE_HOROSCOPE_META reads its year when loaded; the 2027 wording applies from November 2026.
    const meta = CHINESE_HOROSCOPE_META.de
    expect(meta.title.length).toBeLessThanOrEqual(60)
    expect(meta.description.length).toBeGreaterThanOrEqual(120)
    expect(meta.description.length).toBeLessThanOrEqual(160)
    if (meta.title.includes('2027')) expect(texts.hubMeta).toEqual(meta)
    expect(texts.hubMeta.title.length).toBeLessThanOrEqual(60)
    expect(texts.hubH1).toContain('2027')
    expect(texts.animalTitle('goat', 'Ziege')).toBe('Ziege im Jahr der Feuer-Ziege 2027')
    expect(texts.tableTitle.length).toBeLessThanOrEqual(70)
  })

  // The new moon that opens the year, in local time: every clock time the hub quotes must be one of these.
  const newMoon = SearchMoonPhase(0, MakeTime(new Date('2027-02-01T00:00:00Z')), 10)!.date
  const ZONES = [
    'Asia/Shanghai',
    'Europe/Madrid',
    'Atlantic/Canary',
    'America/Mexico_City',
    'America/Bogota',
    'America/Lima',
    'America/Argentina/Buenos_Aires',
    'America/Santiago',
    'America/Caracas',
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Europe/Brussels',
    'Europe/Zurich',
    'America/Toronto',
    'America/Vancouver',
    'Europe/Rome',
    'Europe/Istanbul',
    'UTC',
  ]
  const localTimes = new Set(
    ZONES.map((timeZone) => {
      const p = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(newMoon)
      return `${Number(p.find((x) => x.type === 'hour')!.value)}:${p.find((x) => x.type === 'minute')!.value}`
    }),
  )

  for (const lang of NEW) {
    const t = T(lang)
    const r = RULES[lang]

    it(`${lang}: meta, H1 and headings carry the keyword and 2027`, () => {
      expect(t.hubMeta.title.length, t.hubMeta.title).toBeLessThanOrEqual(60)
      expect(t.hubMeta.title).toMatch(r.hubKeyword)
      expect(t.hubMeta.description.length, t.hubMeta.description).toBeGreaterThanOrEqual(120)
      expect(t.hubMeta.description.length, t.hubMeta.description).toBeLessThanOrEqual(155)
      expect(t.hubMeta.description).toMatch(r.hubKeyword)
      expect(t.hubH1).toMatch(r.hubKeyword)
      expect(t.hubH1).toContain(r.goat)
      expect(t.bannerTitle).toContain('2027')
      expect(t.bannerTitle).toContain(r.goat)
      expect(t.newYearTitle).toContain('2027')
      expect(t.tableTitle).toContain('1930')
      expect(t.tableTitle).toContain('2031')
      expect(t.tableTitle.length).toBeLessThanOrEqual(70)
      for (const a of ANIMALS) {
        const name = nameOf(lang, a)
        const h1 = t.animalH1!(a, name)
        expect(h1, a).toContain(name)
        expect(h1, a).toContain('2027')
        expect(h1, a).toMatch(r.signKeyword)
        const title = t.animalMeta!.title(a, name)
        expect(title.length, title).toBeLessThanOrEqual(60)
        expect(title, a).toContain(name)
        expect(title, a).toContain('2027')
        expect(title, a).toMatch(r.signKeyword)
        const years = [...getSignYears(a, 4)].sort((x, y) => x - y).join(', ')
        const description = t.animalMeta!.description(a, name, years)
        expect(description.length, description).toBeGreaterThanOrEqual(120)
        expect(description.length, description).toBeLessThanOrEqual(155)
        expect(description, a).toContain(name)
        expect(description, a).toMatch(r.signKeyword)
        expect(description, a).toContain('2027')
        const heading = t.animalTitle(a, name)
        expect(heading, a).toContain(name)
        expect(heading, a).toContain('2027')
        expect(heading, a).not.toMatch(/\//)
        if (lang !== 'tr') expect(heading.toLowerCase(), a).toContain(signWithArticle(lang, a, name).toLowerCase())
      }
    })

    it(`${lang}: the New Year facts match the year table and the sky`, () => {
      const fmt = t.formatDate
      const all = [t.bannerTitle, t.bannerText, ...t.newYear, ...t.newYearFacts.map((f) => f.value)].join(' ')
      expect(fmt(row.start)).toMatch(/6/)
      expect(fmt(row.start)).toContain('2027')
      expect(all).toContain(fmt(row.start))
      expect(all).toContain(fmt(row.end))
      expect(all).toContain(fmt(lantern))
      expect(all).toContain(fmt(chineseYearRow(1967)!.start))
      expect(all).toContain('2087')
      expect(all).toMatch(r.saturday)
      expect(all).toMatch(/Dīng Wèi|Ding Wei/)
      for (const place of r.places) expect(t.newYear.join(' '), String(place)).toMatch(place)
      // Every clock time quoted is the new moon in one of the markets' time zones.
      const quoted = [...t.newYear.join(' ').matchAll(/(?<![\d.,])(\d{1,2})(?:[:.]|\s?h\s?)(\d{2})(?:\s?([ap])\.?m\.?)?(?!\d)/gi)]
      expect(quoted.length).toBeGreaterThan(0)
      for (const m of quoted) {
        let h = Number(m[1])
        if (m[3]?.toLowerCase() === 'p' && h < 12) h += 12
        if (m[3]?.toLowerCase() === 'a' && h === 12) h = 0
        expect(localTimes.has(`${h}:${m[2]}`), `${m[0]} (known: ${[...localTimes].join(', ')})`).toBe(true)
      }
      expect(t.calculatorNote.length).toBeGreaterThan(20)
      for (const id of [t.anchors.year(1990), t.anchors.animal, t.anchors.newYear, t.anchors.table]) expect(id).toMatch(/^[a-z0-9-]+$/)
      expect(t.labels.tradition).toBeTruthy()
    })

    it(`${lang}: year headings are grammatical`, () => {
      for (const a of ANIMALS) {
        const name = nameOf(lang, a)
        for (const text of [yearOfSign(lang, a, name), yearOfSign(lang, a, name, true), chineseSignH1(lang, name), t.animalTitle(a, name)]) {
          expect(text, a).not.toMatch(/(del\/de la|du\/de la|del\/della|des\/der)|\//)
          expect(text, a).toContain(name)
        }
      }
    })
  }

  it('switches from the Fire Horse to the Fire Goat on 6 February 2027 (Beijing date)', () => {
    expect(chineseYearOfDate('2027-01-15')).toMatchObject({ year: 2026, sign: 'horse', element: 'fire' })
    expect(chineseYearOfDate('2027-02-05')).toMatchObject({ year: 2026, sign: 'horse', end: '2027-02-05' })
    expect(chineseYearOfDate('2027-02-06')).toMatchObject({ year: 2027, sign: 'goat', element: 'fire', yinYang: 'yin' })
    expect(chineseYearOfDate('2028-01-25')).toMatchObject({ year: 2027, sign: 'goat' })
    expect(chineseYearOfDate('2028-01-26')).toMatchObject({ year: 2028, sign: 'monkey' })
  })

  it('builds every "year of" heading with the animal\'s own article', () => {
    expect(yearOfSign('en', 'horse', 'Horse')).toBe('Year of the Horse')
    expect(yearOfSign('en', 'goat', 'Goat', true)).toBe('Years of the Goat')
    expect(yearOfSign('es', 'horse', 'Caballo')).toBe('Año del Caballo')
    expect(yearOfSign('es', 'goat', 'Cabra', true)).toBe('Años de la Cabra')
    expect(yearOfSign('es', 'snake', 'Serpiente')).toBe('Año de la Serpiente')
    expect(yearOfSign('fr', 'horse', 'Cheval')).toBe('Année du Cheval')
    expect(yearOfSign('fr', 'goat', 'Chèvre', true)).toBe('Années de la Chèvre')
    expect(yearOfSign('it', 'horse', 'Cavallo')).toBe('Anno del Cavallo')
    expect(yearOfSign('it', 'tiger', 'Tigre')).toBe('Anno della Tigre')
    expect(yearOfSign('it', 'snake', 'Serpente')).toBe('Anno del Serpente')
    expect(yearOfSign('it', 'monkey', 'Scimmia', true)).toBe('Anni della Scimmia')
    expect(yearOfSign('tr', 'horse', 'At')).toBe('At Yılı')
    expect(yearOfSign('tr', 'goat', 'Keçi', true)).toBe('Keçi Yılları')
    expect(yearOfSign('de', 'horse', 'Pferd')).toBe('Jahr des Pferdes')
    expect(signWithArticle('es', 'ox', 'Buey')).toBe('el Buey')
    expect(signWithArticle('fr', 'goat', 'Chèvre')).toBe('la Chèvre')
    expect(signWithArticle('it', 'rat', 'Topo')).toBe('il Topo')
  })
})
