import { describe, expect, it } from 'vitest'
import { de } from '@core/i18n/translations/de'
import { en } from '@core/i18n/translations/en'
import { es } from '@core/i18n/translations/es'
import { fr } from '@core/i18n/translations/fr'
import { it as itLang } from '@core/i18n/translations/it'
import { tr } from '@core/i18n/translations/tr'
import { getAspect, getCompatibilityDetail } from '@core/data/zodiacCompatibility'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { scoreTone } from '../zodiac/tints'
import { RATINGS, RATING_MIN, compatibilityMatrix, ratingFor } from './matrix'

const KEYS = ZODIAC_SIGNS.map((s) => s.key)
const matrix = compatibilityMatrix()

describe('zodiac compatibility matrix', () => {
  it('is complete: 12 rows × 12 columns in zodiac order', () => {
    expect(Object.keys(matrix)).toEqual(KEYS)
    for (const a of KEYS) {
      expect(Object.keys(matrix[a])).toEqual(KEYS)
      for (const b of KEYS) {
        expect(RATINGS).toContain(matrix[a][b].rating)
        expect(matrix[a][b].score).toBeGreaterThanOrEqual(30)
        expect(matrix[a][b].score).toBeLessThanOrEqual(100)
      }
    }
  })

  it('is symmetric, and so is every score of the comparison tool', () => {
    for (const a of KEYS)
      for (const b of KEYS) {
        expect(matrix[a][b], `${a}/${b}`).toEqual(matrix[b][a])
        expect(getCompatibilityDetail(a, b), `${a}/${b}`).toEqual(getCompatibilityDetail(b, a))
      }
  })

  it('agrees with the comparison tool: same overall score, bands on the tool’s colour cuts', () => {
    for (const a of KEYS)
      for (const b of KEYS) {
        const { score, rating } = matrix[a][b]
        expect(score).toBe(getCompatibilityDetail(a, b)!.scores.overall)
        expect(rating).toBe(ratingFor(score))
        const tone = scoreTone(score)
        expect(tone === scoreTone(100)).toBe(rating === 'veryGood')
        expect(tone === scoreTone(RATING_MIN.good)).toBe(rating === 'good')
      }
  })

  it('agrees with the best / challenging partner lists on the sign pages', () => {
    for (const sign of ZODIAC_SIGNS) {
      for (const p of sign.compatibility.best) expect(matrix[sign.key][p].rating, `${sign.key}/${p}`).toBe('veryGood')
      for (const p of sign.compatibility.good) expect(matrix[sign.key][p].rating, `${sign.key}/${p}`).not.toBe('challenging')
      for (const p of sign.compatibility.challenging) expect(matrix[sign.key][p].rating, `${sign.key}/${p}`).toBe('challenging')
    }
  })

  it('uses all three bands and cuts them at 80 and 65', () => {
    const used = new Set(KEYS.flatMap((a) => KEYS.map((b) => matrix[a][b].rating)))
    expect([...used].sort()).toEqual([...RATINGS].sort())
    expect([ratingFor(80), ratingFor(79), ratingFor(65), ratingFor(64)]).toEqual(['veryGood', 'good', 'good', 'challenging'])
  })

  it('names the aspect from the distance on the wheel', () => {
    expect(getAspect('aries', 'aries')).toBe('conjunction')
    expect(getAspect('aries', 'taurus')).toBe('semi_sextile')
    expect(getAspect('aries', 'aquarius')).toBe('sextile')
    expect(getAspect('pisces', 'gemini')).toBe('square')
    expect(getAspect('leo', 'sagittarius')).toBe('trine')
    expect(getAspect('aries', 'virgo')).toBe('quincunx')
    expect(getAspect('libra', 'aries')).toBe('opposition')
    expect(getAspect('aries', 'x')).toBeNull()
  })
})

describe('comparison page copy', () => {
  const tables: Record<string, Record<string, unknown>> = { de, en, es, fr, it: itLang, tr }
  const text = (lang: string, key: string) => String(tables[lang][key] ?? '')

  it('uses the researched German title and description', () => {
    expect(de['zodiacComparison.meta.title']).toBe('Welche Sternzeichen passen zusammen? Tabelle & Rechner')
    expect(de['zodiacComparison.meta.description']).toBe(
      'Welche Sternzeichen passen zusammen? Zwei Zeichen wählen und Liebe, Kommunikation, Vertrauen und Werte vergleichen. Mit Tabelle aller 12 Sternzeichen.',
    )
  })

  it('keeps every title ≤ 60 and every description within 120–155 characters', () => {
    for (const lang of Object.keys(tables)) {
      expect(text(lang, 'zodiacComparison.meta.title').length, `${lang} title`).toBeLessThanOrEqual(60)
      const d = text(lang, 'zodiacComparison.meta.description').length
      expect(d, `${lang} description`).toBeGreaterThanOrEqual(120)
      expect(d, `${lang} description`).toBeLessThanOrEqual(155)
    }
  })

  it('has every table label in all six languages, with the placeholders the table fills in', () => {
    const keys = Object.keys(de).filter((k) => k.startsWith('zodiacComparison.table.'))
    expect(keys.length).toBeGreaterThan(15)
    const placeholders = (v: string) => [...v.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
    for (const lang of Object.keys(tables))
      for (const key of keys) {
        expect(text(lang, key), `${lang} ${key}`).toBeTruthy()
        expect(placeholders(text(lang, key)), `${lang} ${key}`).toEqual(placeholders(text('de', key)))
      }
  })
})
