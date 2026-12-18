/**
 * The legal pages for the app (GET /api/app/v1/legal/<lang>/<page>), from the same sources as
 * the website pages (src/app/[lang]/(site)/{privacy-policy,terms,imprint,disclaimer,
 * advertising-disclaimer,affiliate-terms}/page.tsx): the CMS text when an admin published one
 * after LEGAL_TEXTS_MODIFIED (affiliate terms: any CMS text), else the texts in the code
 * (translation tables + src/features/legal/privacy), in the same sections and order as the pages.
 * `delete-account` is the account deletion page (src/app/[lang]/(site)/delete-account), from
 * ACCOUNT_DELETION; its placeholders are filled with the website labels as plain text.
 *
 * Pure: the caller passes the translator and the CMS HTML (null when none counts).
 */
import { ACCOUNT_DELETION, PRIVACY_EMAIL } from '@/features/legal/accountDeletion'
import { codeTextsAsOf, asOfLine } from '@/features/legal/toc'
import { PRIVACY_EXTRA } from '@/features/legal/privacy'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { appLink, htmlAppBlocks, type AppBlock, type AppLink, type LinkContext } from './blocks'

export const LEGAL_PAGES = ['privacy', 'terms', 'imprint', 'disclaimer', 'ads-disclaimer', 'affiliate-terms', 'delete-account'] as const
export type LegalPage = (typeof LEGAL_PAGES)[number]
export const isLegalPage = (value: string): value is LegalPage => (LEGAL_PAGES as readonly string[]).includes(value)

/** The CMS page key of each page (the advertising notice has none). */
export const LEGAL_CMS_KEYS: Record<LegalPage, string | null> = {
  privacy: 'privacy',
  terms: 'terms',
  imprint: 'imprint',
  disclaimer: 'disclaimer',
  'ads-disclaimer': null,
  'affiliate-terms': 'affiliate-terms',
  // Copy in the code only (src/features/legal/accountDeletion.ts), never from the CMS.
  'delete-account': null,
}

export interface LegalSection {
  /** Stable id (the website's anchor where it has one). */
  id: string
  title: string | null
  blocks: AppBlock[]
}

export interface AppLegalDoc {
  lang: Locale
  page: LegalPage
  title: string
  intro: string | null
  /** "Stand: Dezember 2026". */
  asOf: string | null
  /** `cms`: the admin's text (sections from its headings), `code`: the texts in the code. */
  source: 'cms' | 'code'
  sections: LegalSection[]
}

type T = (key: string) => string

const p = (text: string, links?: AppLink[]): AppBlock => (links?.length ? { type: 'paragraph', text, links } : { type: 'paragraph', text })
const h3 = (text: string): AppBlock => ({ type: 'heading', level: 3, text })
const ul = (items: readonly string[]): AppBlock => ({ type: 'list', ordered: false, items: [...items] })
const defs = (items: readonly { name: string; text: string }[]): AppBlock => ({ type: 'definitions', items: items.map((i) => ({ term: i.name, text: i.text })) })
const mail = (address: string): AppLink => ({ text: address, url: `mailto:${address}`, app: null })

/** "4. Weitergabe an Dritte" / "4.1 Dienstleister" → the text without its number. */
const unnumbered = (title: string) => title.replace(/^\s*\d+(?:\.\d+)*\.?\s+/, '')

function privacy(lang: Locale, t: T): LegalSection[] {
  const x = PRIVACY_EXTRA[lang]
  const items = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => t(`legal.privacy.${prefix}_item${i + 1}`))
  const key = (k: string) => unnumbered(t(`legal.privacy.${k}`))
  const titles = [key('section1'), key('section2'), key('section3'), x.legalBases.title, key('section4'), key('section5'), x.transfers.title, x.retention.title, key('section6'), key('section7'), key('section8')]
  const section = (n: number, blocks: AppBlock[]): LegalSection => ({ id: `section-${n}`, title: `${n}. ${titles[n - 1]}`, blocks })
  return [
    section(1, [p('4mytarot.com'), p('Aare Beratung'), p(x.address.join('\n')), p(`${t('legal.privacy.emailLabel')} datenschutz@4mytarot.com`, [mail('datenschutz@4mytarot.com')])]),
    section(2, [
      h3(`2.1 ${key('section2_1')}`),
      p(t('legal.privacy.section2_1_intro')),
      ul(items('section2_1', 5)),
      p(t('legal.privacy.section2_1_outro')),
      h3(`2.2 ${key('section2_2')}`),
      p(t('legal.privacy.section2_2_intro')),
      ul([...items('section2_2', 3), ...x.enteredItems]),
      p(t('legal.privacy.section2_2_outro')),
    ]),
    section(3, [ul(items('section3', 5))]),
    section(4, [p(x.legalBases.intro), ul(x.legalBases.items), p(x.legalBases.swiss)]),
    section(5, [p(t('legal.privacy.section4_intro')), ul(items('section4', 3)), h3(`5.1 ${key('section4_1')}`), p(t('legal.privacy.section4_1_intro')), defs(x.providers)]),
    section(6, [p(t('legal.privacy.section5_text1')), h3(`6.1 ${x.cookies.categoriesTitle}`), defs(x.cookies.categories), p(x.cookies.consentText), p(t('legal.privacy.section5_text2'))]),
    section(7, [p(x.transfers.text)]),
    section(8, [ul(x.retention.items)]),
    section(9, [p(t('legal.privacy.section6_intro')), ul([...items('section6', 6), x.complaintRight]), p(t('legal.privacy.section6_outro'))]),
    section(10, [p(t('legal.privacy.section7_text'))]),
    section(11, [p(t('legal.privacy.section8_text'))]),
  ]
}

function terms(t: T): LegalSection[] {
  const k = (key: string) => t(`legal.terms.${key}`)
  const sub = (key: string): AppBlock[] => [h3(k(key)), p(k(`${key}_text`))]
  const section = (n: number, blocks: AppBlock[]): LegalSection => ({ id: `section${n}`, title: k(`section${n}`), blocks })
  return [
    section(1, [p(k('section1_text'))]),
    section(2, [p('4mytarot.com'), p(k('section2_operatedAs')), p(k('section2_country'))]),
    section(3, ['section3_1', 'section3_2'].flatMap(sub)),
    section(4, ['section4_1', 'section4_2', 'section4_3'].flatMap(sub)),
    section(5, ['section5_1', 'section5_2', 'section5_3'].flatMap(sub)),
    section(6, ['section6_1', 'section6_2'].flatMap(sub)),
    // §7: withdrawal (no right of withdrawal for digital content, as on the website).
    section(7, [p(k('section7_text'))]),
    section(8, [p(k('section8_intro')), ul([1, 2, 3, 4].map((i) => k(`section8_item${i}`))), p(k('section8_outro'))]),
    section(9, [p(k('section9_text'))]),
    section(10, [p(k('section10_text'))]),
    section(11, ['section11_1', 'section11_2', 'section11_3'].flatMap(sub)),
  ]
}

function imprint(lang: Locale, t: T): LegalSection[] {
  const k = (key: string) => t(`legal.imprint.${key}`)
  return [
    { id: 'operator', title: k('operator'), blocks: [p('4mytarot.com'), p('Aare Beratung')] },
    { id: 'address', title: k('address'), blocks: [p(`Sägeweg 9\n2545 Selzach\n${PRIVACY_EXTRA[lang].address[2]}`)] },
    { id: 'contact', title: k('contact'), blocks: [p('kontakt@4mytarot.com', [mail('kontakt@4mytarot.com')])] },
    { id: 'responsible', title: k('responsible'), blocks: [p('Andrea Brotschi')] },
    {
      id: 'liability',
      title: k('liability'),
      blocks: [h3(k('contentTitle')), p(k('contentText1')), p(k('contentText2')), h3(k('linksTitle')), p(k('linksText')), h3(k('copyrightTitle')), p(k('copyrightText'))],
    },
  ]
}

function disclaimer(t: T): LegalSection[] {
  const d = (key: string) => t(`legal.disclaimer.${key}`)
  const list = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => d(`${prefix}${i + 1}`))
  const section = (id: string, blocks: AppBlock[]): LegalSection => ({ id, title: d(id), blocks })
  return [
    section('importantNote', [p(d('importantText'))]),
    section('noReplacementTitle', [p(d('noReplacementIntro')), ul(list('noReplacementItem', 5))]),
    section('noPredictionsTitle', [p(d('noPredictionsText1')), p(d('noPredictionsText2')), ul(list('noPredictionsItem', 3))]),
    section('responsibilityTitle', [p(d('responsibilityText1')), p(d('responsibilityText2'))]),
    section('liabilityTitle', [p(d('liabilityIntro')), ul(list('liabilityItem', 4))]),
    section('ageTitle', [p(d('ageText'))]),
    section('agreementTitle', [p(d('agreementText'))]),
  ]
}

function adsDisclaimer(t: T): LegalSection[] {
  const a = (key: string) => t(`adsDisclaimer.${key}`)
  const section = (key: string, blocks: AppBlock[]): LegalSection => ({ id: `ads-${key}`, title: a(`${key}.title`), blocks })
  return [
    section('mainDisclaimer', [p(a('mainDisclaimer.text'))]),
    ...['entertainment', 'noAdvice', 'noPredictions', 'ageRestriction'].map((key) => section(key, [p(a(`${key}.text`))])),
    section('compliance', [ul(['gdpr', 'chDsg', 'cookies', 'age', 'transparent', 'imprint'].map((key) => a(`compliance.${key}`)))]),
    section('service', [p(a('service.description')), ul([1, 2, 3].map((i) => a(`service.item${i}`)))]),
    section('contact', [
      p(`${a('contact.company')}: Aare Beratung`),
      p(`${a('contact.address')}: Sägeweg 9, 2545 Selzach, ${a('contact.country')}`),
      p(`${a('contact.responsible')}: Andrea Brotschi`),
      p(`${a('contact.website')}: 4mytarot.com`),
    ]),
  ]
}

function affiliateTerms(lang: Locale, t: T, ctx: LinkContext): LegalSection[] {
  const k = (field: string) => t(`legal.affiliateTerms.${field}`)
  const imprintLabel = t('footer.imprint')
  const imprintPath = href(lang, { key: 'imprint' })
  return [
    {
      id: 'operator',
      title: null,
      blocks: [p(`${k('operatorLabel')}: ${k('operatorValue')}`), p(`${k('providerNote')} ${imprintLabel}`, [appLink(imprintLabel, imprintPath, ctx)]), p(k('langNote'))],
    },
    ...Array.from({ length: 12 }, (_, i) => ({ id: `s${i + 1}`, title: k(`s${i + 1}.title`), blocks: [p(k(`s${i + 1}.body`))] })),
  ]
}

/** Fills "{name}" placeholders with plain text; `links` collects a link for each filled token that has one. */
function fillTokens(text: string, tokens: Record<string, { text: string; link?: AppLink }>): { text: string; links: AppLink[] } {
  const links: AppLink[] = []
  const out = text.replace(/\{(\w+)\}/g, (match, name: string) => {
    const token = tokens[name]
    if (!token) return match
    if (token.link) links.push(token.link)
    return token.text
  })
  return { text: out, links }
}

/** The account deletion page: in the app, on the website, by e-mail; what is deleted, kept; subscriptions. */
function accountDeletion(lang: Locale, t: T, ctx: LinkContext): LegalSection[] {
  const c = ACCOUNT_DELETION[lang]
  const ol = (items: readonly string[], links?: AppLink[]): AppBlock =>
    links?.length ? { type: 'list', ordered: true, items: [...items], links } : { type: 'list', ordered: true, items: [...items] }
  const webTokens = {
    profile: { text: c.web.profileLink, link: appLink(c.web.profileLink, href(lang, { key: 'profile' }), ctx) },
    dangerZone: { text: t('dashboard.dangerZone') },
    deleteButton: { text: t('dashboard.deleteAccount') },
    confirmButton: { text: t('dashboard.confirmDelete') },
  }
  const web = c.web.steps.map((step) => fillTokens(step, webTokens))
  const email = fillTokens(c.email.text, {
    email: { text: PRIVACY_EMAIL, link: { text: PRIVACY_EMAIL, url: `mailto:${PRIVACY_EMAIL}?subject=${encodeURIComponent(c.email.subject)}`, app: null } },
  })
  const privacyNote = fillTokens(c.privacy, { privacy: { text: c.privacyLink, link: appLink(c.privacyLink, href(lang, { key: 'privacy' }), ctx) } })
  return [
    { id: 'delete-app', title: c.app.title, blocks: [ol(c.app.steps), p(c.app.noPassword)] },
    { id: 'delete-web', title: c.web.title, blocks: [ol(web.map((w) => w.text), web.flatMap((w) => w.links))] },
    { id: 'delete-email', title: c.email.title, blocks: [p(email.text, email.links)] },
    { id: 'delete-deleted', title: c.deleted.title, blocks: [p(c.deleted.intro), ul(c.deleted.items)] },
    { id: 'delete-kept', title: c.kept.title, blocks: [ul(c.kept.items)] },
    {
      id: 'delete-subscriptions',
      title: c.subscriptions.title,
      blocks: [
        p(c.subscriptions.web),
        p(c.subscriptions.store),
        defs([
          { name: c.subscriptions.ios.label, text: c.subscriptions.ios.path },
          { name: c.subscriptions.android.label, text: c.subscriptions.android.path },
        ]),
      ],
    },
    { id: 'delete-privacy', title: null, blocks: [p(privacyNote.text, privacyNote.links)] },
  ]
}

/** Sections of CMS HTML: split at its h2 headings (the website builds its table of contents the same way). */
export function cmsSections(html: string, ctx: LinkContext = {}): LegalSection[] {
  const sections: LegalSection[] = []
  let current: LegalSection = { id: 'intro', title: null, blocks: [] }
  for (const block of htmlAppBlocks(html, ctx)) {
    if (block.type === 'heading' && block.level === 2) {
      if (current.blocks.length || current.title) sections.push(current)
      current = { id: `section-${sections.length + 1}`, title: block.text, blocks: [] }
    } else current.blocks.push(block)
  }
  if (current.blocks.length || current.title) sections.push(current)
  return sections
}

export function buildLegalDoc(lang: Locale, page: LegalPage, t: T, cms: string | null, ctx: LinkContext = {}): AppLegalDoc {
  const head = {
    privacy: { title: t('legal.privacy.title'), intro: t('legal.privacy.intro') },
    terms: { title: t('legal.terms.title'), intro: null },
    imprint: { title: t('legal.imprint.title'), intro: t('legal.imprint.subtitle') },
    disclaimer: { title: t('legal.disclaimer.title'), intro: null },
    'ads-disclaimer': { title: t('adsDisclaimer.title'), intro: t('adsDisclaimer.subtitle') },
    'affiliate-terms': { title: t('legal.affiliateTerms.title'), intro: null },
    'delete-account': { title: ACCOUNT_DELETION[lang].title, intro: ACCOUNT_DELETION[lang].intro },
  }[page]
  const codeAsOf = page === 'affiliate-terms' ? t('legal.affiliateTerms.version') : codeTextsAsOf(lang, t('common.asOf'))
  if (cms && LEGAL_CMS_KEYS[page]) {
    const asOf = page === 'affiliate-terms' ? codeAsOf : asOfLine(cms, t('common.asOf'))
    return { lang, page, ...head, asOf, source: 'cms', sections: cmsSections(cms, ctx) }
  }
  const sections =
    page === 'privacy'
      ? privacy(lang, t)
      : page === 'terms'
        ? terms(t)
        : page === 'imprint'
          ? imprint(lang, t)
          : page === 'disclaimer'
            ? disclaimer(t)
            : page === 'ads-disclaimer'
              ? adsDisclaimer(t)
              : page === 'delete-account'
                ? accountDeletion(lang, t, ctx)
                : affiliateTerms(lang, t, ctx)
  return { lang, page, ...head, asOf: codeAsOf, source: 'code', sections }
}
