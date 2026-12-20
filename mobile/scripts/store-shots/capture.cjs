// Raw app screens for the store screenshots, from the web preview (Expo web) against a LOCAL server.
//   node scripts/store-shots/capture.cjs --platform iphone|ipad|android --lang en --out <dir>
//        [--app http://localhost:8082] [--api http://localhost:4837] [--only today,journal]
// Signs in as store.<lang>@4mytarot.test (npm run seed:store on the local database), so every
// language shows its own journal. The reading is drawn by hand like a user would, but the
// cards are picked from the shuffled deck on purpose (STORE_CARDS): friendly, recognisable
// Rider-Waite-Smith cards, upright. Writes <out>/<shot>.png at the device's CSS size × density.
// See docs/app/store/screenshots.md.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const platform = arg('platform', 'iphone');
const lang = arg('lang', 'en');
const out = path.resolve(arg('out', `store-raw/${platform}/${lang}`));
const APP = arg('app', 'http://localhost:8082');
const API = arg('api', 'http://localhost:4837');
const ONLY = arg('only', '');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PASSWORD = 'Demo-Passwort-2026!';

// CSS viewport and density of each store device (iPhone 6.9" 440 × 956, iPad 13" 1032 × 1376, a
// 1080 × 2400 Android phone 412 × 915), less the status bar compose.cjs draws above the app.
const VIEW = {
  iphone: { width: 440, height: 956 - 55, deviceScaleFactor: 3, isMobile: true },
  ipad: { width: 1032, height: 1376 - 31, deviceScaleFactor: 2, isMobile: false },
  android: { width: 412, height: 915 - 41, deviceScaleFactor: 2.625, isMobile: true },
}[platform];
if (!VIEW) throw new Error(`unknown platform ${platform}`);

/**
 * The Love Cross the screenshots show, per position (first upright one in the deck wins):
 * you, the other person, the connection, the challenge, the outcome. No card the screenshot
 * rules keep out (Star, Death, Devil, Tower, Ten/Three of Swords, the nude figures of the
 * Lovers, Sun, World and Judgement).
 */
const STORE_CARDS = [
  [48, 3, 76, 34], // Queen of Cups, The Empress, Queen of Pentacles, Queen of Wands
  [47, 49, 33, 4], // Knight of Cups, King of Cups, Knight of Wands, The Emperor
  [37, 38, 36, 41], // Two of Cups, Three of Cups, Ace of Cups, Six of Cups
  [8, 14, 7, 65], // Strength, Temperance, The Chariot, Two of Pentacles
  [45, 44, 73, 10], // Ten of Cups, Nine of Cups, Ten of Pentacles, Wheel of Fortune
];

const QUESTION = {
  en: 'What should I pay attention to in my relationship over the coming weeks?',
  de: 'Worauf sollte ich in meiner Beziehung in den nächsten Wochen achten?',
  es: '¿A qué debo prestar atención en mi relación en las próximas semanas?',
  fr: 'À quoi dois-je faire attention dans ma relation ces prochaines semaines\u00a0?',
  it: 'A cosa dovrei fare attenzione nella mia relazione nelle prossime settimane?',
  tr: 'Önümüzdeki haftalarda ilişkimde neye dikkat etmeliyim?',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A label as shown, also upper-cased the way the language does it (section titles: Turkish "Dil" → "DİL"). */
const exact = (label) => new RegExp(`^(${esc(label)}|${esc(label.toLocaleUpperCase(lang))})$`);

function labels() {
  const json = execFileSync(process.execPath, [require.resolve('tsx/cli'), path.join(__dirname, 'labels.ts')], {
    cwd: path.join(__dirname, '../..'),
    encoding: 'utf8',
  });
  return JSON.parse(json)[lang];
}

async function login() {
  const res = await fetch(`${API}/api/app/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `store.${lang}@4mytarot.test`, password: PASSWORD }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.token) throw new Error(`login store.${lang}: ${res.status} ${JSON.stringify(body)}`);
  return body.token;
}

(async () => {
  if (!/^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(API)) throw new Error('Local API only (the store accounts exist only in the local database).');
  const L = labels();
  const token = await login();
  fs.mkdirSync(out, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--force-color-profile=srgb', '--hide-scrollbars'] });
  const page = await browser.newPage();
  await page.emulateTimezone('Europe/Zurich');
  await page.setViewport({ ...VIEW, hasTouch: true });
  await page.evaluateOnNewDocument(
    (lang, token) => {
      // The same random sequence on every run (shuffles, card orientation, text variants).
      let a = 20261220;
      Math.random = () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      if (localStorage.getItem('__store_init')) return;
      localStorage.clear();
      localStorage.setItem('__store_init', '1');
      localStorage.setItem(
        'settings.v1',
        JSON.stringify({ lang, onboarded: true, reminderTime: '08:00', installId: `store-${lang}`, birth: { date: '1991-04-12', time: '14:35', place: '' }, appearance: 'dark', ageConfirmed: true }),
      );
      localStorage.setItem('fourmytarot.session', token);
    },
    lang,
    token,
  );
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));

  const want = (name) => !ONLY || ONLY.split(',').includes(name);
  const shot = async (name) => {
    await sleep(400);
    await page.screenshot({ path: path.join(out, `${name}.png`) });
    console.log('raw', platform, lang, name);
  };
  const go = async (route) => {
    await page.goto(APP + route, { waitUntil: 'networkidle2', timeout: 120000 });
    await sleep(2500);
  };
  /** Scrolls so the first element whose own text matches `rx` sits `offset` px below the top of the scroller. */
  const scrollToText = async (rx, offset = 12, nth = 0) => {
    const y = await page.evaluate(
      (src, flags, offset, nth) => {
        const re = new RegExp(src, flags);
        const box = [...document.querySelectorAll('div')]
          .filter((d) => d.scrollHeight > d.clientHeight + 40 && getComputedStyle(d).overflowY !== 'visible' && d.getBoundingClientRect().width > 200)
          .sort((a, b) => b.clientHeight - a.clientHeight)[0];
        // The innermost visible elements whose text matches (text nodes may be split: "01", " · ", "You").
        const els = [...document.querySelectorAll('div,span,h1,h2,h3,h4,h5,h6,p')].filter((e) => e.offsetParent && re.test(e.textContent.trim()) && ![...e.children].some((c) => re.test(c.textContent.trim())));
        const el = els[nth];
        if (!el) return null;
        if (!box) return 0; // nothing to scroll: the whole screen fits
        box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - offset;
        return box.scrollTop;
      },
      rx.source,
      rx.flags,
      offset,
      nth,
    );
    if (y === null) throw new Error(`no text ${rx} to scroll to (${platform} ${lang})`);
    await sleep(700);
    return y;
  };
  const click = async (text) => {
    const ok = await page.evaluate((text) => {
      const el = [...document.querySelectorAll('[role="button"],button')].find(
        (e) => e.offsetParent && e.getAttribute('aria-disabled') !== 'true' && (e.getAttribute('aria-label') || e.textContent.trim()) === text,
      );
      el?.click();
      return !!el;
    }, text);
    await sleep(800);
    if (!ok) throw new Error(`no button "${text}"`);
  };
  const lastButton = async () => {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('[role="button"]')].filter((e) => e.offsetParent && e.getAttribute('aria-disabled') !== 'true');
      b[b.length - 1].click();
    });
    await sleep(900);
  };
  const radio = async (i) => {
    await page.evaluate((i) => [...document.querySelectorAll('[role="radio"]')].filter((e) => e.offsetParent)[i].click(), i);
    await sleep(500);
  };
  const tapAria = async (rx) => {
    const box = await page.evaluate((src) => {
      const el = [...document.querySelectorAll('[aria-label]')].find((e) => new RegExp(src).test(e.getAttribute('aria-label')) && e.offsetParent);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, rx.source);
    if (!box) throw new Error(`nothing labelled ${rx}`);
    await page.touchscreen.tap(box.x, box.y);
    await sleep(450);
  };

  // 1 · Today: today's card (seeded for the account), turned over, with the streak.
  if (want('today')) {
    await go('/');
    await shot('today');
  }

  // 2–5 · The reading: love → existing relationship → question → signs → perspective → Love Cross.
  if (want('shuffle') || want('fan') || want('board') || want('cards')) {
    await go('/reading/new');
    await radio(0);
    await lastButton();
    await radio(1);
    await lastButton();
    await page.type('textarea', QUESTION[lang]);
    await sleep(300);
    await lastButton(); // question
    await lastButton(); // signs (from the birth data)
    await lastButton(); // time perspective
    await lastButton(); // spread (the topic's recommendation)
    await sleep(1500);
    await lastButton(); // "shuffle the cards"
    await sleep(1200);
    for (let i = 0; i < 4; i++) await tapAria(new RegExp('^' + esc(L['draw.shuffleA11y'])));
    await sleep(600);
    await shot('shuffle');

    await click(L['draw.spreadFan']);
    await sleep(1500);
    // The shuffled deck, read from the fan's props: [{ id, reversed }] in fan order.
    const deck = await page.evaluate((label) => {
      const el = [...document.querySelectorAll('[aria-label]')].find((e) => e.getAttribute('aria-label') === label);
      const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
      for (let f = el[key]; f; f = f.return) if (Array.isArray(f.memoizedProps?.deck)) return f.memoizedProps.deck;
      return null;
    }, L['draw.cardA11y'].replace('{index}', '1').replace('{total}', '78'));
    if (!deck) throw new Error('deck not found');
    const used = new Set();
    const picks = STORE_CARDS.map((options) => {
      const id = options.find((c) => !used.has(c) && deck.find((d) => d.id === c && !d.reversed));
      if (id === undefined) throw new Error(`no upright card among ${options}`);
      used.add(id);
      return deck.findIndex((d) => d.id === id);
    });
    console.log('cards', picks.map((i) => deck[i].id).join(','));
    const scroller = (x) =>
      page.evaluate((x) => {
        const h = [...document.querySelectorAll('div')].filter((d) => d.scrollWidth > d.clientWidth + 200 && getComputedStyle(d).overflowX !== 'visible').sort((a, b) => b.scrollWidth - a.scrollWidth)[0];
        h.scrollLeft = x;
        h.dispatchEvent(new Event('scroll'));
      }, x);
    const pickAt = async (fanIndex) => {
      await scroller(fanIndex * 30); // STEP of FanStage: this centres the card
      await sleep(500);
      const label = L['draw.cardA11y'].replace('{index}', String(fanIndex + 1)).replace('{total}', '78');
      const box = await page.evaluate((label) => {
        const r = [...document.querySelectorAll('[aria-label]')].find((e) => e.getAttribute('aria-label') === label).getBoundingClientRect();
        return { x: r.x + 10, y: r.y + r.height / 2 };
      }, label);
      await page.touchscreen.tap(box.x, box.y);
      await sleep(600);
    };
    await pickAt(picks[0]);
    await pickAt(picks[1]);
    await scroller(39 * 30);
    await sleep(900);
    await shot('fan');
    for (const i of picks.slice(2)) await pickAt(i);
    await click(L['draw.revealTitle']);
    await sleep(1500);
    // Three of five turned over: the turning, one by one.
    for (let i = 0; i < 3; i++) {
      await click(L['readingFlow.revealNext']);
      await sleep(900);
    }
    await sleep(800);
    await shot('board');

    await click(L['draw.revealAll']);
    await sleep(2000);
    // Footer: "show interpretation".
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('[role="button"]')].filter((e) => e.offsetParent && e.getBoundingClientRect().y > innerHeight - 160);
      b[0]?.click();
    });
    await sleep(6000);
    // 5 · Card by card: each card's meaning in its place (written texts, no AI).
    await scrollToText(/^01 · /, platform === 'ipad' ? 24 : 16);
    await shot('cards');
  }

  // 6 · Journal: recurring cards and the readings with moods and notes.
  if (want('journal')) {
    await go('/journal');
    await scrollToText(exact(L['journal.recurringTitle']), platform === 'ipad' ? 120 : 34);
    await shot('journal');
  }

  // 7 · Spreads: free and Premium spreads.
  if (want('spreads')) {
    await go('/draw');
    // Phones: from the category chips down, so the Celtic Cross and its Premium badge are in view.
    if (platform === 'ipad') await scrollToText(exact(L['spreads.hubTitle']), 16);
    else await scrollToText(exact(L['spreads.all']), 14);
    await shot('spreads');
  }

  // 8 · Settings: the daily reminder (under the language choice).
  if (want('reminder')) {
    await go('/settings');
    await scrollToText(exact(L['settings.language']), 16);
    await shot('reminder');
  }

  if (errors.length) console.log('page errors:\n' + [...new Set(errors)].slice(0, 10).join('\n'));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
