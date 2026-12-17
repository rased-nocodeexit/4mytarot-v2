/** Small deterministic random helpers (no crypto needed: nothing here is a secret). */

/** FNV-1a 32-bit hash of a string. */
export function hashString(value: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32: a seeded generator returning floats in [0, 1). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random id for this installation (keys the daily card when nobody is signed in). */
export function randomId(random: () => number = Math.random): string {
  let out = '';
  for (let i = 0; i < 24; i++) out += Math.floor(random() * 36).toString(36);
  return out;
}
