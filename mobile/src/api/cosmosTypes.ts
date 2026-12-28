/**
 * Moon year (GET /api/app/v1/moon/{lang}/year) and sign essays (GET /api/app/v1/signs/{lang}/{sign}).
 * Server: src/features/app/moonYear.ts (AppMoonYear), signs.ts (AppSignEssay).
 */
import type { Sign } from '@/lib/astro';

import type { AppBlock } from './blocks';

interface Named {
  sign: Sign;
  signName: string;
}

export interface FullMoonEvent extends Named {
  time: string;
  /** Zurich calendar day. */
  date: string;
  monthName: string;
  /** Zone abbreviation the website prints next to the time (MEZ/MESZ, CET/CEST …). */
  zone: string;
  distanceKm: number;
  supermoon: boolean;
  blueMoon: boolean;
  lunarEclipse: { kind: string; name: string } | null;
}

export interface RetrogradePeriod {
  planet: string;
  planetName: string;
  note: string;
  start: Named & { time: string; degree: number; minute: number };
  end: Named & { time: string; degree: number; minute: number };
}

export interface MoonYear {
  lang: string;
  year: number;
  timeZone: 'Europe/Zurich' | 'Europe/Istanbul';
  /** The local day the outlook starts from. */
  today: string;
  next: (FullMoonEvent & { daysUntil: number })[];
  fullMoons: FullMoonEvent[];
  newMoons: (Named & { time: string; date: string })[];
  lunarEclipses: { kind: string; name: string; peak: string; start: string; end: string; umbralPercent: number; visibility: string; visibilityText: string }[];
  solarEclipses: { kind: string; name: string; peak: string; local: { peak: string; obscurationPercent: number; visibility: string } | null }[];
  retrogrades: RetrogradePeriod[];
  copy: {
    fullMoon: {
      title: string;
      listTitle: string;
      listCaption: string;
      after: string;
      whatTitle: string;
      whatText: string[];
      zoneTitle: string;
      zoneText: string;
      supermoon: string;
      supermoonDefinition: string;
      blueMoon: string;
      km: string;
      th: Record<string, string>;
    };
    year: {
      title: string;
      intro: string;
      fullTitle: string;
      fullIntro: string;
      newTitle: string;
      newIntro: string;
      eclipsesTitle: string;
      eclipsesIntro: string;
      lunarTitle: string;
      solarTitle: string;
      solarSafety: string;
      penumbralNote: string;
      methodTitle: string;
      methodText: string;
    };
    retrogrades: {
      title: string;
      intro: string;
      hubTitle: string;
      hubIntro: string;
      whatTitle: string;
      whatText: string[];
      planetsTitle: string;
      th: Record<string, string>;
      stationRetrograde: string;
      stationDirect: string;
      none: string;
      nowTitle: string;
      nowNone: string;
      until: string;
      faqTitle: string;
      faq: { question: string; answer: string }[];
    };
    timeNote: string;
  };
}

export interface SignEssay {
  version: string;
  schema: number;
  lang: string;
  sign: string;
  kind: 'western' | 'chinese';
  name: string;
  title: string | null;
  blocks: AppBlock[];
}
