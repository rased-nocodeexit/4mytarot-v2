import 'server-only'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { brandedEmail } from '@/server/mailer'
import { CONFIRM_MAIL_COPY, DAILY_MAIL_COPY } from './copy'
import type { DailyMailContent } from './content'

/** Confirmation and daily mails in the shared branded shell (brandedEmail escapes every value). */
export interface BuiltMail {
  subject: string
  html: string
  text: string
  headers?: Record<string, string>
}

const INTL: Record<Locale, string> = { de: 'de-CH', en: 'en-US', es: 'es', it: 'it-CH', fr: 'fr-CH', tr: 'tr' }

/** Trailing slash: the site uses trailingSlash, so the link must not hop through a 308. */
export const newsletterApiUrl = (action: 'confirm' | 'unsubscribe', token: string, locale: Locale) =>
  absoluteUrl(`/api/newsletter/${action}/?token=${encodeURIComponent(token)}&lang=${locale}`)

export function confirmEmail(locale: Locale, signName: string, token: string): BuiltMail {
  const t = CONFIRM_MAIL_COPY[locale]
  const url = newsletterApiUrl('confirm', token, locale)
  const paragraphs = [t.intro(signName), t.action, t.validity]
  return {
    subject: t.subject,
    html: brandedEmail({ lang: locale, heading: t.heading, paragraphs, button: { label: t.button, url }, footnote: t.footnote }),
    text: [t.heading, ...paragraphs, `${t.button}: ${url}`, t.footnote].join('\n\n'),
  }
}

export function formatMailDay(locale: Locale, day: string): string {
  return new Intl.DateTimeFormat(INTL[locale], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`))
}

/**
 * The daily mail. `unsubscribe.oneClick` adds List-Unsubscribe + List-Unsubscribe-Post
 * (RFC 8058: Gmail / Yahoo show their own unsubscribe button and POST to the URL).
 */
export function dailyHoroscopeEmail(
  locale: Locale,
  c: DailyMailContent,
  opts: { member: boolean; unsubscribe: { url: string; oneClick: boolean } },
): BuiltMail {
  const t = DAILY_MAIL_COPY[locale]
  const utm = 'utm_source=newsletter&utm_medium=email&utm_campaign=daily_horoscope'
  const pageUrl = `${absoluteUrl(href(locale, { key: 'dailyHoroscopeSign', sign: c.sign }))}?${utm}`
  const premiumUrl = `${absoluteUrl(href(locale, { key: 'prices' }))}?${utm}`
  const card = c.card ? [`🃏 ${t.cardLabel} ${c.card.name}`, ...(c.card.text ? [c.card.text] : [])] : []
  const paragraphs = [
    c.theme,
    `${t.focusLabel} ${c.focus}`,
    `💡 ${t.adviceLabel} ${c.advice}`,
    `🌙 ${c.moon} ${c.moonAspect}`,
    ...card,
    `✨ ${t.teaser} ${premiumUrl}`,
  ]
  const footnote = opts.member ? t.footnoteMember : t.footnoteSubscriber
  const heading = t.heading(c.signName)
  return {
    subject: t.subject(c.signName, formatMailDay(locale, c.day)),
    html: brandedEmail({
      lang: locale,
      heading,
      paragraphs,
      button: { label: t.button, url: pageUrl },
      footnote,
      footnoteLink: { label: t.unsubscribe, url: opts.unsubscribe.url },
    }),
    text: [
      heading,
      ...paragraphs.slice(0, -1),
      `${t.button}: ${pageUrl}`,
      `${t.teaser}\n${t.teaserLink}: ${premiumUrl}`,
      `—\n${footnote}\n${t.unsubscribe}: ${opts.unsubscribe.url}`,
    ].join('\n\n'),
    headers: opts.unsubscribe.oneClick ? { 'List-Unsubscribe': `<${opts.unsubscribe.url}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined,
  }
}
