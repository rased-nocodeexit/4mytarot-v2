/**
 * Admin strings that are new in v2 (no v1 translation key exists): keys start with
 * "adminv2.". German and English are maintained; the other admin languages fall back
 * to English. One file per admin area so parallel work does not collide.
 */
import type { Locale } from '@/routes/locales'
import { adsMessages } from './ads'
import { aiMessages } from './ai'
import { commerceMessages } from './commerce'
import { contentMessages } from './content'
import { coreMessages } from './core'
import { emailMessages } from './email'
import { seoMessages } from './seo'
import { seoTrackingMessages } from './seoTracking'
import { tarotMessages } from './tarot'
import { visitorMessages } from './visitors'

export interface AreaMessages {
  de: Record<string, string>
  en: Record<string, string>
}

const AREAS: AreaMessages[] = [coreMessages, contentMessages, seoMessages, commerceMessages, emailMessages, tarotMessages, visitorMessages, aiMessages, adsMessages, seoTrackingMessages]

export function adminV2Messages(locale: Locale): Record<string, string> {
  const out: Record<string, string> = {}
  for (const area of AREAS) Object.assign(out, area.en, locale === 'de' ? area.de : {})
  return out
}
