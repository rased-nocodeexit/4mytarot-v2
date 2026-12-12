import { describe, expect, it } from 'vitest'
import { de } from '@core/i18n/translations/de'
import { en } from '@core/i18n/translations/en'
import { es } from '@core/i18n/translations/es'
import { fr } from '@core/i18n/translations/fr'
import { it as itTable } from '@core/i18n/translations/it'
import { tr } from '@core/i18n/translations/tr'
import { LOCALES } from '@/routes/locales'
import { PRIVACY_EXTRA } from '.'

const translations: Record<string, Record<string, unknown>> = { de, en, es, fr, it: itTable, tr }
/** Every string of a language's privacy additions, joined. */
const strings = (value: unknown): string[] => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [])
const text = (locale: (typeof LOCALES)[number]) => strings(PRIVACY_EXTRA[locale]).join('\n')

describe('complete legal documents in all six languages', () => {
  it('has the same structure in every language as the German master', () => {
    const de = PRIVACY_EXTRA.de
    for (const locale of LOCALES) {
      const x = PRIVACY_EXTRA[locale]
      expect(x.address.slice(0, 2), locale).toEqual(['Sägeweg 9', '2545 Selzach'])
      expect(x.enteredItems.length, locale).toBe(de.enteredItems.length)
      expect(x.legalBases.items.length, locale).toBe(de.legalBases.items.length)
      expect(x.providers.length, locale).toBe(de.providers.length)
      expect(x.cookies.categories.length, locale).toBe(de.cookies.categories.length)
      expect(x.retention.items.length, locale).toBe(de.retention.items.length)
    }
  })

  it('names every tracking provider and cookie the site uses, in every language', () => {
    for (const locale of LOCALES) {
      const t = text(locale)
      for (const name of ['Google Tag Manager', 'Google Analytics 4', 'OpenAI', 'Conversions API', '__oppref', '__obref', '_ga', 'Stripe', 'Gemini', '4mytarot_cookie_consent']) {
        expect(t, `${locale}: ${name}`).toContain(name)
      }
    }
  })

  it('has no placeholders left in the legal texts', () => {
    for (const locale of LOCALES) {
      const legal = Object.entries(translations[locale] as Record<string, string>).filter(([key]) => key.startsWith('legal.') || key.startsWith('cookies.'))
      for (const [key, value] of legal) expect(value, `${locale} ${key}`).not.toMatch(/\[[^\]]{2,}\]/)
      expect(text(locale)).not.toMatch(/\[[^\]]{2,}\]/)
    }
  })

  it('cookie banner names the analytics and marketing tools', () => {
    for (const locale of LOCALES) {
      const t = translations[locale] as Record<string, string>
      expect(t['cookies.analyticsDesc'], locale).toContain('Google Analytics 4')
      expect(t['cookies.marketingDesc'], locale).toContain('OpenAI')
      expect(t['legal.terms.section11_2_text'], locale).toContain('Selzach')
    }
  })
})
