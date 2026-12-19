import { recurringCards, cleanNote, sortReadings } from '@/lib/journal';
import { frenchSpacing } from '@/lib/typography';
import { routeForUrl, shiftTime } from '@/notifications/links';

describe('notification links', () => {
  it('routes the daily-card link in every spelling', () => {
    expect(routeForUrl('4mytarot://daily-card')).toBe('/');
    expect(routeForUrl('fourmytarot://daily-card')).toBe('/');
    expect(routeForUrl('/daily-card')).toBe('/');
    expect(routeForUrl('4mytarot://journal')).toBe('/journal');
    expect(routeForUrl('4mytarot://somewhere')).toBeNull();
    expect(routeForUrl(undefined)).toBeNull();
  });

  it('moves the reminder time around midnight', () => {
    expect(shiftTime('08:00', 15)).toBe('08:15');
    expect(shiftTime('00:00', -15)).toBe('23:45');
    expect(shiftTime('23:45', 15)).toBe('00:00');
  });
});

describe('journal', () => {
  it('counts recurring cards across readings and daily cards', () => {
    const readings = [
      { cards: [{ cardId: 1, reversed: false, position: 'past' }, { cardId: 2, reversed: true, position: 'present' }] },
      { cards: [{ cardId: 2, reversed: false, position: 'past' }, { cardId: 3, reversed: false, position: 'present' }] },
    ];
    const daily = [{ cardId: 2, reversed: true }, { cardId: 3, reversed: false }, { cardId: 9, reversed: false }];
    expect(recurringCards(readings, daily)).toEqual([
      { cardId: 2, count: 3, reversed: 2 },
      { cardId: 3, count: 2, reversed: 0 },
    ]);
  });

  it('sorts newest first and cleans notes', () => {
    const sorted = sortReadings([{ createdAt: '2026-01-01T00:00:00Z' }, { createdAt: '2026-03-01T00:00:00Z' }]);
    expect(sorted[0].createdAt).toBe('2026-03-01T00:00:00Z');
    expect(cleanNote('  ')).toBeNull();
    expect(cleanNote('a\r\nb ')).toBe('a\nb');
    expect(cleanNote('x'.repeat(3000))).toHaveLength(2000);
  });
});

describe('French spacing', () => {
  it('keeps ? ! : ; and » with the word before them', () => {
    expect(frenchSpacing('Quel petit pas te semble juste ?', 'fr')).toBe('Quel petit pas te semble juste ?');
    expect(frenchSpacing('« Tarot » : oui !', 'fr')).toBe('« Tarot » : oui !');
    expect(frenchSpacing('What now ?', 'en')).toBe('What now ?');
  });
});
