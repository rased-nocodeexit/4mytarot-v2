import { describe, expect, it } from 'vitest'
import {
  VARIANT_FIELDS,
  attemptTemperatures,
  buildCodeOutput,
  buildDePrompt,
  buildTrPrompt,
  estimatedMinutes,
  extractJson,
  firstVariant,
  parseVariantResponse,
  progressPercent,
  repairJson,
  validateVariants,
  type CardVariants,
  type VariantCardInput,
} from './variantPrompts'

const card: VariantCardInput = {
  id: 0,
  name: 'Der Narr',
  nameTr: 'Deli',
  keywords: ['Neuanfang', 'Freiheit'],
  keywordsTr: ['yeni başlangıçlar', 'özgür ruh'],
  upright: 'Aufrecht-Text',
  reversed: 'Umgekehrt-Text',
  advice: 'Rat-Text',
  loveContext: 'Liebe-Text',
  careerContext: 'Beruf-Text',
  spiritualContext: 'Spirit-Text',
}

const variants = (n: number): CardVariants =>
  Object.fromEntries(VARIANT_FIELDS.map((f) => [f, Array.from({ length: n }, (_, i) => `${f} ${i + 1}`)])) as CardVariants

describe('prompts', () => {
  it('builds the German prompt with all base texts (v1 wording)', () => {
    const p = buildDePrompt(card)
    expect(p.system).toContain('6 verschiedene Textvarianten')
    expect(p.system).toContain('(Empathisch)')
    expect(p.user).toContain('"Der Narr"')
    expect(p.user).toContain('- Schlüsselwörter: Neuanfang, Freiheit')
    expect(p.user).toContain('- Spiritueller Kontext: Spirit-Text')
  })

  it('builds the Turkish prompt with Turkish name/keywords and German references', () => {
    const p = buildTrPrompt(card)
    expect(p.system).toContain('5 farklı Türkçe metin varyantı')
    expect(p.user.startsWith('"Deli" (Der Narr)')).toBe(true)
    expect(p.user).toContain('Türkçe anahtar kelimeler: yeni başlangıçlar, özgür ruh')
    expect(p.user).toContain('- Ters (Reversed): Umgekehrt-Text')
  })

  it('falls back to the German name and keywords for Turkish', () => {
    const p = buildTrPrompt({ ...card, nameTr: undefined, keywordsTr: [] })
    expect(p.user.startsWith('"Der Narr" (Der Narr)')).toBe(true)
    expect(p.user).toContain('Türkçe anahtar kelimeler: Neuanfang, Freiheit')
  })

  it('retries Turkish once with a lower temperature', () => {
    expect(attemptTemperatures('de')).toEqual([0.8])
    expect(attemptTemperatures('tr')).toEqual([0.8, 0.5])
  })

  it('takes the first variant of array fields', () => {
    expect(firstVariant(['a', 'b'])).toBe('a')
    expect(firstVariant('x')).toBe('x')
    expect(firstVariant(undefined)).toBe('')
  })
})

describe('parsing', () => {
  it('extracts JSON from code fences', () => {
    expect(extractJson('```json\n{"a":1}\n```')).toBe('{"a":1}')
    expect(extractJson('```\n{"a":1}```')).toBe('{"a":1}')
    expect(extractJson('{"a":1}')).toBe('{"a":1}')
  })

  it('repairs trailing commas, missing commas and zero-width characters', () => {
    expect(JSON.parse(repairJson('{"a": ["x", "y",],}'))).toEqual({ a: ['x', 'y'] })
    expect(JSON.parse(repairJson('{"a": ["x"\n"y"]\n"b": []}'))).toEqual({ a: ['x', 'y'], b: [] })
    expect(JSON.parse(repairJson('﻿{"a": 1}'))).toEqual({ a: 1 })
  })

  it('validates the six fields', () => {
    expect(validateVariants(variants(6))).toBe(true)
    expect(validateVariants(variants(6), 5)).toBe(false)
    expect(validateVariants(variants(5), 5)).toBe(true)
    expect(validateVariants({ ...variants(6), advice: ['ok', ' '] })).toBe(false)
    expect(validateVariants({ ...variants(6), advice: undefined })).toBe(false)
    expect(validateVariants([])).toBe(false)
    expect(validateVariants(null)).toBe(false)
  })

  it('parses a German answer with any number of variants', () => {
    const r = parseVariantResponse('```json\n' + JSON.stringify(variants(6)) + '\n```', 'de')
    expect(r.ok && r.variants.upright).toHaveLength(6)
  })

  it('requires exactly 5 Turkish variants and repairs the JSON first', () => {
    const json = JSON.stringify(variants(5), null, 2).replace(/"\n(\s*)\]/g, '",\n$1]')
    const r = parseVariantResponse(json, 'tr')
    expect(r.ok).toBe(true)
    expect(parseVariantResponse(JSON.stringify(variants(6)), 'tr')).toEqual({ ok: false, reason: 'shape' })
  })

  it('reports empty and broken answers', () => {
    expect(parseVariantResponse('  ', 'de')).toEqual({ ok: false, reason: 'empty' })
    expect(parseVariantResponse('not json', 'de')).toEqual({ ok: false, reason: 'json' })
  })

  it('trims the variants', () => {
    const v = variants(6)
    v.upright[0] = '  padded  '
    const r = parseVariantResponse(JSON.stringify(v), 'de')
    expect(r.ok && r.variants.upright[0]).toBe('padded')
  })
})

describe('progress', () => {
  it('estimates ~2 s per remaining card (v1)', () => {
    expect(estimatedMinutes(78, 0)).toBe(3)
    expect(estimatedMinutes(78, 78)).toBe(0)
    expect(estimatedMinutes(78, 77)).toBe(1)
  })
  it('computes the percentage', () => {
    expect(progressPercent(39, 78)).toBe(50)
    expect(progressPercent(0, 0)).toBe(0)
  })
})

describe('code output', () => {
  const result = (cardId: number) => ({ cardId, cardName: `C${cardId}`, name: `Name ${cardId}`, keywords: ['k'], variants: variants(2) })

  it('writes the v1 translation table source with section comments', () => {
    const code = buildCodeOutput([result(22), result(0)], 'de')
    expect(code.startsWith("import { TarotCardTranslation } from './types';\n\nexport const tarotDE: Record<number, TarotCardTranslation> = {\n  // Major Arcana (0-21)\n")).toBe(true)
    expect(code.indexOf('  0: {')).toBeLessThan(code.indexOf('// Minor Arcana - Wands (22-35)'))
    expect(code).toContain('    name: "Name 22",\n    keywords: ["k"],\n    upright: ["upright 1","upright 2"],')
    expect(code.trimEnd().endsWith('};')).toBe(true)
  })

  it('uses the Turkish export name', () => {
    expect(buildCodeOutput([], 'tr')).toContain('export const trTarotTranslations')
  })
})
