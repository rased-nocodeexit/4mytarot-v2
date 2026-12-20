import type { Lang } from '@/content/types';

import { astroPlus } from './astroPlus';
import { compat } from './compat';
import { cosmos } from './cosmos';
import { dialog } from './dialog';
import { extras } from './extras';
import { forYou } from './forYou';
import { library } from './library';
import { partner } from './partner';
import { passwordReset } from './passwordReset';
import { profile } from './profile';
import { readingFlow } from './readingFlow';
import { sharing } from './sharing';
import { ui } from './ui';

const TABLES = { ui, readingFlow, forYou, compat, cosmos, library, profile, astroPlus, extras, partner, sharing, passwordReset, dialog };

type English = { [K in keyof typeof TABLES]: (typeof TABLES)[K]['en'] };

/** The feature namespaces of one language, merged into strings/<lang>.ts. */
export function featureStrings(lang: 'en'): English;
export function featureStrings(lang: Exclude<Lang, 'en'>): { [K in keyof typeof TABLES]: (typeof TABLES)[K][Exclude<Lang, 'en'>] };
export function featureStrings(lang: Lang) {
  return Object.fromEntries(Object.entries(TABLES).map(([name, table]) => [name, table[lang]]));
}
