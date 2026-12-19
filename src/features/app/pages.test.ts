import { describe, expect, it } from 'vitest'
import type { TranslationValue } from '@core/i18n/translations'
import { FAQ_CATEGORIES } from '@/features/marketing/faqCategories'
import { LOCALES } from '@/routes/locales'
import { readLongformSource } from './longform'
import { APP_PAGES, buildAppPage, isAppPage } from './pages'
import { badStrings, collectStrings } from './testing'
import { appTranslator } from './translate'

/** Keys of a page family that the website shows only in its frame (metadata, buttons, table head). */
const FRAME = /\.meta\.|^whyUs\.cta\.|^whyUs\.compare\.feature$|^faqPage\.(description|questionPrefix|tryFree|contactButton)$/

describe('app pages (about, faq, why-us)', () => {
  it('knows its pages', () => {
    expect(APP_PAGES).toEqual(['about', 'faq', 'why-us'])
    expect(isAppPage('faq')).toBe(true)
    expect(isAppPage('privacy')).toBe(false)
  })

  it.each(LOCALES)('builds every page in %s with each text of the page, nothing empty', async (lang) => {
    const t = await appTranslator(lang)
    const de = (await import('@core/i18n/translations/de')).de as Record<string, TranslationValue>
    const prefixes = { about: 'about.', faq: 'faqPage.', 'why-us': 'whyUs.' } as const
    for (const page of APP_PAGES) {
      const doc = buildAppPage(lang, page, t)
      expect(doc.page).toBe(page)
      expect(doc.sections.length, page).toBeGreaterThan(4)
      expect(badStrings(doc), page).toEqual([])
      const all = collectStrings(doc).map(([, s]) => s).join('\n')
      const missing = Object.keys(de)
        .filter((k) => k.startsWith(prefixes[page]) && !FRAME.test(k))
        .filter((k) => t(k) && !all.includes(t(k)))
      expect(missing, `${lang} ${page}`).toEqual([])
    }
  })

  it.each(LOCALES)('has the FAQ categories of the page with every question in %s', async (lang) => {
    const t = await appTranslator(lang)
    const doc = buildAppPage(lang, 'faq', t)
    expect(doc.sections.map((s) => s.id)).toEqual(FAQ_CATEGORIES.map((c) => c.id))
    expect(doc.sections.map((s) => s.faq?.length)).toEqual(FAQ_CATEGORIES.map((c) => c.questions.length))
    expect(doc.sections[2].faq?.[0]).toEqual({ question: t('pricesPage.faq.payment.q'), answer: t('pricesPage.faq.payment.a') })
    expect(doc.cta).toEqual({ title: t('faqPage.stillQuestions'), text: t('faqPage.contactUs') })
  })

  it('adds the long-form explainer to About, split at its headings, and prefers the CMS text', async () => {
    const t = await appTranslator('en')
    const longform = await readLongformSource('pages', 'en', 'ueber-uns')
    expect(longform).not.toBeNull()
    const explainer = { title: longform!.meta.title, markdown: longform!.markdown }
    const code = buildAppPage('en', 'about', t, { explainer })
    expect(code.source).toBe('code')
    expect(code.sections[0].title).toBe(t('about.platformProfile.title'))
    const first = code.sections.findIndex((s) => s.id === 'about-explainer-intro')
    expect(code.sections[first].title).toBe(longform!.meta.title)
    expect(code.sections.slice(first + 1).length).toBeGreaterThan(1)
    expect(code.sections.slice(first).flatMap((s) => s.blocks).some((b) => b.type === 'heading')).toBe(false)

    const cms = buildAppPage('en', 'about', t, { cms: '<h2>Who we are</h2><p>Text</p>', explainer })
    expect(cms.source).toBe('cms')
    expect(cms.sections[0]).toEqual({ id: 'cms-section-1', title: 'Who we are', eyebrow: null, blocks: [{ type: 'paragraph', text: 'Text' }] })
    expect(cms.sections.some((s) => s.id === 'platform-profile')).toBe(false)
  })
})
