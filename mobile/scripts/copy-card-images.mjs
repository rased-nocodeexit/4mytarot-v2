// Copies the 78 card faces (public/cards/rws: the 1909 Rider-Waite-Smith deck by Pamela Colman
// Smith, public domain, built by scripts/maintenance/build-rws-cards.mts) and the back
// (public/cards/back.jpg) from the website into mobile/assets/cards, by the keys of the content
// snapshot. Run from mobile/:
//   node scripts/copy-card-images.mjs
// The app keeps the plain file names (assets/cards/<key>.jpg); to switch decks, point `faces`
// below at the new folder and re-run, or edit src/content/cardImages.ts, the one module that
// maps cards to images.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const mobile = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cardsDir = join(mobile, '..', 'public', 'cards');
const faces = join(cardsDir, 'rws');
const target = join(mobile, 'assets', 'cards');
const { cards } = JSON.parse(readFileSync(join(mobile, 'assets', 'content', 'en.json'), 'utf8'));

mkdirSync(target, { recursive: true });
const files = [[cardsDir, 'back.jpg'], ...cards.map((c) => [faces, `${c.key}.jpg`])];
for (const [dir, file] of files) {
  const from = join(dir, file);
  if (!existsSync(from)) throw new Error(`missing ${from}`);
  copyFileSync(from, join(target, file));
}
console.log(`copied ${files.length} images`);
