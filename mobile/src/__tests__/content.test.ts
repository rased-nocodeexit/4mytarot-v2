import AsyncStorage from '@react-native-async-storage/async-storage';

import { bundledContent } from '@/content/bundled';
import { CARD_IMAGE_KEYS } from '@/content/cardImages';
import { initialContent, loadContent, pickContent, validateContent } from '@/content/store';
import { LANGS, type AppContent } from '@/content/types';

const withVersion = (c: AppContent, version: string): AppContent => ({ ...c, version });

describe('content snapshot', () => {
  beforeEach(() => AsyncStorage.clear());

  it.each(LANGS)('bundled %s snapshot is valid and complete', (lang) => {
    const c = initialContent(lang);
    expect(c.cards).toHaveLength(78);
    c.cards.forEach((card, i) => {
      expect(card.id).toBe(i);
      expect(card.name).toBeTruthy();
      expect(card.meaning.upright).toBeTruthy();
      expect(card.meaning.reversed).toBeTruthy();
      expect(CARD_IMAGE_KEYS).toContain(card.key);
    });
    expect(c.spreads.length).toBeGreaterThan(0);
    expect(c.spreads.filter((s) => s.access === 'free').length).toBeGreaterThan(0);
    for (const s of c.spreads) {
      // Position ids (the API's) are unique per spread and never empty.
      const ids = s.positions.map((p) => p.id);
      expect(ids.every((id) => typeof id === 'string' && id.length > 0)).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('rejects broken or foreign snapshots', () => {
    const de = bundledContent('de');
    expect(validateContent(null, 'de')).toBeNull();
    expect(validateContent(de, 'en')).toBeNull();
    expect(validateContent({ ...de, cards: de.cards.slice(1) }, 'de')).toBeNull();
    expect(validateContent({ ...de, schema: 99 }, 'de')).toBeNull();
    expect(validateContent({ ...de, version: '' }, 'de')).toBeNull();
    // A snapshot from before position ids (an older download) is not used.
    const noIds = { ...de, spreads: de.spreads.map((s) => ({ ...s, positions: s.positions.map(({ label, description }) => ({ label, description })) })) };
    expect(validateContent(noIds, 'de')).toBeNull();
  });

  it('uses a stored copy only on top of the same bundle', () => {
    const bundled = initialContent('en');
    const remote = withVersion(bundled, 'remote-1');
    expect(pickContent(bundled, null)).toBe(bundled);
    expect(pickContent(bundled, { base: bundled.version, content: remote })).toBe(remote);
    // After an app update (new bundle) the old download is ignored.
    expect(pickContent(bundled, { base: 'older-bundle', content: remote })).toBe(bundled);
  });

  it('falls back to the bundle when offline', async () => {
    const c = await loadContent('fr', async () => {
      throw new Error('offline');
    });
    expect(c.version).toBe(bundledContent('fr').version);
  });

  it('stores a newer server version and uses it on the next start (offline)', async () => {
    const bundled = initialContent('tr');
    const remote = withVersion(bundled, 'server-v2');
    expect((await loadContent('tr', async () => remote)).version).toBe('server-v2');
    expect((await loadContent('tr')).version).toBe('server-v2');
    // The server going back to the bundled version drops the stored copy.
    expect((await loadContent('tr', async () => bundled)).version).toBe(bundled.version);
    expect((await loadContent('tr')).version).toBe(bundled.version);
  });

  it('ignores an invalid server answer', async () => {
    const c = await loadContent('it', async () => ({ version: 'x', lang: 'it', cards: [] }));
    expect(c.version).toBe(bundledContent('it').version);
  });
});
