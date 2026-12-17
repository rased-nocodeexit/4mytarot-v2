/**
 * The one place that maps cards to image files.
 *
 * Faces: the 1909 Rider-Waite-Smith deck drawn by Pamela Colman Smith (public domain; scans from
 * Wikimedia Commons), built into public/cards/rws/ (512×768 JPEG, 2:3) by
 * scripts/maintenance/build-rws-cards.mts; next/image resizes them per request.
 * The folder is part of the URL on purpose: a deck change gets new, uncached URLs, and the
 * previous AI-drawn set (public/cards/*.jpg) stays reachable for old links and image-search hits.
 */
import { CARD_COUNT, cardFileKey } from './tarotCardKeys'

export const CARD_IMAGE_SIZE = { width: 512, height: 768 } as const

/** Public folder of the current card faces. */
export const CARD_IMAGE_DIR = '/cards/rws'

/** Changes with the deck: a query on the generated share images (og/pin) that embed a face. */
export const CARD_ART_VERSION = 'rws1909'

export const cardBack = '/cards/back.jpg'

/** Card id → site path (0-21 Major Arcana, then wands, cups, swords, pentacles: Ace … King). */
export const cardImages: Record<number, string> = Object.fromEntries(
  Array.from({ length: CARD_COUNT }, (_, id) => [id, `${CARD_IMAGE_DIR}/${cardFileKey(id)}.jpg`]),
)

export const getCardImage = (cardId: number): string | undefined => cardImages[cardId]

/** The 1200×630 share image of a card page (src/app/og/card); the version query busts year-long caches. */
export const ogCardImage = (cardId: number): string => `/og/card/${cardId}/?v=${CARD_ART_VERSION}`

/** The 1000×1500 Pinterest image of a card (src/app/og/pin). */
export const pinCardImage = (lang: string, cardId: number): string => `/og/pin/${lang}/${cardId}?v=${CARD_ART_VERSION}`

/** Alt text of a card face where the page presents the picture itself (lexicon, card articles). */
export const cardImageAlt = (cardName: string): string => `${cardName} – Rider-Waite-Smith Tarot (1909, Pamela Colman Smith)`
