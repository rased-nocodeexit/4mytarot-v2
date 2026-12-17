// Copies the 78 card faces and the back from the website (public/cards) into
// mobile/assets/cards, by the keys of the content snapshot. Run from mobile/:
//   node scripts/copy-card-images.mjs
// To switch decks, replace the files in assets/cards (same names) or edit
// src/content/cardImages.ts, the one module that maps cards to images.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const mobile = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(mobile, '..', 'public', 'cards');
const target = join(mobile, 'assets', 'cards');
const { cards } = JSON.parse(readFileSync(join(mobile, 'assets', 'content', 'en.json'), 'utf8'));

mkdirSync(target, { recursive: true });
const files = ['back.jpg', ...cards.map((c) => `${c.key}.jpg`)];
for (const file of files) {
  const from = join(source, file);
  if (!existsSync(from)) throw new Error(`missing ${from}`);
  copyFileSync(from, join(target, file));
}
console.log(`copied ${files.length} images`);
