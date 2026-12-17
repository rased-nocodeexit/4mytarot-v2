import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/routes/locales'
import { pageTitle, TITLE_MAX } from '@/seo/metadata'
import { ACCOUNT_DELETION } from './accountDeletion'

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe('account deletion page copy', () => {
  it('has the same structure in every language as the German master', () => {
    const de = ACCOUNT_DELETION.de
    for (const locale of LOCALES) {
      const c = ACCOUNT_DELETION[locale]
      expect(c.app.steps.length, locale).toBe(de.app.steps.length)
      expect(c.web.steps.length, locale).toBe(de.web.steps.length)
      expect(c.deleted.items.length, locale).toBe(de.deleted.items.length)
      expect(c.kept.items.length, locale).toBe(de.kept.items.length)
    }
  })

  it('uses exactly the placeholders the page fills', () => {
    for (const locale of LOCALES) {
      const c = ACCOUNT_DELETION[locale]
      expect(placeholders(c.web.steps.join(' ')), locale).toEqual(['confirmButton', 'dangerZone', 'deleteButton', 'profile'])
      expect(placeholders(c.email.text), locale).toEqual(['email'])
      expect(placeholders(c.privacy), locale).toEqual(['privacy'])
      expect(placeholders(c.privacyHint), locale).toEqual(['link'])
      const rest = [c.title, c.intro, ...c.app.steps, c.app.noPassword, ...c.deleted.items, ...c.kept.items, c.subscriptions.web, c.subscriptions.store]
      for (const text of rest) expect(placeholders(text), `${locale}: ${text}`).toEqual([])
    }
  })

  it('keeps titles and descriptions within the snippet lengths', () => {
    for (const locale of LOCALES) {
      const { meta } = ACCOUNT_DELETION[locale]
      expect(pageTitle(meta.title).length, locale).toBeLessThanOrEqual(TITLE_MAX)
      expect(pageTitle(meta.title), locale).toMatch(/\| 4mytarot$/)
      expect(meta.description.length, locale).toBeLessThanOrEqual(160)
    }
  })
})
