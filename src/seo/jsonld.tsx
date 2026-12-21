/**
 * Structured data, rendered server-side as JSON-LD. Builders return plain objects;
 * <JsonLd> serialises them safely (escapes "<" so content can never close the script).
 */
import type { Locale } from '@/routes/locales'
import { ORGANIZATION, SITE_BRAND, SITE_URL, absoluteUrl } from './site'

type Thing = Record<string, unknown>

export function JsonLd({ data }: { data: Thing | Thing[] }) {
  const json = JSON.stringify(Array.isArray(data) ? { '@context': 'https://schema.org', '@graph': data } : { '@context': 'https://schema.org', ...data })
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, '\\u003c') }} />
}

export const ORG_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`

export function organization(sameAs: string[] = []): Thing {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: ORGANIZATION.name,
    url: `${SITE_URL}/de/`,
    logo: { '@type': 'ImageObject', url: absoluteUrl('/img/logo.png'), width: 1024, height: 249 },
    email: ORGANIZATION.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: ORGANIZATION.locality,
      addressRegion: ORGANIZATION.region,
      addressCountry: ORGANIZATION.country,
    },
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: ORGANIZATION.email },
    ...(sameAs.length ? { sameAs } : {}),
  }
}

export function website(locale: Locale): Thing {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: absoluteUrl(`/${locale}/`),
    name: SITE_BRAND,
    inLanguage: locale,
    publisher: { '@id': ORG_ID },
  }
}

export interface Crumb {
  name: string
  href: string
}

export function breadcrumbList(crumbs: Crumb[]): Thing {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.href),
    })),
  }
}

export function webPage(opts: { url: string; name: string; description: string; locale: Locale; type?: string }): Thing {
  return {
    '@type': opts.type ?? 'WebPage',
    '@id': `${absoluteUrl(opts.url)}#webpage`,
    url: absoluteUrl(opts.url),
    name: opts.name,
    description: opts.description,
    inLanguage: opts.locale,
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
  }
}

export function article(opts: {
  url: string
  headline: string
  description: string
  locale: Locale
  image?: string
  datePublished?: Date
  dateModified?: Date
  authorName?: string
  section?: string
}): Thing {
  return {
    '@type': 'Article',
    '@id': `${absoluteUrl(opts.url)}#article`,
    mainEntityOfPage: absoluteUrl(opts.url),
    headline: opts.headline.slice(0, 110),
    description: opts.description,
    inLanguage: opts.locale,
    ...(opts.image ? { image: absoluteUrl(opts.image) } : {}),
    ...(opts.datePublished ? { datePublished: opts.datePublished.toISOString() } : {}),
    ...(opts.dateModified ? { dateModified: opts.dateModified.toISOString() } : {}),
    ...(opts.section ? { articleSection: opts.section } : {}),
    author: opts.authorName ? { '@type': 'Person', name: opts.authorName } : { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
  }
}

export function itemList(opts: { url: string; name: string; items: { name: string; href: string; image?: string }[] }): Thing {
  return {
    '@type': 'CollectionPage',
    '@id': `${absoluteUrl(opts.url)}#collection`,
    url: absoluteUrl(opts.url),
    name: opts.name,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: opts.items.length,
      itemListElement: opts.items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: absoluteUrl(item.href),
        name: item.name,
        ...(item.image ? { image: absoluteUrl(item.image) } : {}),
      })),
    },
  }
}

export function webApplication(opts: { url: string; name: string; description: string; locale: Locale }): Thing {
  return {
    '@type': 'WebApplication',
    '@id': `${absoluteUrl(opts.url)}#app`,
    url: absoluteUrl(opts.url),
    name: opts.name,
    description: opts.description,
    inLanguage: opts.locale,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    publisher: { '@id': ORG_ID },
  }
}

export function faqPage(items: { question: string; answer: string }[]): Thing {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

/** Picture of the Premium offer in two formats (Google's merchant listings need an image on every Product). */
export const PREMIUM_IMAGES = ['/og/premium-square.jpg', '/og/premium.jpg'] as const

export function product(opts: {
  name: string
  description: string
  url: string
  /** Site paths of the product picture(s); required, a Product without one is not eligible as a merchant listing. */
  images: readonly string[]
  offers: { name: string; price: number; currency: string }[]
}): Thing {
  return {
    '@type': 'Product',
    name: opts.name,
    description: opts.description,
    image: opts.images.map((path) => absoluteUrl(path)),
    brand: { '@id': ORG_ID },
    url: absoluteUrl(opts.url),
    offers: opts.offers.map((o) => ({
      '@type': 'Offer',
      name: o.name,
      price: o.price.toFixed(2),
      priceCurrency: o.currency,
      availability: 'https://schema.org/InStock',
      url: absoluteUrl(opts.url),
    })),
  }
}
