/**
 * Page copy of the spreads added 2026-12-14 (fourElements … astroHouses), one file per language.
 * German and English are written in full; Spanish, Italian, French and Turkish start as drafts
 * (`draft: true`): their pages answer with `noindex, follow`, stay out of the sitemap, hreflang
 * and every link list, and the hub links the reading tool instead. To publish a language, write
 * every field of the SpreadText in that file (see de.ts for the full set: background, tips, FAQ,
 * situation, an example step per position) and delete the `draft` flag.
 */
import type { Locale } from '@/routes/locales'
import type { SpreadText } from '../copy'
import type { AddedSpread } from '../logic'
import { de } from './de'
import { en } from './en'
import { es } from './es'
import { fr } from './fr'
import { it } from './it'
import { tr } from './tr'

export type AddedSpreadsCopy = Record<AddedSpread, SpreadText>

export const ADDED_SPREADS_COPY: Record<Locale, AddedSpreadsCopy> = { de, en, es, it, fr, tr }
