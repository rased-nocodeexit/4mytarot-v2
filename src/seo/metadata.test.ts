import { describe, expect, it } from 'vitest'
import { TITLE_MAX, pageTitle } from './metadata'

describe('pageTitle', () => {
  it('uses one brand suffix', () => {
    expect(pageTitle('Kontakt: Schreib uns | 4mytarot.com')).toBe('Kontakt: Schreib uns | 4mytarot')
    expect(pageTitle('Tarot FAQ – 4mytarot')).toBe('Tarot FAQ | 4mytarot')
    expect(pageTitle('Tarot   FAQ | 4mytarot')).toBe('Tarot FAQ | 4mytarot')
  })

  it('drops the suffix when the title would pass 60 characters, and never cuts words', () => {
    expect(TITLE_MAX).toBe(60)
    const fits = 'Tarot online legen: kostenlos & ohne Anmeldung | 4mytarot'
    expect(pageTitle(fits)).toBe(fits)
    // The longer .com suffix pushed this one over; the short form fits.
    expect(pageTitle('Horoscope argent Bélier : finances et prospérité | 4mytarot.com')).toBe('Horoscope argent Bélier : finances et prospérité | 4mytarot')
    expect(pageTitle('Tarot gratuit sans inscription : ce qui est inclus | 4mytarot')).toBe('Tarot gratuit sans inscription : ce qui est inclus')
    const tooLong = 'A title without a brand that is longer than sixty characters in total'
    expect(pageTitle(tooLong)).toBe(tooLong)
  })
})
