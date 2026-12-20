/** Prints the app's UI strings the capture script looks for, per language, as JSON (run with tsx from mobile/). */
import { STRINGS } from '../../src/i18n/strings';
import { lookup } from '../../src/i18n/translate';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const KEYS = ['draw.shuffleA11y', 'draw.spreadFan', 'draw.cardA11y', 'draw.revealTitle', 'draw.revealAll', 'readingFlow.revealNext', 'journal.recurringTitle', 'settings.language', 'spreads.all'];
const out: Record<string, Record<string, string>> = {};
for (const lang of ['de', 'en', 'es', 'fr', 'it', 'tr'] as const) {
  out[lang] = {};
  for (const k of KEYS) out[lang][k] = String(lookup((STRINGS as Record<string, unknown>)[lang] as never, k) ?? '');
  // The spreads list's heading comes with the content bundle.
  const content = JSON.parse(readFileSync(join(__dirname, '../../assets/content', `${lang}.json`), 'utf8'));
  out[lang]['spreads.hubTitle'] = content.spreadsCopy.hub.title;
}
console.log(JSON.stringify(out, null, 1));
