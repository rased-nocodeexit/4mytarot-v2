import { DECK_SIZE } from '@/content/types';
import { dailyCardFor, localDay, todaysCard } from '@/lib/daily';

describe('daily card', () => {
  it('is the same for the same person and day', () => {
    expect(dailyCardFor('user-a', '2026-12-17')).toEqual(dailyCardFor('user-a', '2026-12-17'));
  });

  it('changes with the day and the person', () => {
    const days = Array.from({ length: 30 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`);
    const cards = new Set(days.map((d) => dailyCardFor('user-a', d).cardId));
    expect(cards.size).toBeGreaterThan(15);
    const people = new Set(Array.from({ length: 30 }, (_, i) => dailyCardFor(`user-${i}`, '2026-12-17').cardId));
    expect(people.size).toBeGreaterThan(15);
  });

  it('always yields a valid card and about 30 % reversed', () => {
    let reversed = 0;
    for (let i = 0; i < 2000; i++) {
      const c = dailyCardFor(`u${i}`, '2026-01-01');
      expect(c.cardId).toBeGreaterThanOrEqual(0);
      expect(c.cardId).toBeLessThan(DECK_SIZE);
      if (c.reversed) reversed++;
    }
    expect(reversed / 2000).toBeGreaterThan(0.24);
    expect(reversed / 2000).toBeLessThan(0.36);
  });

  it('keeps the card revealed today, ignores an older one', () => {
    const shown = { day: '2026-12-17', cardId: 5, reversed: true };
    expect(todaysCard('other-user', '2026-12-17', shown)).toBe(shown);
    expect(todaysCard('user-a', '2026-12-18', shown)).toEqual(dailyCardFor('user-a', '2026-12-18'));
  });

  it('formats the local calendar day', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
