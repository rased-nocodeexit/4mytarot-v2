/**
 * The draw: a shuffled 78-card deck (Fisher–Yates) where every card carries its own
 * orientation, laid out as a fan the user picks from. Picking takes a card out of the fan,
 * so a reading can never hold the same card twice. Pure; covered by draw.test.ts.
 */
import { DECK_SIZE } from '@/content/types';

/** Chance of a reversed card (the website's REVERSED_CHANCE). */
export const REVERSED_CHANCE = 0.3;

export interface DeckCard {
  id: number;
  reversed: boolean;
}

export function shuffleDeck(random: () => number = Math.random, size: number = DECK_SIZE): DeckCard[] {
  const ids = Array.from({ length: size }, (_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.map((id) => ({ id, reversed: random() < REVERSED_CHANCE }));
}

/**
 * One more shuffle by touch: the deck is cut at a random point and riffled, then the
 * orientation of a few cards turns (as when a real deck is shuffled hand over hand).
 */
export function reshuffle(deck: readonly DeckCard[], random: () => number = Math.random): DeckCard[] {
  const cut = 1 + Math.floor(random() * (deck.length - 1));
  const left = deck.slice(0, cut);
  const right = deck.slice(cut);
  const out: DeckCard[] = [];
  while (left.length || right.length) {
    const fromLeft = right.length === 0 || (left.length > 0 && random() < left.length / (left.length + right.length));
    const card = (fromLeft ? left : right).shift()!;
    out.push(random() < 0.08 ? { ...card, reversed: !card.reversed } : card);
  }
  return out;
}

export interface DrawState {
  deck: DeckCard[];
  /** Fan indexes already picked, in picking order. */
  picked: number[];
}

export const startDraw = (deck: DeckCard[]): DrawState => ({ deck, picked: [] });

/** Takes the card at a fan index; unchanged when it was picked already or the spread is full. */
export function pick(state: DrawState, fanIndex: number, needed: number): DrawState {
  if (fanIndex < 0 || fanIndex >= state.deck.length) return state;
  if (state.picked.includes(fanIndex) || state.picked.length >= needed) return state;
  return { ...state, picked: [...state.picked, fanIndex] };
}

/** The drawn cards in picking order (position 1, 2, …). */
export function drawnCards(state: DrawState): DeckCard[] {
  return state.picked.map((i) => state.deck[i]);
}

/** A whole draw at once (tests, quick draws): `count` distinct cards. */
export function drawCards(count: number, random: () => number = Math.random): DeckCard[] {
  return shuffleDeck(random).slice(0, count);
}
