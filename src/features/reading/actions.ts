'use server'

/**
 * Server Functions for the tarot islands: the texts a reading needs once it is drawn.
 * Public, read-only data; inputs are validated so nothing else can be requested.
 */
import { isLocale } from '@/routes/locales'
import { DECK_SIZE } from './logic'
import { isMessageGroup, type MessageGroup } from './messages'
import { cardTexts, quickCards, toolMessages, type CardText, type QuickCard } from './server'

export async function fetchToolMessages(locale: string, group: MessageGroup) {
  if (!isLocale(locale) || !isMessageGroup(group)) throw new Error('Bad request')
  return toolMessages(locale, group)
}

export async function fetchCardTexts(locale: string, ids: number[]): Promise<CardText[]> {
  const valid =
    Array.isArray(ids) &&
    ids.length > 0 &&
    ids.length <= 12 &&
    new Set(ids).size === ids.length &&
    ids.every((id) => Number.isInteger(id) && id >= 0 && id < DECK_SIZE)
  if (!isLocale(locale) || !valid) throw new Error('Bad request')
  return cardTexts(locale, ids)
}

/** The instant three-card draw of the "tarot online" page. */
export async function drawQuickCards(locale: string): Promise<QuickCard[]> {
  if (!isLocale(locale)) throw new Error('Bad request')
  return quickCards(locale)
}
