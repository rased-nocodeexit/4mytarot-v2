import { drawCards, drawnCards, pick, reshuffle, shuffleDeck, startDraw } from '@/lib/draw';
import { seededRandom } from '@/lib/random';

describe('shuffle and draw', () => {
  it('a shuffled deck holds every card exactly once', () => {
    const deck = shuffleDeck(seededRandom(1));
    expect(deck).toHaveLength(78);
    expect(new Set(deck.map((c) => c.id)).size).toBe(78);
  });

  it('reshuffling keeps every card exactly once', () => {
    let deck = shuffleDeck(seededRandom(2));
    const random = seededRandom(3);
    for (let i = 0; i < 25; i++) deck = reshuffle(deck, random);
    expect(deck).toHaveLength(78);
    expect(new Set(deck.map((c) => c.id)).size).toBe(78);
  });

  it('draws never repeat a card', () => {
    for (let seed = 0; seed < 200; seed++) {
      const cards = drawCards(12, seededRandom(seed));
      expect(new Set(cards.map((c) => c.id)).size).toBe(12);
    }
  });

  it('reverses about 30 % of the cards', () => {
    const deck = Array.from({ length: 50 }, (_, s) => shuffleDeck(seededRandom(1000 + s))).flat();
    const share = deck.filter((c) => c.reversed).length / deck.length;
    expect(share).toBeGreaterThan(0.25);
    expect(share).toBeLessThan(0.35);
    // Some reversals must exist: a reversed card shows its reversed meaning.
    expect(deck.some((c) => c.reversed)).toBe(true);
  });

  it('picking from the fan: no fan position twice, never more than the spread needs', () => {
    let state = startDraw(shuffleDeck(seededRandom(4)));
    state = pick(state, 10, 3);
    state = pick(state, 10, 3);
    state = pick(state, 40, 3);
    state = pick(state, 77, 3);
    state = pick(state, 5, 3);
    state = pick(state, 99, 3);
    expect(state.picked).toEqual([10, 40, 77]);
    const cards = drawnCards(state);
    expect(cards.map((c) => c.id)).toEqual([state.deck[10].id, state.deck[40].id, state.deck[77].id]);
    expect(new Set(cards.map((c) => c.id)).size).toBe(3);
  });
});
