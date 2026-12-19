/**
 * The website's About, FAQ and "Why 4mytarot" pages for the app (GET /api/app/v1/pages/<lang>/<page>),
 * as sections of blocks like the legal pages (./legal.ts), from the same sources as the pages:
 *
 *   about   src/app/[lang]/(site)/about/page.tsx: the CMS text "about/content" when an admin
 *           published one, else the page's own sections (platform profile, vision, offer, what we
 *           are not, philosophy, author); then the long-form explainer content/pages/<lang>/ueber-uns.md
 *   faq     src/app/[lang]/(site)/faq/page.tsx: the five categories of src/features/marketing/faqCategories.ts
 *   why-us  src/app/[lang]/(site)/why-4mytarot/page.tsx: every section in page order (stats, the
 *           maths, contexts, styles, fusion, elements, east & west, synthesis, comparison, versus a
 *           human reader), the pictures and icons left out
 *
 * Pure: the caller passes the translator, the CMS HTML (null when there is none) and the explainer.
 */
import { FAQ_CATEGORIES } from '@/features/marketing/faqCategories'
import type { Locale } from '@/routes/locales'
import { markdownAppBlocks, type AppBlock, type LinkContext } from './blocks'
import { cmsSections } from './legal'

export const APP_PAGES = ['about', 'faq', 'why-us'] as const
export type AppPageId = (typeof APP_PAGES)[number]
export const isAppPage = (value: string): value is AppPageId => (APP_PAGES as readonly string[]).includes(value)

export interface AppPageSection {
  /** Stable id (the website's anchor where it has one). */
  id: string
  title: string | null
  /** Small label above the title (the page's section badge). */
  eyebrow: string | null
  blocks: AppBlock[]
  /** Questions and answers (the FAQ page), shown after the blocks. */
  faq?: { question: string; answer: string }[]
}

export interface AppPageDoc {
  lang: Locale
  page: AppPageId
  eyebrow: string | null
  title: string
  intro: string | null
  /** About only: `cms` when the admin's text replaces the page's own sections. */
  source: 'cms' | 'code'
  sections: AppPageSection[]
  /** The closing call to action of the page (the app links it to its reading / contact screens). */
  cta: { title: string; text: string } | null
}

type T = (key: string) => string

const p = (text: string): AppBlock => ({ type: 'paragraph', text })
const h3 = (text: string): AppBlock => ({ type: 'heading', level: 3, text })
const ul = (items: readonly string[]): AppBlock => ({ type: 'list', ordered: false, items: [...items] })
const ol = (items: readonly string[]): AppBlock => ({ type: 'list', ordered: true, items: [...items] })
const quote = (text: string): AppBlock => ({ type: 'quote', text })
const defs = (items: readonly { term: string; text: string }[]): AppBlock => ({ type: 'definitions', items: [...items] })
const section = (id: string, title: string | null, blocks: AppBlock[], eyebrow: string | null = null): AppPageSection => ({ id, title, eyebrow, blocks })

/**
 * The explainer split into sections at its headings (the website builds its table of contents from
 * them); the blocks before the first one go under `title`.
 */
function splitAtHeadings(blocks: AppBlock[], prefix: string, title: string | null): AppPageSection[] {
  const out: AppPageSection[] = []
  let current = section(`${prefix}-intro`, title, [])
  for (const block of blocks) {
    if (block.type === 'heading') {
      if (current.blocks.length || current.title) out.push(current)
      current = section(`${prefix}-${out.length + 1}`, block.text, [])
    } else current.blocks.push(block)
  }
  if (current.blocks.length) out.push(current)
  return out
}

// ---- About -------------------------------------------------------------------------------

const AUTHOR_FACTS = ['about.author.astroStudy', 'about.author.moonStudy', 'about.author.tarotExperience', 'about.author.intuition']

function aboutSections(t: T): AppPageSection[] {
  return [
    section('platform-profile', t('about.platformProfile.title'), [
      p(t('about.platformProfile.p1')),
      p(t('about.platformProfile.p2')),
      p(t('about.platformProfile.p3')),
      p(t('about.platformProfile.p4')),
      quote(t('about.platformProfile.p5')),
    ]),
    section('vision', t('about.vision.title'), [p(t('about.vision.p1')), p(t('about.vision.p2'))]),
    section('offer', t('about.offer.title'), [
      defs(['tarot', 'astro', 'privacy'].map((k) => ({ term: t(`about.offer.${k}.title`), text: t(`about.offer.${k}.description`) }))),
    ]),
    section('not', t('about.notTitle'), [
      p(t('about.notIntro')),
      ul(['medical', 'legal', 'therapy', 'fortune'].map((k) => t(`about.not.${k}`))),
      p(t('about.notConclusion')),
    ]),
    section('philosophy', t('about.philosophy.title'), [p(t('about.philosophy.p1')), p(t('about.philosophy.p2'))]),
    section('author', t('about.author.title'), [
      h3('AT'),
      p(t('about.author.role')),
      p(t('about.author.bio')),
      h3(t('about.author.astroTitle')),
      ul(AUTHOR_FACTS.map(t)),
      quote(`“${t('about.author.quote')}”`),
    ]),
  ]
}

// ---- Why 4mytarot ------------------------------------------------------------------------

const STATS = ['variants', 'cards', 'contexts', 'languages']
const MATH = ['cards', 'contexts', 'styles', 'languages']
const CONTEXTS = ['upright', 'reversed', 'advice', 'love', 'career', 'spiritual']
const STYLES = ['direct', 'flowing', 'reflective', 'mystic', 'contemporary', 'empathic']
const FUSION = ['sun', 'moon', 'chinese']
const WESTERN_ELEMENTS = ['fire', 'earthEl', 'air', 'water']
const CHINESE_ELEMENTS = ['wood', 'fireCn', 'earthCn', 'metal', 'waterCn']
const HARMONY = [
  { key: 'identical', percent: '100%' },
  { key: 'supportive', percent: '75%' },
  { key: 'neutral', percent: '50%' },
  { key: 'challenging', percent: '25%' },
]
const SYNTHESIS_FEATURES = ['narrative', 'astro', 'trends', 'pdf']
/** The comparison table: `others` = whether other platforms offer it too. */
const COMPARE = [
  { key: 'variants', others: false },
  { key: 'styles', others: false },
  { key: 'astroFusion', others: false },
  { key: 'chineseZodiac', others: false },
  { key: 'sixLanguages', others: false },
  { key: 'moonSign', others: false },
  { key: 'saveReadings', others: false },
  { key: 'freeStart', others: true },
]
const VS_HUMAN = ['availability', 'consistency', 'depth', 'objectivity']

function whySections(t: T): AppPageSection[] {
  const w = (key: string) => t(`whyUs.${key}`)
  const titled = (key: string, items: readonly string[], text = 'desc', title = 'title') => defs(items.map((k) => ({ term: w(`${key}.${k}.${title}`), text: w(`${key}.${k}.${text}`) })))
  return [
    section('why-stats', null, [defs(STATS.map((k) => ({ term: `${w(`stats.${k}.value`)} ${w(`stats.${k}.label`)}`, text: w(`stats.${k}.desc`) })))]),
    section(
      'why-math',
      w('math.title'),
      [
        p(w('math.subtitle')),
        // The figures as the page prints them.
        ul([`78 × 6 × 6 = 2.808 ${w('math.perLanguage')}`, `2.808 × 6 = 16.848 ${w('math.cardInterpretations')}`, `+ 5.652 ${w('math.closingImpulses')} = 22.500+`]),
        titled('math', MATH),
      ],
      w('math.badge'),
    ),
    section('why-contexts', w('contexts.title'), [p(w('contexts.subtitle')), ul(CONTEXTS.map((k) => w(`contexts.${k}`)))]),
    section('why-styles', w('styles.title'), [p(w('styles.subtitle')), titled('styles', STYLES, 'desc', 'name'), quote(w('styles.tagline'))], w('styles.badge')),
    section('why-fusion', w('fusion.title'), [p(w('fusion.subtitle')), titled('fusion', FUSION), quote(w('fusion.tagline'))], w('fusion.badge')),
    section(
      'why-elements',
      w('elements.title'),
      [
        p(w('elements.subtitle')),
        h3(w('elements.western.title')),
        p(w('elements.western.desc')),
        ul(WESTERN_ELEMENTS.map((k) => w(`elements.${k}`))),
        h3(w('elements.chinese.title')),
        p(w('elements.chinese.desc')),
        ul(CHINESE_ELEMENTS.map((k) => w(`elements.${k}`))),
        h3(w('elements.mapping.title')),
        p(w('elements.mapping.desc')),
        defs(HARMONY.map(({ key, percent }) => ({ term: `${w(`elements.${key}`)} · ${percent}`, text: w(`elements.${key}Desc`) }))),
      ],
      w('elements.badge'),
    ),
    section('why-eastwest', w('eastWest.title'), [p(w('eastWest.subtitle')), titled('eastWest', ['western', 'chinese', 'cycle'])], w('eastWest.badge')),
    section(
      'why-synthesis',
      w('synthesis.title'),
      [
        p(w('synthesis.subtitle')),
        ol([1, 2, 3, 4, 5].map((n) => w(`synthesis.step${n}`))),
        h3(w('synthesis.features.title')),
        ul(SYNTHESIS_FEATURES.map((k) => w(`synthesis.features.${k}`))),
        h3(w('synthesis.premiumCta.title')),
        p(w('synthesis.premiumCta.desc')),
      ],
      w('synthesis.badge'),
    ),
    section('why-compare', w('compare.title'), [
      p(w('compare.subtitle')),
      defs(COMPARE.map(({ key, others }) => ({ term: w(`compare.${key}`), text: `${w('compare.platform')} ✓ · ${w('compare.others')} ${others ? '✓' : '–'}` }))),
    ]),
    section('why-human', w('vsHuman.title'), [p(w('vsHuman.subtitle')), titled('vsHuman', VS_HUMAN)], w('vsHuman.badge')),
  ]
}

// ---- FAQ ---------------------------------------------------------------------------------

function faqSections(t: T): AppPageSection[] {
  return FAQ_CATEGORIES.map((c) => ({
    ...section(c.id, t(c.titleKey), []),
    faq: c.questions.map(([q, a]) => ({ question: t(q), answer: t(a) })),
  }))
}

export interface PageSources {
  /** About: the published CMS text (sanitised HTML), null when there is none. */
  cms?: string | null
  /** About: the long-form explainer (content/pages/<lang>/ueber-uns.md). */
  explainer?: { title: string | null; markdown: string } | null
  links?: LinkContext
}

export function buildAppPage(lang: Locale, page: AppPageId, t: T, sources: PageSources = {}): AppPageDoc {
  const links = sources.links ?? {}
  if (page === 'faq') {
    return {
      lang,
      page,
      eyebrow: t('faqPage.badge'),
      title: t('faqPage.title'),
      intro: t('faqPage.subtitle'),
      source: 'code',
      sections: faqSections(t),
      cta: { title: t('faqPage.stillQuestions'), text: t('faqPage.contactUs') },
    }
  }
  if (page === 'why-us') {
    return {
      lang,
      page,
      eyebrow: t('whyUs.hero.badge'),
      title: t('whyUs.hero.title'),
      // The clarification under the subtitle, as on the page.
      intro: `${t('whyUs.hero.subtitle')}\n\n${t('whyUs.hero.clarification')}`,
      source: 'code',
      sections: whySections(t),
      cta: { title: t('whyUs.finalCta.title'), text: t('whyUs.finalCta.subtitle') },
    }
  }
  const cms = sources.cms ? cmsSections(sources.cms, links).map((s): AppPageSection => ({ ...s, id: `cms-${s.id}`, eyebrow: null })) : null
  const explainer = sources.explainer ? splitAtHeadings(markdownAppBlocks(sources.explainer.markdown, links), 'about-explainer', sources.explainer.title) : []
  return {
    lang,
    page,
    eyebrow: t('nav.about'),
    title: t('about.title'),
    intro: t('about.subtitle'),
    source: cms ? 'cms' : 'code',
    sections: [...(cms ?? aboutSections(t)), ...explainer],
    cta: null,
  }
}
