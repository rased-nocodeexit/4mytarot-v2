/**
 * Page copy of the spreads added 2026-12-14 (fourElements … astroHouses), one file per language.
 * All six languages are written in full (German and English live 2026-12-14, the others
 * 2026-12-15). A spread marked `draft: true` in a language answers with `noindex, follow`, stays
 * out of the sitemap, hreflang and every link list, and the hub links the reading tool instead;
 * to publish it, write every field of the SpreadText (see de.ts for the full set: background,
 * tips, FAQ, situation, an example step per position) and delete the flag.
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
