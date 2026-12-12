import type { Locale } from '@/routes/locales'
import { de } from './de'
import { en } from './en'
import { es } from './es'
import { fr } from './fr'
import { it } from './it'
import { tr } from './tr'
import type { PrivacyExtra } from './types'

export type { PrivacyExtra, PrivacyProvider } from './types'

export const PRIVACY_EXTRA: Record<Locale, PrivacyExtra> = { de, en, es, fr, it, tr }
