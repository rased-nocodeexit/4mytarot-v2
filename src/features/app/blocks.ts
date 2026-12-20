/**
 * Long-form texts as plain blocks for the app's native reader: the website's markdown subset
 * (src/core/utils/markdownBlocks.ts: same block boundaries) and the CMS's TipTap HTML (blog
 * posts), without any HTML in the output. Links keep their label in the text and are listed
 * per block with the absolute website URL and, where the app has a matching screen, an app
 * target built from the website's own route table (src/routes/registry.ts).
 *
 * Pure module (no server-only imports).
 */
import { plainInline } from '@core/utils/markdownBlocks'
import { resolvePath, type Route } from '@/routes/registry'
import { isLocale } from '@/routes/locales'

export const SITE_ORIGIN = 'https://4mytarot.com'

/**
 * A screen of the app a link can open (the app decides how to navigate; unknown screens fall back
 * to `url`). Built from the website route the link points at.
 */
export type AppTarget =
  | { screen: 'lexicon'; cardId: number }
  | { screen: 'article'; kind: 'guide' | 'card' | 'blog'; slug: string }
  | { screen: 'spread'; id: string }
  | { screen: 'horoscope'; sign: string; period: 'day' | 'tomorrow' | 'week' | 'month' | 'year'; year?: number; area?: 'love' | 'career' | 'finance' | 'health' }
  | { screen: 'sign'; sign: string }
  | { screen: 'chineseSign'; sign: string }
  | { screen: 'moon'; year?: number; month?: number }
  | { screen: 'retrogrades'; year?: number }
  | { screen: 'combinations'; group?: string }
  | { screen: 'legal'; page: string }
  /** A shared analysis (public links /<lang>/astro-profil/<id>/ and /<lang>/kompatibilitaet-analyse/<id>/). */
  | { screen: 'sharedAstro'; shareId: string }
  | { screen: 'sharedCompatibility'; shareId: string }
  | { screen: string }

export interface AppLink {
  /** The label as it appears in the block's text. */
  text: string
  /** Absolute website URL (open in the browser when the app has no screen for it). */
  url: string
  app: AppTarget | null
}

export type AppBlock =
  | { type: 'heading'; level: 2 | 3; text: string; links?: AppLink[] }
  | { type: 'paragraph'; text: string; links?: AppLink[] }
  | { type: 'list'; ordered: boolean; items: string[]; links?: AppLink[] }
  | { type: 'quote'; text: string; links?: AppLink[] }
  | { type: 'image'; url: string; alt: string }
  /** Term and text pairs (legal pages: service providers, cookie categories). */
  | { type: 'definitions'; items: { term: string; text: string }[] }

export interface LinkContext {
  /** Lexicon slug → card id of the language (DB index); without it lexicon links get no app target. */
  lexiconCardId?: (slug: string) => number | undefined
}

/** Website pages that have an app screen with the same name (static routes). */
const SCREEN_ROUTES: Record<string, string> = {
  reading: 'reading',
  firstCard: 'reading',
  tarotOnline: 'quickDraw',
  tarotFree: 'quickDraw',
  dailyCard: 'dailyCard',
  yesNo: 'yesNo',
  loveTarot: 'loveTarot',
  birthCard: 'birthCard',
  yearCard: 'yearCard',
  lifePathNumber: 'lifePath',
  rauhnaechte: 'rauhnaechte',
  lexicon: 'lexicon',
  gallery: 'lexicon',
  tarotGroup: 'lexicon',
  tarotSpreads: 'spreads',
  guide: 'articles',
  guideCards: 'articles',
  blog: 'articles',
  guideCombinations: 'combinations',
  westernSigns: 'signs',
  chineseSigns: 'chineseSigns',
  chineseHoroscope: 'chineseSigns',
  moonSigns: 'moonSigns',
  moonCalendar: 'moon',
  fullMoon: 'fullMoon',
  retrogradePlanets: 'retrogrades',
  ascendantCalculator: 'ascendant',
  horoscopesOverview: 'horoscopes',
  dailyHoroscope: 'horoscopes',
  weeklyHoroscope: 'horoscopes',
  tomorrowHoroscope: 'horoscopes',
  combinedCompatibility: 'compatibility',
  zodiacComparison: 'compatibility',
  chineseZodiacComparison: 'compatibility',
  contact: 'contact',
  about: 'about',
  faq: 'faq',
  whyUs: 'whyUs',
  prices: 'premium',
  premium: 'premium',
  myReadings: 'journal',
  dashboard: 'account',
  profile: 'account',
  astroProfile: 'astroProfile',
}

const LEGAL_ROUTES: Record<string, string> = {
  privacy: 'privacy',
  terms: 'terms',
  imprint: 'imprint',
  disclaimer: 'disclaimer',
  adsDisclaimer: 'ads-disclaimer',
  affiliateTerms: 'affiliate-terms',
  accountDeletion: 'delete-account',
}

/** The app screen of a website route, or null when the app has none. */
export function appTarget(route: Route, ctx: LinkContext = {}): AppTarget | null {
  switch (route.key) {
    case 'lexiconEntry': {
      const cardId = ctx.lexiconCardId?.(route.slug)
      return cardId === undefined ? null : { screen: 'lexicon', cardId }
    }
    case 'guideArticle':
      return { screen: 'article', kind: 'guide', slug: route.slug }
    case 'cardArticle':
      return { screen: 'article', kind: 'card', slug: route.slug }
    case 'blogPost':
      return { screen: 'article', kind: 'blog', slug: route.slug }
    case 'spread':
      return { screen: 'spread', id: route.spread }
    case 'westernSign':
      return { screen: 'sign', sign: route.sign }
    case 'dailyHoroscopeSign':
      return { screen: 'horoscope', sign: route.sign, period: 'day' }
    case 'tomorrowHoroscopeSign':
      return { screen: 'horoscope', sign: route.sign, period: 'tomorrow' }
    case 'weeklyHoroscopeSign':
      return { screen: 'horoscope', sign: route.sign, period: 'week' }
    case 'monthlyHoroscopeSign':
      return { screen: 'horoscope', sign: route.sign, period: 'month' }
    case 'yearlyHoroscopeSign':
      return { screen: 'horoscope', sign: route.sign, period: 'year', year: route.year }
    case 'lifeAreaHoroscope':
      return { screen: 'horoscope', sign: route.sign, period: 'day', area: route.area }
    case 'chineseSign':
      return { screen: 'chineseSign', sign: route.sign }
    case 'moonCalendarMonth':
      return { screen: 'moon', year: route.year, month: route.month }
    case 'moonCalendarYear':
      return { screen: 'moon', year: route.year }
    case 'retrogradesYear':
      return { screen: 'retrogrades', year: route.year }
    case 'guideCombinationsGroup':
      return { screen: 'combinations', group: route.group }
    case 'sharedAstroChart':
      return { screen: 'sharedAstro', shareId: route.shareId }
    case 'sharedCompatibility':
      return { screen: 'sharedCompatibility', shareId: route.shareId }
    default: {
      if (LEGAL_ROUTES[route.key]) return { screen: 'legal', page: LEGAL_ROUTES[route.key] }
      const screen = SCREEN_ROUTES[route.key]
      return screen ? { screen } : null
    }
  }
}

/** A link target as the app gets it: absolute website URL plus the app screen of an internal path. */
export function appLink(text: string, target: string, ctx: LinkContext = {}): AppLink {
  if (/^https?:\/\//i.test(target)) {
    let internal: string | null = null
    try {
      const url = new URL(target)
      if (url.hostname === '4mytarot.com' || url.hostname === 'www.4mytarot.com') internal = url.pathname
    } catch {
      return { text, url: target, app: null }
    }
    if (!internal) return { text, url: target, app: null }
    target = internal
  }
  if (!target.startsWith('/')) return { text, url: target, app: null }
  const [path] = target.split(/[?#]/)
  const withSlash = path.endsWith('/') ? path : `${path}/`
  const resolved = resolvePath(withSlash.toLowerCase())
  const app = resolved.kind === 'route' && isLocale(resolved.locale) ? appTarget(resolved.route, ctx) : null
  return { text, url: `${SITE_ORIGIN}${target}`, app }
}

// ---------------------------------------------------------------------------
// Markdown
// ---------------------------------------------------------------------------

const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g
const IMAGE_LINE_RE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/
const THEMATIC_BREAK = /^([-*_])(?:\s*\1){2,}$/

/** Inline markdown → plain text, collecting the links: internal and external links keep their label. */
function inline(text: string, links: AppLink[], ctx: LinkContext): string {
  for (const m of text.matchAll(LINK_RE)) links.push(appLink(plainInline(m[1]), m[2], ctx))
  return plainInline(text.replace(LINK_RE, (_, label: string) => label))
}

const withLinks = <T extends object>(block: T, links: AppLink[]): T & { links?: AppLink[] } => (links.length ? { ...block, links } : block)

const absoluteImage = (url: string) => (url.startsWith('/') ? `${SITE_ORIGIN}${url}` : url)

/** The site's markdown subset → app blocks (same boundaries as markdownBlocks), with links and images. */
export function markdownAppBlocks(markdown: string, ctx: LinkContext = {}): AppBlock[] {
  const out: AppBlock[] = []
  let list: { ordered: boolean; items: string[] } | null = null
  let para: string[] = []
  const flushPara = () => {
    if (para.length) {
      const links: AppLink[] = []
      out.push(withLinks({ type: 'paragraph' as const, text: para.map((l) => inline(l, links, ctx)).join('\n') }, links))
    }
    para = []
  }
  const flushList = () => {
    if (list) {
      const links: AppLink[] = []
      out.push(withLinks({ type: 'list' as const, ordered: list.ordered, items: list.items.map((i) => inline(i, links, ctx)) }, links))
    }
    list = null
  }
  for (const raw of (markdown || '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim()
    const heading = line.match(/^(#{1,6})\s+(.+)$/)
    const item = line.match(/^(?:([-*+])|\d+[.)])\s+(.+)$/)
    const image = line.match(IMAGE_LINE_RE)
    if (!line || THEMATIC_BREAK.test(line)) {
      flushPara()
      flushList()
    } else if (image) {
      flushPara()
      flushList()
      out.push({ type: 'image', url: absoluteImage(image[2]), alt: plainInline(image[1]) })
    } else if (heading) {
      flushPara()
      flushList()
      const links: AppLink[] = []
      out.push(withLinks({ type: 'heading' as const, level: (heading[1].length >= 3 ? 3 : 2) as 2 | 3, text: inline(heading[2].replace(/\*\*/g, ''), links, ctx) }, links))
    } else if (line.startsWith('> ')) {
      flushPara()
      flushList()
      const links: AppLink[] = []
      out.push(withLinks({ type: 'quote' as const, text: inline(line.slice(2), links, ctx) }, links))
    } else if (item) {
      flushPara()
      const ordered = !item[1]
      if (list && list.ordered !== ordered) flushList()
      list ||= { ordered, items: [] }
      list.items.push(item[2])
    } else {
      flushList()
      para.push(line)
    }
  }
  flushPara()
  flushList()
  return out
}

// ---------------------------------------------------------------------------
// HTML (TipTap: h1–h3, p, ul/ol/li, blockquote, img, a, strong/em, br)
// ---------------------------------------------------------------------------

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '' }

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name: string) => {
    if (name[0] === '#') {
      const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10)
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : match
    }
    return ENTITIES[name.toLowerCase()] ?? match
  })
}

const attr = (tag: string, name: string) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))
  return m ? decodeEntities(m[1] ?? m[2] ?? m[3] ?? '') : null
}

const clean = (text: string) =>
  text
    .replace(/[ \t\r\f\v]*\n[ \t\r\f\v]*/g, '\n')
    .replace(/[ \t\r\f\v ]+/g, (s) => (s.includes(' ') ? ' ' : ' '))
    .replace(/ ?\n ?/g, '\n')
    .trim()

/** CMS HTML → app blocks. Unknown tags keep their text; scripts and styles are dropped. */
export function htmlAppBlocks(html: string, ctx: LinkContext = {}): AppBlock[] {
  const out: AppBlock[] = []
  const source = (html || '').replace(/<(script|style|template)[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '')
  let current: { type: 'heading' | 'paragraph' | 'quote'; level: 2 | 3; text: string; links: AppLink[] } | null = null
  let list: { ordered: boolean; items: string[]; links: AppLink[] } | null = null
  let item: string | null = null
  let link: { href: string; text: string } | null = null
  let quoteDepth = 0

  const append = (text: string) => {
    if (link) link.text += text
    if (item !== null) item += text
    else if (current) current.text += text
    else if (text.trim()) current = { type: quoteDepth ? 'quote' : 'paragraph', level: 2, text, links: [] }
  }
  const flush = () => {
    if (current) {
      const text = clean(current.text)
      if (text) {
        const block =
          current.type === 'heading'
            ? { type: 'heading' as const, level: current.level, text }
            : current.type === 'quote'
              ? { type: 'quote' as const, text }
              : { type: 'paragraph' as const, text }
        out.push(withLinks(block, current.links))
      }
    }
    current = null
  }
  const flushItem = () => {
    if (list && item !== null) {
      const text = clean(item)
      if (text) list.items.push(text)
    }
    item = null
  }
  const flushList = () => {
    flushItem()
    if (list && list.items.length) out.push(withLinks({ type: 'list' as const, ordered: list.ordered, items: list.items }, list.links))
    list = null
  }

  for (const token of source.split(/(<[^>]+>)/)) {
    if (!token) continue
    if (!token.startsWith('<')) {
      append(decodeEntities(token.replace(/\s+/g, ' ')))
      continue
    }
    const m = token.match(/^<\s*(\/)?\s*([a-z0-9]+)/i)
    if (!m) continue
    const closing = Boolean(m[1])
    const tag = m[2].toLowerCase()
    if (/^h[1-6]$/.test(tag)) {
      flush()
      if (!closing) {
        flushList()
        current = { type: 'heading', level: Number(tag[1]) >= 3 ? 3 : 2, text: '', links: [] }
      }
    } else if (tag === 'p' || tag === 'div') {
      if (item === null) flush()
      else if (closing) item += '\n'
    } else if (tag === 'blockquote') {
      flush()
      quoteDepth += closing ? -1 : 1
      quoteDepth = Math.max(0, quoteDepth)
    } else if (tag === 'ul' || tag === 'ol') {
      flush()
      if (!closing) {
        flushList()
        list = { ordered: tag === 'ol', items: [], links: [] }
      } else flushList()
    } else if (tag === 'li') {
      if (!list) list = { ordered: false, items: [], links: [] }
      flushItem()
      if (!closing) item = ''
    } else if (tag === 'br') {
      append('\n')
    } else if (tag === 'img' && !closing) {
      const src = attr(token, 'src')
      if (src && /^(https?:\/\/|\/)/i.test(src)) {
        flush()
        out.push({ type: 'image', url: absoluteImage(src), alt: attr(token, 'alt') ?? '' })
      }
    } else if (tag === 'a') {
      if (!closing) link = { href: attr(token, 'href') ?? '', text: '' }
      else if (link) {
        const text = clean(link.text)
        const target = link.href
        link = null
        if (text && target && !/^(javascript|data):/i.test(target)) {
          const l = target.startsWith('mailto:') ? { text, url: target, app: null } : appLink(text, target, ctx)
          ;(list ?? current)?.links.push(l)
        }
      }
    }
  }
  flush()
  flushList()
  return out
}

