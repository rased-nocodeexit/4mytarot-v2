/**
 * Builds the 78 card faces of the site (public/cards/rws/<key>.jpg, 512×768 JPEG) from scans of
 * the 1909 Rider-Waite-Smith deck by Pamela Colman Smith (public domain). Source: Wikimedia
 * Commons, category "Rider-Waite tarot deck (Roses & Lilies)", files "RWS1909 - 00 Fool.jpeg" …
 * "RWS1909 - Wands 14.jpeg" (about 820×1430 each).
 *
 *   npx tsx scripts/maintenance/build-rws-cards.mts <source-dir> [--out=public/cards/rws] [--only=major-00-fool,…]
 *
 * In <source-dir> each card may be named like the Commons file ("RWS1909 - 08 Strength.jpeg"),
 * like the site file ("major-08-strength.jpg") or "src-major-08-strength.jpg".
 *
 * The scans are not 2:3 (the 1909 cards are about 70 × 120 mm) and their edges differ: rounded
 * corners on white, some cut right at the black frame. So every scan is straightened by the
 * angle of its black frame line, cut to just outside that frame, and centred on a 2:3 canvas in
 * the card's own paper tone (median of the paper around the frame). Nothing is stretched and
 * nothing inside the frame (picture, number, title) is cut. Re-running gives the same files.
 * Commit the output, then run mobile/scripts/copy-card-images.mjs for the app.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import sharp, { type Sharp } from 'sharp'
import { CARD_COUNT, cardFileKey } from '../../src/core/data/tarotCardKeys'

const WIDTH = 512
const HEIGHT = 768
/** Paper above and below the frame on the 768 px canvas; the sides get what the 2:3 box leaves. */
const MARGIN_Y = 22
/** Source pixels kept outside the outer edge of the frame line (its soft edge). */
const PAD = 4
/** A pixel darker than this (0-255) belongs to the ink frame. */
const INK = 130
/** Ink pixels in a row (going inward) that make the frame line. */
const RUN = 2
/** Lighter than this (0-255), OUTSIDE px beyond a dark line, is the scanner bed, not card paper. */
const BED = 228
const OUTSIDE = 7

const MAJOR_NAMES = [
  'Fool', 'Magician', 'High Priestess', 'Empress', 'Emperor', 'Hierophant', 'Lovers', 'Chariot',
  'Strength', 'Hermit', 'Wheel of Fortune', 'Justice', 'Hanged Man', 'Death', 'Temperance', 'Devil',
  'Tower', 'Star', 'Moon', 'Sun', 'Judgement', 'World',
]
const SUITS = ['Wands', 'Cups', 'Swords', 'Pentacles']
const pad2 = (n: number) => String(n).padStart(2, '0')

/** Commons file name of a card, e.g. 8 → "RWS1909 - 08 Strength.jpeg" (the 1909 deck numbers Strength VIII, Justice XI). */
function commonsName(cardId: number): string {
  if (cardId < 22) return `RWS1909 - ${pad2(cardId)} ${MAJOR_NAMES[cardId]}.jpeg`
  const i = cardId - 22
  return `RWS1909 - ${SUITS[Math.floor(i / 14)]} ${pad2((i % 14) + 1)}.jpeg`
}

const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)

interface Grey {
  data: Buffer
  width: number
  height: number
}

/** Robust straight-line fit v = m·u + c through the points (outliers from scenery dropped). */
function fitLine(points: [number, number][]): { m: number; c: number; share: number } {
  const all = points.length
  const sorted = points.map((p) => p[1]).sort((a, b) => a - b)
  const median = sorted[sorted.length >> 1]
  let kept = points.filter((p) => Math.abs(p[1] - median) < 15)
  let m = 0
  let c = median
  for (let round = 0; round < 3; round++) {
    const n = kept.length
    let su = 0, sv = 0, suu = 0, suv = 0
    for (const [u, v] of kept) {
      su += u
      sv += v
      suu += u * u
      suv += u * v
    }
    const det = n * suu - su * su
    if (n < 10 || det === 0) break
    m = (n * suv - su * sv) / det
    c = (sv - m * su) / n
    kept = kept.filter(([u, v]) => Math.abs(v - (m * u + c)) < 3)
  }
  return { m, c, share: kept.length / Math.max(1, all) }
}

/** The four sides of the black frame as lines (x of the left/right side by y, y of top/bottom by x). */
function findFrame({ data, width: W, height: H }: Grey) {
  // The frame starts where RUN pixels in a row, going inward, are ink and there is paper (or the
  // end of the scan) just outside. The thin shadow along the card's cut edge has the white
  // scanner bed outside it, so it is skipped.
  const ink = (x: number, y: number, dx: number, dy: number) => {
    for (let k = 0; k < RUN; k++) {
      const xx = x + k * dx
      const yy = y + k * dy
      if (xx < 0 || yy < 0 || xx >= W || yy >= H || data[yy * W + xx] >= INK) return false
    }
    const ox = x - OUTSIDE * dx
    const oy = y - OUTSIDE * dy
    // Beyond the scan: look at its last pixel instead (a frame cut by the scan edge is still ink there).
    const cx = Math.min(W - 1, Math.max(0, ox))
    const cy = Math.min(H - 1, Math.max(0, oy))
    return data[cy * W + cx] < BED
  }
  const scanX = (y: number, fromRight: boolean): number | null => {
    if (fromRight) {
      for (let x = W - 1; x > W * 0.8; x--) if (ink(x, y, -1, 0)) return x
    } else {
      for (let x = 0; x < W * 0.2; x++) if (ink(x, y, 1, 0)) return x
    }
    return null
  }
  const scanY = (x: number, fromBottom: boolean): number | null => {
    if (fromBottom) {
      for (let y = H - 1; y > H * 0.85; y--) if (ink(x, y, 0, -1)) return y
    } else {
      for (let y = 0; y < H * 0.15; y++) if (ink(x, y, 0, 1)) return y
    }
    return null
  }
  const rows: number[] = []
  const cols: number[] = []
  for (let y = Math.round(H * 0.08); y < H * 0.92; y += 4) rows.push(y)
  for (let x = Math.round(W * 0.1); x < W * 0.9; x += 4) cols.push(x)
  const side = (us: number[], scan: (u: number) => number | null) =>
    fitLine(us.flatMap((u): [number, number][] => {
      const v = scan(u)
      return v === null ? [] : [[u, v]]
    }))
  return {
    left: side(rows, (y) => scanX(y, false)),
    right: side(rows, (y) => scanX(y, true)),
    top: side(cols, (x) => scanY(x, false)),
    bottom: side(cols, (x) => scanY(x, true)),
  }
}

async function grey(image: Sharp): Promise<Grey> {
  const { data, info } = await image.clone().greyscale().raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

const median = (values: number[]) => {
  const s = [...values].sort((a, b) => a - b)
  return s[s.length >> 1]
}

async function buildCard(file: string, out: string, key: string) {
  const bytes = readFileSync(file)
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new Error(`${key}: ${file} is not a JPEG`)
  const meta = await sharp(bytes).metadata()
  if (meta.format !== 'jpeg' || !meta.width || !meta.height) throw new Error(`${key}: unreadable image`)
  const aspect = meta.width / meta.height
  if (meta.width < 600 || meta.width > 4000 || aspect < 0.5 || aspect > 0.65)
    throw new Error(`${key}: ${meta.width}×${meta.height} does not look like a card scan`)

  // 1. Straighten: mean angle of the four frame sides (hand-drawn, so they never agree exactly).
  const raw = await grey(sharp(bytes).autoOrient())
  const f0 = findFrame(raw)
  const angle = (Math.atan(f0.left.m) + Math.atan(f0.right.m) - Math.atan(f0.top.m) - Math.atan(f0.bottom.m)) / 4
  const degrees = Number(((angle * 180) / Math.PI).toFixed(2))
  const straight = await sharp(bytes)
    .autoOrient()
    .rotate(degrees, { background: { r: 255, g: 255, b: 255 } })
    .toColourspace('srgb')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = straight.info
  const rgb = straight.data
  const g = await grey(sharp(rgb, { raw: { width: W, height: H, channels: 3 } }))

  // 2. Frame box (outer edge of the ink line), from the straightened scan.
  const f = findFrame(g)
  for (const [name, s] of Object.entries(f))
    if (s.share < 0.5) throw new Error(`${key}: the ${name} side of the frame was not found (${Math.round(s.share * 100)} %)`)
  const yA = H * 0.08, yB = H * 0.92, xA = W * 0.1, xB = W * 0.9
  const at = (s: { m: number; c: number }, u: number) => s.m * u + s.c
  const left = Math.min(at(f.left, yA), at(f.left, yB))
  const right = Math.max(at(f.right, yA), at(f.right, yB))
  const top = Math.min(at(f.top, xA), at(f.top, xB))
  const bottom = Math.max(at(f.bottom, xA), at(f.bottom, xB))
  const frameAspect = (right - left) / (bottom - top)
  if (frameAspect < 0.5 || frameAspect > 0.65) throw new Error(`${key}: frame ${Math.round(right - left)}×${Math.round(bottom - top)} is not card-shaped`)

  // 3. Paper tone: median colour of a strip of paper 3–14 px outside the frame, middle of each side.
  const reds: number[] = [], greens: number[] = [], blues: number[] = []
  const sample = (x: number, y: number) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || y < 0 || x >= W || y >= H) return
    const i = (y * W + x) * 3
    const lum = 0.299 * rgb[i] + 0.587 * rgb[i + 1] + 0.114 * rgb[i + 2]
    if (lum < 130 || lum > 238) return // ink, shadows, the white scanner bed
    reds.push(rgb[i])
    greens.push(rgb[i + 1])
    blues.push(rgb[i + 2])
  }
  for (let d = 3; d <= 14; d++) {
    for (let y = top + (bottom - top) * 0.1; y < bottom - (bottom - top) * 0.1; y += 3) {
      sample(left - d, y)
      sample(right + d, y)
    }
    for (let x = left + (right - left) * 0.1; x < right - (right - left) * 0.1; x += 3) {
      sample(x, top - d)
      sample(x, bottom + d)
    }
  }
  // Deck average, for the rare scan cut so tight that no paper is left around the frame.
  const paper = reds.length > 200 ? { r: median(reds), g: median(greens), b: median(blues) } : { r: 226, g: 208, b: 176 }

  // 4. Cut just outside the frame (padding with paper where the scan stops), then centre it on 2:3.
  const box = {
    left: Math.floor(left) - PAD,
    top: Math.floor(top) - PAD,
    right: Math.ceil(right) + PAD,
    bottom: Math.ceil(bottom) + PAD,
  }
  const ext = {
    left: Math.max(0, -box.left),
    top: Math.max(0, -box.top),
    right: Math.max(0, box.right - (W - 1)),
    bottom: Math.max(0, box.bottom - (H - 1)),
  }
  const cropW = box.right - box.left + 1
  const cropH = box.bottom - box.top + 1
  // Two pipelines: within one, sharp would extract before it extends.
  const padded = await sharp(rgb, { raw: { width: W, height: H, channels: 3 } })
    .extend({ ...ext, background: paper })
    .raw()
    .toBuffer({ resolveWithObject: true })
  const cut = await sharp(padded.data, { raw: { width: padded.info.width, height: padded.info.height, channels: 3 } })
    .extract({ left: box.left + ext.left, top: box.top + ext.top, width: cropW, height: cropH })
    .raw()
    .toBuffer({ resolveWithObject: true })
  const innerH = HEIGHT - 2 * MARGIN_Y
  const innerW = Math.min(WIDTH - 2 * MARGIN_Y, Math.round((cropW / cropH) * innerH))
  const art = await sharp(cut.data, { raw: { width: cropW, height: cropH, channels: 3 } })
    .resize(innerW, innerH, { fit: 'contain', background: paper, kernel: 'lanczos3' })
    .sharpen({ sigma: 0.5 })
    .raw()
    .toBuffer()
  await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: paper } })
    .composite([{ input: art, raw: { width: innerW, height: innerH, channels: 3 }, left: Math.round((WIDTH - innerW) / 2), top: MARGIN_Y }])
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toFile(out)
  return { degrees, paper, frame: `${Math.round(right - left)}×${Math.round(bottom - top)}`, cut: { ...ext } }
}

async function main() {
  const source = process.argv.slice(2).find((a) => !a.startsWith('--'))
  if (!source) throw new Error('usage: npx tsx scripts/maintenance/build-rws-cards.mts <source-dir> [--out=public/cards/rws] [--only=key,…]')
  const outDir = resolve(arg('out') ?? 'public/cards/rws')
  const only = arg('only')?.split(',')
  mkdirSync(outDir, { recursive: true })
  for (let id = 0; id < CARD_COUNT; id++) {
    const key = cardFileKey(id)
    if (only && !only.includes(key)) continue
    const file = [commonsName(id), `${key}.jpg`, `src-${key}.jpg`].map((n) => join(source, n)).find((p) => existsSync(p))
    if (!file) throw new Error(`${key}: no scan in ${source} (expected "${commonsName(id)}" or "${key}.jpg")`)
    const r = await buildCard(file, join(outDir, `${key}.jpg`), key)
    const cut = Object.entries(r.cut).filter(([, v]) => v > 0).map(([k, v]) => `${k}+${v}`).join(' ')
    console.log(`${key.padEnd(30)} rotated ${String(r.degrees).padStart(5)}°  frame ${r.frame}  paper rgb(${r.paper.r},${r.paper.g},${r.paper.b})${cut ? `  scan cut at frame: ${cut}` : ''}`)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
