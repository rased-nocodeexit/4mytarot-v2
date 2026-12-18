import { describe, expect, it } from 'vitest'
import type { TranslationValue } from '@core/i18n/translations'
import { LOCALES } from '@/routes/locales'
import { ACCOUNT_DELETION, PRIVACY_EMAIL } from '@/features/legal/accountDeletion'
import { LEGAL_CMS_KEYS, LEGAL_PAGES, buildLegalDoc, cmsSections } from './legal'
import { badStrings, collectStrings } from './testing'
import { appTranslator } from './translate'

const PREFIX: Record<string, string> = {
  privacy: 'legal.privacy.',
  terms: 'legal.terms.',
  imprint: 'legal.imprint.',
  disclaimer: 'legal.disclaimer.',
  'ads-disclaimer': 'adsDisclaimer.',
  'affiliate-terms': 'legal.affiliateTerms.',
  // Not from the translation tables: checked against ACCOUNT_DELETION below.
  'delete-account': '\u0000',
}

/** Keys the website page shows only in its frame (metadata, breadcrumbs, footer links, badges), or not at all (imprint legalInfo/register). */
const FRAME = /\.(meta\.|footerLink|badge|title$|intro$|subtitle$|version$)|^legal\.imprint\.(legalInfo|register)$/

describe('app legal pages', () => {
  it.each(LOCALES)('builds every page from the code texts in %s, using each text key of the page', async (lang) => {
    const t = await appTranslator(lang)
    const de = (await import('@core/i18n/translations/de')).de as Record<string, TranslationValue>
    for (const page of LEGAL_PAGES) {
      const doc = buildLegalDoc(lang, page, t, null)
      expect(doc.source).toBe('code')
      expect(doc.sections.length, page).toBeGreaterThan(3)
      expect(badStrings(doc), page).toEqual([])
      // Every text of the page's key family is in the document (nothing dropped).
      const texts = new Set(collectStrings(doc).map(([, s]) => s))
      const all = collectStrings(doc).map(([, s]) => s).join('\n')
      const missing = Object.keys(de)
        .filter((k) => k.startsWith(PREFIX[page]) && !FRAME.test(k))
        .filter((k) => {
          const text = t(k)
          return text && !texts.has(text) && !all.includes(text.replace(/^\s*\d+(?:\.\d+)*\.?\s+/, ''))
        })
      expect(missing, `${lang} ${page}`).toEqual([])
    }
  })

  it('uses the CMS text when there is one, split at its h2 headings', () => {
    const doc = buildLegalDoc('de', 'terms', (k) => (k === 'common.asOf' ? 'Stand:' : k), '<p>Vorwort</p><h2>1. Geltung</h2><p>Text</p><h2>2. Preise</h2><ul><li>a</li></ul><p>Stand: Mai 2027</p>')
    expect(doc.source).toBe('cms')
    expect(doc.asOf).toBe('Stand: Mai 2027')
    expect(doc.sections.map((s) => s.title)).toEqual([null, '1. Geltung', '2. Preise'])
    expect(cmsSections('<h2>A</h2><p>x</p>')).toEqual([{ id: 'section-1', title: 'A', blocks: [{ type: 'paragraph', text: 'x' }] }])
  })

  it.each(LOCALES)('builds the account deletion page in %s from its copy, placeholders filled, links native where possible', async (lang) => {
    const t = await appTranslator(lang)
    const c = ACCOUNT_DELETION[lang]
    const doc = buildLegalDoc(lang, 'delete-account', t, '<h2>ignored</h2><p>CMS</p>')
    expect(LEGAL_CMS_KEYS['delete-account']).toBeNull()
    expect(doc.source).toBe('code')
    expect(doc.title).toBe(c.title)
    expect(doc.intro).toBe(c.intro)
    expect(doc.sections.map((s) => s.id)).toEqual(['delete-app', 'delete-web', 'delete-email', 'delete-deleted', 'delete-kept', 'delete-subscriptions', 'delete-privacy'])
    const all = collectStrings(doc).map(([, s]) => s)
    expect(all.filter((s) => /\{\w+\}/.test(s))).toEqual([])
    for (const text of [...c.app.steps, c.app.noPassword, ...c.deleted.items, ...c.kept.items, c.subscriptions.web, c.subscriptions.store]) expect(all, text).toContain(text)
    // The website steps name the website's own button labels.
    expect(all.some((s) => s.includes(t('dashboard.deleteAccount')) && s.includes(t('dashboard.dangerZone')))).toBe(true)
    const links = doc.sections.flatMap((s) => s.blocks.flatMap((b) => ('links' in b && b.links) || []))
    expect(links.find((l) => l.url.startsWith('mailto:'))?.text).toBe(PRIVACY_EMAIL)
    expect(links.find((l) => l.text === c.privacyLink)?.app).toEqual({ screen: 'legal', page: 'privacy' })
    expect(badStrings(doc)).toEqual([])
  })
})
