import 'server-only'
import { getDailyHoroscope } from '@core/data/horoscopeTexts'
import {
  cardFor,
  dayKey as astroDayKey,
  MOON_ASPECT_TEXT,
  MOON_IN,
  MOON_PHASE_LABELS,
  MOON_PHASE_PREFIX,
  moonAspect,
  moonPhase,
  moonSign,
  variantFor,
} from '@core/lib/astroDay'
import { loadCards } from '@/features/cards/server'
import { getTranslator } from '@/i18n/server'
import type { WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'

/**
 * Today's daily horoscope of one sign, from the same sources as the public page
 * (/horoskope/heute/<sign>/): the sign text (getDailyHoroscope) plus the part that changes
 * with the date — the Moon and the tarot card of the day, picked exactly like
 * astroDayData(locale, sign, 'day', day) (checked by newsletter.test.ts). Plain function, no
 * 'use cache', so the cron job can call it outside a render.
 */
export interface DailyMailContent {
  sign: WesternSign
  signName: string
  /** Zurich day key, YYYY-MM-DD. */
  day: string
  theme: string
  focus: string
  advice: string
  moon: string
  moonAspect: string
  card: { id: number; name: string; text: string; advice: string } | null
}

const pickVariant = (field: string | readonly string[] | undefined, index: number) => {
  const list = Array.isArray(field) ? field : field ? [field as string] : []
  return list.length ? list[index % list.length] : ''
}

export async function dailyMailContent(locale: Locale, sign: WesternSign, day: string): Promise<DailyMailContent> {
  const [{ t }, cards] = await Promise.all([getTranslator(locale), loadCards(locale)])
  const ref = new Date(`${day}T12:00:00Z`)
  const periodKey = `day:${astroDayKey(ref)}`
  const general = getDailyHoroscope(sign, locale)
  const signName = t(`zodiac.${sign}`)
  const cardId = cardFor(sign, periodKey)
  const card = cards.card(cardId)
  const v = variantFor(6, sign, periodKey)
  const phase = moonPhase(ref)
  return {
    sign,
    signName,
    day,
    theme: general.theme,
    focus: general.focus,
    advice: general.advice,
    moon: `${MOON_IN[locale](t(`zodiac.${moonSign(ref)}`))} ${MOON_PHASE_PREFIX[locale]} ${MOON_PHASE_LABELS[locale][phase]}.`,
    moonAspect: MOON_ASPECT_TEXT[locale][moonAspect(sign, ref)](signName),
    card: card.name ? { id: cardId, name: card.name, text: pickVariant(card.upright, v), advice: pickVariant(card.advice, v + 1) } : null,
  }
}
