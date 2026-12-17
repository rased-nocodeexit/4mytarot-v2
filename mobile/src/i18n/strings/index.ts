import type { Lang } from '@/content/types';

import type { Strings } from '../types';
import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr } from './fr';
import { it } from './it';
import { tr } from './tr';

export const STRINGS: Record<Lang, Strings> = { de, en, es, fr, it, tr };
