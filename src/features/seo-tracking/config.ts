/**
 * What the weekly SEO snapshot follows: the six priority landing pages (client brief of
 * 24 Dec 2026) in all six languages, each with one main keyword per language. Keywords are
 * what people type (Google autocomplete, Dec 2026), lower case as Search Console stores them.
 * Pure module.
 */
import type { Route } from '@/routes/registry'
import type { Locale } from '@/routes/locales'

export interface PriorityPage {
  /** Stable id used in snapshots and the admin table. */
  id: 'tarotOnline' | 'yearCard' | 'yesNo' | 'birthCard' | 'lifePath' | 'moonCalendar2027'
  route: Route
  keywords: Record<Locale, string>
}

export const PRIORITY_PAGES: PriorityPage[] = [
  {
    id: 'tarotOnline',
    route: { key: 'tarotOnline' },
    keywords: {
      de: 'tarot legen online kostenlos',
      en: 'free tarot reading online',
      es: 'tirada de tarot gratis',
      fr: 'tirage tarot gratuit',
      it: 'tarocchi online gratis',
      tr: 'tarot falı bak',
    },
  },
  {
    id: 'yearCard',
    route: { key: 'yearCard' },
    keywords: {
      de: 'tarot jahreskarte berechnen',
      en: 'tarot year card calculator 2027',
      es: 'arcano del año 2027',
      fr: "carte de l'année tarot 2027",
      it: "arcano dell'anno 2027",
      tr: 'tarot yıl kartı hesaplama',
    },
  },
  {
    id: 'yesNo',
    route: { key: 'yesNo' },
    keywords: {
      de: 'ja nein tarot',
      en: 'yes or no tarot',
      es: 'tarot si o no',
      fr: 'tarot oui non',
      it: 'tarocchi si o no',
      tr: 'evet hayır tarot falı',
    },
  },
  {
    id: 'birthCard',
    route: { key: 'birthCard' },
    keywords: {
      de: 'tarot geburtskarte berechnen',
      en: 'tarot birth card calculator',
      es: 'arcano de nacimiento',
      fr: 'arcane de naissance',
      it: 'arcano di nascita',
      tr: 'tarot doğum kartı hesaplama',
    },
  },
  {
    id: 'lifePath',
    route: { key: 'lifePathNumber' },
    keywords: {
      de: 'lebenszahl berechnen',
      en: 'life path number calculator',
      es: 'calcular numero de vida',
      fr: 'calcul chemin de vie',
      it: 'calcolo numero del destino',
      tr: 'yaşam yolu sayısı hesaplama',
    },
  },
  {
    id: 'moonCalendar2027',
    route: { key: 'moonCalendarYear', year: 2027 },
    keywords: {
      de: 'mondkalender 2027',
      en: 'moon calendar 2027',
      es: 'calendario lunar 2027',
      fr: 'calendrier lunaire 2027',
      it: 'calendario lunare 2027',
      tr: '2027 dolunay takvimi',
    },
  },
]

/** How many queries a snapshot keeps (the admin shows the top of this list). */
export const TOP_QUERIES = 100

/** Weeks reconstructed from Search Console history on the first run (Google keeps 16 months). */
export const BACKFILL_WEEKS = 16
