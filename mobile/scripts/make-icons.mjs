/**
 * Rebuilds the app icon set from the brand motif (the website's card mark: two tarot cards,
 * the "4" and the moon, gold on deep night), which lives in assets/images/splash-icon.png
 * (transparent, 1024 px). Run from the repository root (sharp comes with the website):
 *
 *   node mobile/scripts/make-icons.mjs
 *
 * - icon.png (iOS, 1024): the motif larger (≈ 78 % of the width instead of 68 %) and optically
 *   centred, on the night colour with a faint gold aura, so it still reads at 40 and 29 pt.
 * - android-icon-background.png: the same night + aura (adaptive icon background layer).
 * - android-icon-monochrome.png: the gold line art only (cards' outlines, "4", moon, stars) as a
 *   single-colour mask for Android 13 themed icons; the old file was a filled silhouette.
 * The adaptive foreground and the splash keep their artwork.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/images');
const NIGHT = '#070706';
const SIZE = 1024;

/** Night background with a soft gold aura, as on the website's hero. */
const aura = (size) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <defs><radialGradient id="a" cx="50%" cy="46%" r="62%">
    <stop offset="0" stop-color="#2a2312"/><stop offset="0.55" stop-color="#110f0a"/><stop offset="1" stop-color="${NIGHT}"/>
  </radialGradient></defs><rect width="100%" height="100%" fill="url(#a)"/></svg>`);

async function motif(width) {
  // The splash artwork trimmed to the motif itself, then scaled.
  const trimmed = await sharp(resolve(dir, 'splash-icon.png')).trim({ threshold: 1 }).toBuffer();
  return sharp(trimmed).resize({ width }).png().toBuffer();
}

async function icon() {
  const art = await motif(Math.round(SIZE * 0.78));
  const meta = await sharp(art).metadata();
  const left = Math.round((SIZE - meta.width) / 2);
  // Optical centre: a little above the middle.
  const top = Math.round((SIZE - meta.height) / 2 - SIZE * 0.012);
  await sharp(aura(SIZE))
    .composite([{ input: art, left, top }])
    .flatten({ background: NIGHT })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(resolve(dir, 'icon.png'));
}

async function background() {
  await sharp(aura(SIZE)).flatten({ background: NIGHT }).removeAlpha().png({ compressionLevel: 9 }).toFile(resolve(dir, 'android-icon-background.png'));
}

async function monochrome() {
  // Keep the bright gold strokes of the adaptive foreground, drop the dark card faces.
  const { data, info } = await sharp(resolve(dir, 'android-icon-foreground.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const [r, g, b, a] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2], data[i * 4 + 3]];
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const t = Math.min(1, Math.max(0, (lum - 0.32) / 0.25));
    out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = 255;
    out[i * 4 + 3] = Math.round(a * t * t * (3 - 2 * t));
  }
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(resolve(dir, 'android-icon-monochrome.png'));
}

await icon();
await background();
await monochrome();
console.log('icons written to', dir);
