// Store screenshots: the localized caption above a device frame around a raw capture (capture.cjs),
// rendered at the exact store size and written as sRGB JPEG without alpha.
//   node scripts/store-shots/compose.cjs --platform iphone|ipad|android --lang en --raw <dir> --out <dir>
// Captions: docs/app/store/screenshots.md (≤ 30 characters). A caption gets at most two balanced
// lines; the font shrinks until it fits, and the run fails if a caption would still be cut.
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const sharp = require('sharp');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const platform = arg('platform', 'iphone');
const lang = arg('lang', 'en');
const rawDir = path.resolve(arg('raw', `store-raw/${platform}/${lang}`));
const outDir = path.resolve(arg('out', path.join(__dirname, '../../store/screenshots', platform, lang)));
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONTS = path.dirname(require.resolve('@expo-google-fonts/instrument-serif/package.json', { paths: [path.join(__dirname, '../..')] })).replace(/instrument-serif$/, '');

const SIZES = { iphone: [1320, 2868], ipad: [2064, 2752], android: [1080, 2400] };
// Screen aspect (w/h) of the raw capture; bezel, corner radius, status bar as fractions of the screen width.
const DEVICE = {
  iphone: { aspect: 440 / 956, bezel: 0.034, radius: 0.15, status: 0.125, island: true },
  ipad: { aspect: 1032 / 1376, bezel: 0.028, radius: 0.045, status: 0.03 },
  android: { aspect: 412 / 915, bezel: 0.03, radius: 0.1, status: 0.1, punch: true },
};

const SHOTS = ['today', 'shuffle', 'fan', 'board', 'cards', 'journal', 'spreads', 'reminder'];
const CAPTIONS = {
  en: ['Your card for today', 'Shuffle the deck by touch', 'Pick the cards that call you', 'Turn them over, one by one', 'What each card tells you', 'Your journal, notes and moods', 'From 3 cards to Celtic Cross', 'A gentle daily reminder'],
  de: ['Deine Karte für heute', 'Misch mit eigener Hand', 'Wähl, welche Karte dich ruft', 'Deck sie nacheinander auf', 'Was dir jede Karte sagt', 'Tagebuch, Notizen, Stimmungen', '3 Karten bis Keltisches Kreuz', 'Sanfte tägliche Erinnerung'],
  es: ['Tu carta de hoy', 'Baraja con tus manos', 'Elige las cartas que te llaman', 'Descúbrelas una a una', 'Lo que te dice cada carta', 'Tu diario, notas y ánimo', 'De 3 cartas a la Cruz Celta', 'Un recordatorio suave cada día'],
  fr: ['Ta carte d’aujourd’hui', 'Mélange du bout des doigts', 'Choisis celles qui t’attirent', 'Retourne-les une à une', 'Ce que chaque carte te dit', 'Ton journal, notes et humeurs', 'Jusqu’à la Croix Celtique', 'Un doux rappel chaque jour'],
  it: ['La tua carta di oggi', 'Mescola con le tue mani', 'Scegli le carte che senti', 'Scoprile una alla volta', 'Cosa ti dice ogni carta', 'Diario, note e stati d’animo', 'Da 3 carte alla Croce Celtica', 'Un promemoria gentile'],
  tr: ['Bugünün kartı', 'Desteyi kendi elinle karıştır', 'Seni çeken kartları seç', 'Kartları tek tek çevir', 'Her kartın sana söyledikleri', 'Günlüğün, notların, ruh hâlin', '3 karttan Kelt Haçı’na', 'Nazik bir günlük hatırlatma'],
};
// Second line under caption 7: which spreads need a purchase (Apple 2.3.2).
const SECOND = { en: 'Some spreads need Premium', de: 'Einige Legesysteme mit Premium', es: 'Algunas tiradas con Premium', fr: 'Certains tirages avec Premium', it: 'Alcune stese con Premium', tr: 'Bazı açılımlar Premium ile' };

const file = (p) => 'file:///' + path.resolve(p).replace(/\\/g, '/');
const statusIcons = (h) =>
  `<svg height="${h}" viewBox="0 0 76 14" fill="#f4efe4"><rect x="0" y="9" width="3" height="5" rx="1"/><rect x="5" y="6" width="3" height="8" rx="1"/><rect x="10" y="3" width="3" height="11" rx="1"/><rect x="15" y="0" width="3" height="14" rx="1"/><path d="M33 3.5a10 10 0 0 1 14 0l-1.6 1.7a7.6 7.6 0 0 0-10.8 0zM36 6.7a6 6 0 0 1 8 0l-1.6 1.7a3.6 3.6 0 0 0-4.8 0zM40 13l2.2-2.4a3 3 0 0 0-4.4 0z"/><rect x="52" y="1" width="21" height="12" rx="3.5" fill="none" stroke="#f4efe4" stroke-opacity=".5"/><rect x="54" y="3" width="17" height="8" rx="2"/><rect x="74" y="5" width="2" height="4" rx="1" fill-opacity=".5"/></svg>`;

function html(raw, caption, second) {
  const [W, H] = SIZES[platform];
  const d = DEVICE[platform];
  const capFont = W * (platform === 'ipad' ? 0.056 : 0.074);
  // Caption band: room for two lines (+ the small second line), the frame below it.
  const capTop = H * 0.04;
  const capH = capFont * 1.08 * 2 + (second ? capFont * 0.62 : 0);
  const frameTop = capTop + capH + H * 0.03;
  const maxH = H - frameTop - H * 0.03;
  let fw = Math.min(W * (platform === 'ipad' ? 0.86 : 0.84), maxH * d.aspect);
  let sw = fw / (1 + 2 * d.bezel);
  let sh = sw / d.aspect;
  let fh = sh + 2 * d.bezel * sw;
  if (fh > maxH) {
    const k = maxH / fh;
    fw *= k;
    sw *= k;
    sh *= k;
    fh *= k;
  }
  const bez = d.bezel * sw;
  const left = (W - fw) / 2;
  const status = d.status * sw;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
@font-face{font-family:Serif;src:url('${file(FONTS + 'instrument-serif/400Regular/InstrumentSerif_400Regular.ttf')}')}
@font-face{font-family:Geist;src:url('${file(FONTS + 'geist/500Medium/Geist_500Medium.ttf')}')}
@font-face{font-family:GeistSemi;src:url('${file(FONTS + 'geist/600SemiBold/Geist_600SemiBold.ttf')}')}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;background:radial-gradient(120% 60% at 50% 18%,#2b2313 0%,#14110b 45%,#070706 100%);position:relative}
.band{position:absolute;top:${capTop}px;left:${W * 0.07}px;right:${W * 0.07}px;height:${capH}px;display:flex;flex-direction:column;justify-content:center;align-items:center}
.cap{color:#EAC871;font-family:Serif;font-size:${capFont}px;line-height:1.08;letter-spacing:-0.01em;text-align:center;text-wrap:balance;max-height:${capFont * 1.08 * 2 + 2}px;overflow:hidden}
.sub{margin-top:${capFont * 0.2}px;font-family:Geist;font-size:${capFont * 0.36}px;line-height:1.2;color:#cfc6b2;text-align:center;white-space:nowrap}
.frame{position:absolute;left:${left}px;top:${frameTop}px;width:${fw}px;height:${fh}px;border-radius:${d.radius * sw + bez}px;background:linear-gradient(145deg,#3a3630,#151412 40%,#0c0b0a);padding:${bez}px;box-shadow:0 ${W * 0.02}px ${W * 0.06}px rgba(0,0,0,.6),0 0 0 ${Math.max(2, bez * 0.12)}px #4a4439 inset}
.screen{width:100%;height:100%;border-radius:${d.radius * sw}px;overflow:hidden;background:#070706;display:flex;flex-direction:column;position:relative}
.status{height:${status}px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 ${sw * (platform === 'ipad' ? 0.03 : 0.085)}px;color:#f4efe4;font-family:GeistSemi;font-size:${status * (platform === 'ipad' ? 0.55 : 0.36)}px}
.shot{flex:1;min-height:0;overflow:hidden}
.shot img{width:100%;display:block;image-rendering:high-quality}
.island{position:absolute;top:${sw * 0.025}px;left:50%;transform:translateX(-50%);width:${sw * 0.3}px;height:${sw * 0.085}px;border-radius:${sw * 0.05}px;background:#000}
.punch{position:absolute;top:${status * 0.22}px;left:50%;transform:translateX(-50%);width:${status * 0.56}px;height:${status * 0.56}px;border-radius:50%;background:#000;box-shadow:0 0 0 2px #111}
</style></head><body>
<div class="band"><div class="cap">${caption}</div>${second ? `<div class="sub">${second}</div>` : ''}</div>
<div class="frame"><div class="screen">
<div class="status"><span>9:41</span>${statusIcons(status * (platform === 'ipad' ? 0.42 : 0.3))}</div>
<div class="shot"><img src="${file(raw)}"></div>
${d.island ? '<div class="island"></div>' : ''}${d.punch ? '<div class="punch"></div>' : ''}
</div></div></body></html>`;
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const [W, H] = SIZES[platform];
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--allow-file-access-from-files', '--force-color-profile=srgb'] });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  const tmp = path.join(rawDir, `_compose.html`);
  let failed = false;
  for (let i = 0; i < SHOTS.length; i++) {
    const raw = path.join(rawDir, `${SHOTS[i]}.png`);
    if (!fs.existsSync(raw)) throw new Error(`missing ${raw}`);
    fs.writeFileSync(tmp, html(raw, CAPTIONS[lang][i], i === 6 ? SECOND[lang] : null));
    await page.goto(file(tmp), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    // Shrink the caption until it fits in two lines (and the second line in the width).
    const fit = await page.evaluate(() => {
      const cap = document.querySelector('.cap');
      const sub = document.querySelector('.sub');
      const band = document.querySelector('.band');
      const lineH = () => parseFloat(getComputedStyle(cap).fontSize) * 1.08;
      let size = parseFloat(getComputedStyle(cap).fontSize);
      const start = size;
      while ((cap.scrollHeight > lineH() * 2 + 2 || cap.scrollWidth > cap.clientWidth + 1) && size > start * 0.7) {
        size -= 2;
        cap.style.fontSize = `${size}px`;
        cap.style.maxHeight = `${size * 1.08 * 2 + 2}px`;
      }
      const lines = Math.round(cap.scrollHeight / lineH());
      const ok = cap.scrollHeight <= lineH() * 2 + 2 && (!sub || sub.scrollWidth <= band.clientWidth + 1);
      return { ok, lines, scale: Math.round((size / start) * 100) };
    });
    if (!fit.ok) {
      failed = true;
      console.error(`caption does not fit: ${platform} ${lang} ${i + 1}`);
    }
    await new Promise((r) => setTimeout(r, 200));
    const png = await page.screenshot({ type: 'png' });
    const out = path.join(outDir, `${String(i + 1).padStart(2, '0')}-${SHOTS[i]}.jpg`);
    await sharp(png).removeAlpha().toColourspace('srgb').withIccProfile('srgb').jpeg({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(out);
    console.log(`${path.relative(process.cwd(), out)}  caption ${fit.lines} line(s) at ${fit.scale} %`);
  }
  fs.rmSync(tmp, { force: true });
  await browser.close();
  if (failed) process.exit(1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
