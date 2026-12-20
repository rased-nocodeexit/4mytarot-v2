import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

// Guards against the "raw key rendered as UI text" bug class.
//
// t() falls back to the key itself when a key is undefined, so a typo at a call site
// ships silently and the user sees literal text like "astroChart.tabs.insights". Five
// such typos were live at once before this test existed (three tab labels, a PDF toast,
// and a login-required message), plus a wrong key in three PDF generators. Call sites
// widely use `t('...' as any)`, so TypeScript cannot catch these — only this can.

const ROOT = path.resolve(__dirname, '../../..');
const TRANS = path.join(ROOT, 'src/core/i18n/translations');
const LANGS = ['de', 'en', 'es', 'it', 'fr', 'tr'] as const;

function definedKeys(lang: string): Set<string> {
  // The table itself plus the modules spread into it (translations/spreads/<lang>.ts: the reading
  // tool texts of the spreads added 2026-12-14; translations/dialogs/<lang>.ts: the site dialogs).
  const files = ['', 'spreads', 'dialogs'].map((dir) => path.join(TRANS, dir, `${lang}.ts`)).filter((f) => fs.existsSync(f));
  return new Set(files.flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/^\s{2}'([^']+)':/gm)].map((m) => m[1])));
}

function sourceFiles(dir: string, acc: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name === 'translations') continue;
      sourceFiles(p, acc);
    } else if (/\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)) {
      acc.push(p);
    }
  }
  return acc;
}

/**
 * The admin keeps its own adminv2.* strings (de + en) in src/features/admin/messages/*.ts,
 * merged into the translator there; they count as defined for every language check.
 */
function adminKeys(): Set<string> {
  const dir = path.join(ROOT, 'src/features/admin/messages');
  if (!fs.existsSync(dir)) return new Set();
  const keys = new Set<string>();
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.ts')) continue;
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of src.matchAll(/^\s+'(adminv2\.[^']+)':/gm)) keys.add(m[1]);
  }
  return keys;
}
const ADMIN_KEYS = adminKeys();

const byLang = Object.fromEntries(
  LANGS.map((l) => [l, new Set([...definedKeys(l), ...ADMIN_KEYS])]),
) as Record<(typeof LANGS)[number], Set<string>>;

describe('translation keys', () => {
  it('every t()/tRaw() literal key exists in de.ts', () => {
    const de = byLang.de;
    const missing: string[] = [];
    const re = /\bt(?:Raw)?\(\s*['"]([^'"]+)['"]/g;

    for (const file of sourceFiles(path.join(ROOT, 'src'))) {
      const src = fs.readFileSync(file, 'utf8');
      for (const m of src.matchAll(re)) {
        const key = m[1];
        // Skip values that are plainly not translation keys.
        if (key.startsWith('/') || key.includes('://')) continue;
        if (de.has(key)) continue;
        const line = src.slice(0, m.index).split('\n').length;
        missing.push(`${path.relative(ROOT, file).replace(/\\/g, '/')}:${line} -> ${key}`);
      }
    }

    expect(missing, `undefined translation keys:\n${missing.join('\n')}`).toEqual([]);
  });

  // Template-literal keys are the same bug class, and the literal scan above cannot see them:
  // `t(\`zodiac.compatibility.${category}\`)` shipped for months while the real keys are
  // `zodiac.compatibility.score.<category>`, so the compatibility page rendered
  // "zodiac.compatibility.love" as visible UI text.
  //
  // Most interpolations come from DB rows or props and cannot be resolved statically. The ones
  // that CAN are the enumerated ones — `(['love','trust'] as const).map(c => …)` and
  // `for (const c of ['a','b'])` — which is exactly how that bug was written. Those are expanded
  // to concrete keys here and checked; anything unresolvable is left alone.
  it('every resolvable t()/tRaw() template key exists in de.ts', () => {
    const de = byLang.de;
    const missing: string[] = [];
    const STRING_LIST = /(?:'[^']*'|"[^"]*")(?:\s*,\s*(?:'[^']*'|"[^"]*"))*/;
    const MAP_BINDING = new RegExp(
      `\\[\\s*(${STRING_LIST.source})\\s*,?\\s*\\]\\s*(?:as\\s+const\\s*)?\\)?\\s*\\.map\\(\\s*\\(?\\s*(\\w+)`,
      'g',
    );
    const FOR_OF_BINDING = new RegExp(
      `for\\s*\\(\\s*const\\s+(\\w+)\\s+of\\s+\\[\\s*(${STRING_LIST.source})\\s*,?\\s*\\]`,
      'g',
    );
    const TEMPLATE_CALL = /\bt(?:Raw)?\(\s*`([^`]+)`/g;
    const literals = (list: string) =>
      [...list.matchAll(/'([^']*)'|"([^"]*)"/g)].map((m) => m[1] ?? m[2]);

    for (const file of sourceFiles(path.join(ROOT, 'src'))) {
      const src = fs.readFileSync(file, 'utf8');

      // Collect the enumerable values each identifier can take in this file, keeping the
      // offset of each binding: one file can bind the same callback parameter twice (the
      // western and the chinese tab both use `category`), and merging them would invent
      // key combinations that no call site ever produces. The nearest binding BEFORE the
      // call wins, which is the enclosing `.map(...)` callback.
      const bindings = new Map<string, Array<{ at: number; values: string[] }>>();
      const bind = (name: string, at: number, values: string[]) => {
        const list = bindings.get(name) ?? [];
        list.push({ at, values });
        bindings.set(name, list);
      };
      for (const m of src.matchAll(MAP_BINDING)) bind(m[2], m.index, literals(m[1]));
      for (const m of src.matchAll(FOR_OF_BINDING)) bind(m[1], m.index, literals(m[2]));
      if (bindings.size === 0) continue;

      for (const call of src.matchAll(TEMPLATE_CALL)) {
        const template = call[1];
        // Expand every `${ident}` whose values are known; bail out on anything else.
        let keys = [''];
        let resolvable = true;
        for (const part of template.split(/(\$\{[^}]*\})/)) {
          if (!part.startsWith('${')) {
            keys = keys.map((k) => k + part);
            continue;
          }
          const name = part.slice(2, -1).trim();
          const enclosing = (bindings.get(name) ?? []).filter((b) => b.at < call.index).pop();
          if (!enclosing) {
            resolvable = false;
            break;
          }
          keys = keys.flatMap((k) => enclosing.values.map((v) => k + v));
        }
        if (!resolvable) continue;

        const line = src.slice(0, call.index).split('\n').length;
        for (const key of keys) {
          if (de.has(key)) continue;
          missing.push(`${path.relative(ROOT, file).replace(/\\/g, '/')}:${line} -> ${key}`);
        }
      }
    }

    expect(missing, `undefined translation keys:\n${missing.join('\n')}`).toEqual([]);
  });

  for (const lang of LANGS.filter((l) => l !== 'de')) {
    it(`${lang}.ts defines every key de.ts defines`, () => {
      const gaps = [...byLang.de].filter((k) => !byLang[lang].has(k));
      expect(gaps, `${lang} is missing ${gaps.length} keys, e.g. ${gaps.slice(0, 10).join(', ')}`)
        .toEqual([]);
    });
  }

  it('all six languages define the same number of keys', () => {
    const counts = Object.fromEntries(LANGS.map((l) => [l, byLang[l].size]));
    const unique = new Set(Object.values(counts));
    expect(unique.size, `key counts diverge: ${JSON.stringify(counts)}`).toBe(1);
  });
});
