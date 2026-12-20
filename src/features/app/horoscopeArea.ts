/**
 * The life-area horoscope (love, career, finance, health) of GET /api/app/v1/horoscope/<lang>/<sign>?area=…
 * as sections, built exactly like the website's page /horoscopes/<area>/<sign>
 * (src/app/[lang]/(site)/horoscopes/[area]/[sign]/page.tsx):
 *
 *   lead           today's generated daily text, its section for the area (health reads the
 *                  wellbeing part: no health advice) while it exists; else the static area text
 *                  of the sign (theme + current energy, @core/data/lifeAreaHoroscopeTexts)
 *   opportunities, challenges, advice   always the static area text
 *
 * The page has no other period: the Moon and card panel next to it is this week's.
 * Pure module (texts in, sections out), covered by horoscopeArea.test.ts.
 */
import type { LifeAreaHoroscopeContent } from '@core/data/lifeAreaHoroscopeTexts'
import type { SectionKey } from '@/features/astro/fresh/copy'
import type { LifeArea } from '@/routes/astro'

/** The section of today's generated daily text each area shows (the page's own AREA_SECTION). */
export const AREA_SECTION: Record<LifeArea, SectionKey> = { love: 'love', career: 'career', finance: 'money', health: 'wellbeing' }

export interface AreaSection {
  key: string
  title: string
  paragraphs: string[]
}

export interface AreaLabels {
  /** The area's name (heading of the static lead, which the page shows without one). */
  area: string
  /** The generated text's heading of the area section (freshCopy(locale).sections[AREA_SECTION[area]]). */
  today: string
  opportunities: string
  challenges: string
  advice: string
}

const clean = (texts: (string | null | undefined)[]) => texts.map((t) => t?.trim() ?? '').filter(Boolean)

function section(key: string, title: string, texts: (string | null | undefined)[]): AreaSection[] {
  const paragraphs = clean(texts)
  return paragraphs.length ? [{ key, title, paragraphs }] : []
}

/**
 * The sections of one life-area horoscope. `todayText` is the area's section of today's
 * generated daily text (null when there is none). Section keys: the generated section's key
 * (`love career money wellbeing`) or `theme` for the static lead, then
 * `opportunities challenges advice`. Empty texts are left out.
 */
export function lifeAreaSections(
  area: LifeArea,
  general: LifeAreaHoroscopeContent,
  todayText: string | null | undefined,
  labels: AreaLabels,
): { source: 'generated' | 'static'; sections: AreaSection[] } {
  const today = todayText?.trim() || null
  const lead = today ? section(AREA_SECTION[area], labels.today, [today]) : section('theme', labels.area, [general.theme, general.currentEnergy])
  return {
    source: today ? 'generated' : 'static',
    sections: [
      ...lead,
      ...section('opportunities', labels.opportunities, [general.opportunities]),
      ...section('challenges', labels.challenges, [general.challenges]),
      ...section('advice', labels.advice, [general.advice]),
    ],
  }
}
