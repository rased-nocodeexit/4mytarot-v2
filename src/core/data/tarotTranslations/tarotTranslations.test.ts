import { describe, it, expect } from 'vitest';
import { tarotDeck } from '../tarotDeck';
import { getCardTranslation, loadTarotTranslations } from './index';

describe('tarot translation loading', () => {
  it('serves every card in a language that covers the whole deck', async () => {
    await loadTarotTranslations('en');

    for (const card of tarotDeck) {
      expect(getCardTranslation(card.id, 'en')?.name, `card ${card.id}`).toBeTruthy();
    }
  });

  // Italian used to be missing cards 40-42 (Five/Six/Seven of Cups) and silently served German
  // for them on Italian pages. Every non-German table must now cover the whole deck itself, so a
  // gap can never again leak German text through the fallback in getCardTranslation.
  it.each(['en', 'es', 'it', 'fr', 'tr'] as const)('%s covers the whole deck without a German fallback', async (lang) => {
    const { tarotEN } = await import('./en');
    const { tarotES } = await import('./es');
    const { tarotIT } = await import('./it');
    const { frTarotTranslations } = await import('./fr');
    const { trTarotTranslations } = await import('./tr');
    const table = { en: tarotEN, es: tarotES, it: tarotIT, fr: frTarotTranslations, tr: trTarotTranslations }[lang];

    for (const card of tarotDeck) {
      expect(table[card.id]?.name, `card ${card.id}`).toBeTruthy();
    }
  });

  it('serves Italian, not German, for the Five to Seven of Cups', async () => {
    await loadTarotTranslations('it');

    expect(getCardTranslation(40, 'it').name).toBe('Cinque di Coppe');
    expect(getCardTranslation(41, 'it').name).toBe('Sei di Coppe');
    expect(getCardTranslation(42, 'it').name).toBe('Sette di Coppe');
  });
});
