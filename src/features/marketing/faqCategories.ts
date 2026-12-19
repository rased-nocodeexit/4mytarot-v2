/**
 * The questions of the FAQ page (src/app/[lang]/(site)/faq/page.tsx) in its five categories, as
 * translation keys. One list for the page and the app's FAQ screen (src/features/app/pages.ts).
 */
export interface FaqCategory {
  id: 'general' | 'astroTarot' | 'pricing' | 'features' | 'privacy'
  titleKey: string
  questions: [q: string, a: string][]
}

export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  {
    id: 'general',
    titleKey: 'faqPage.category.general',
    questions: [
      ['faqPage.general.what.q', 'faqPage.general.what.a'],
      ['faqPage.general.how.q', 'faqPage.general.how.a'],
      ['faqPage.general.accurate.q', 'faqPage.general.accurate.a'],
    ],
  },
  {
    id: 'astroTarot',
    titleKey: 'faqPage.category.astroTarot',
    questions: [
      ['faqPage.astro.sunMoon.q', 'faqPage.astro.sunMoon.a'],
      ['faqPage.astro.elements.q', 'faqPage.astro.elements.a'],
      ['faqPage.astro.tarotAstro.q', 'faqPage.astro.tarotAstro.a'],
      ['faqPage.astro.majorArcana.q', 'faqPage.astro.majorArcana.a'],
      ['faqPage.astro.reversed.q', 'faqPage.astro.reversed.a'],
      ['faqPage.astro.prediction.q', 'faqPage.astro.prediction.a'],
      ['faqPage.interpret.q', 'faqPage.interpret.a'],
      ['faqPage.meaningLove.q', 'faqPage.meaningLove.a'],
      ['faqPage.layout.q', 'faqPage.layout.a'],
      ['faqPage.combinations.q', 'faqPage.combinations.a'],
    ],
  },
  {
    id: 'pricing',
    titleKey: 'faqPage.category.pricing',
    questions: [
      ['pricesPage.faq.payment.q', 'pricesPage.faq.payment.a'],
      ['pricesPage.faq.trial.q', 'pricesPage.faq.trial.a'],
      ['pricesPage.faq.trialDetails.q', 'pricesPage.faq.trialDetails.a'],
      ['pricesPage.faq.cancel.q', 'pricesPage.faq.cancel.a'],
      ['faqPage.pricing.refund.q', 'faqPage.pricing.refund.a'],
    ],
  },
  {
    id: 'features',
    titleKey: 'faqPage.category.features',
    questions: [
      ['faqPage.features.layouts.q', 'faqPage.features.layouts.a'],
      ['pricesPage.faq.astro.q', 'pricesPage.faq.astro.a'],
      ['faqPage.features.pdf.q', 'faqPage.features.pdf.a'],
      ['faqPage.features.save.q', 'faqPage.features.save.a'],
    ],
  },
  {
    id: 'privacy',
    titleKey: 'faqPage.category.privacy',
    questions: [
      ['pricesPage.faq.data.q', 'pricesPage.faq.data.a'],
      ['faqPage.privacy.anonymous.q', 'faqPage.privacy.anonymous.a'],
      ['faqPage.privacy.delete.q', 'faqPage.privacy.delete.a'],
    ],
  },
]
