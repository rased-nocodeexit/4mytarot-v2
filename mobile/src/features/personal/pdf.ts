/**
 * The PDF of a personal text (the website offers one on every personal card:
 * src/features/member/dashboard/*Card.client.tsx, src/core/utils/*PdfGenerator.ts): the text's
 * title, period and signs, then the same sections as the screen (./views.tsx) from the same row,
 * the cards with their images, the website's closing line of that PDF and the disclaimer. Pure.
 */
import type {
  AnnualReadingRow,
  DailyHoroscopeRow,
  FusionRow,
  LifeAreaRow,
  MonthlyMessageRow,
  MonthlyOutlookRow,
  MorningImpulseRow,
  PersonalRows,
  PersonalSummaryRow,
  PersonalType,
  WeeklyEnergyRow,
  WeeklyHoroscopeRow,
  WeeklyImpulseRow,
} from '@/api/personalTypes';
import { documentHtml, type PdfBlock, type PdfCardRef } from '@/features/share/pdfDoc';
import type { Params, StringKey } from '@/i18n/types';
import { isSign } from '@/lib/astro';

import { hubItem, keyDateLabel } from './hub';

export interface PersonalPdfContext {
  lang: string;
  t: (key: StringKey, params?: Params) => string;
  /** Name and image path of a card (content bundle). */
  card: (id: number) => { name: string; image?: string | null } | null | undefined;
}

const w = (key: string) => `forYou.web.${key}` as StringKey;

/** The closing line of the website's PDF of each text (annual reading and monthly outlook have none). */
const CLOSING: Partial<Record<PersonalType, StringKey>> = {
  'daily-horoscope': 'extras.pdf.closing.dailyHoroscope',
  'weekly-horoscope': 'extras.pdf.closing.weeklyHoroscope',
  'life-area-horoscope': 'extras.pdf.closing.lifeArea',
  'morning-impulse': 'extras.pdf.closing.morningImpulse',
  'daily-tarot-astro-fusion': 'extras.pdf.closing.dailyFusion',
  'weekly-energy': 'extras.pdf.closing.weeklyEnergy',
  'weekly-impulse': 'extras.pdf.closing.weeklyImpulse',
  'monthly-message': 'extras.pdf.closing.monthlyMessage',
  'personal-summary': 'extras.pdf.closing.personalSummary',
};

const utcNoon = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`);

/** Period and signs of a text, as the screen's header shows them. */
export function personalBadges(row: object, ctx: Pick<PersonalPdfContext, 'lang' | 't'>): string[] {
  const { lang, t } = ctx;
  const r = row as Record<string, unknown>;
  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...opts, timeZone: 'UTC' }).format(utcNoon(iso));
  const out: string[] = [];
  if (typeof r.date === 'string') out.push(fmt(r.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  else if (typeof r.weekStart === 'string') out.push(t('forYou.weekOf', { date: fmt(r.weekStart, { day: 'numeric', month: 'long', year: 'numeric' }) }));
  else if (typeof r.monthStart === 'string') out.push(fmt(r.monthStart, { month: 'long', year: 'numeric' }));
  if (isSign(r.sunSign) && isSign(r.moonSign)) out.push(t('forYou.signsLine', { sun: t(`signNames.${r.sunSign}` as StringKey), moon: t(`signNames.${r.moonSign}` as StringKey) }));
  return out;
}

function cardRef(ctx: PersonalPdfContext, id: number | null | undefined, reversed: boolean | null | undefined, caption?: string, text?: string | null): PdfCardRef[] {
  if (id === null || id === undefined) return [];
  const info = ctx.card(id);
  return info ? [{ name: info.name, image: info.image, reversed: !!reversed, caption, text }] : [];
}

function horoscope(row: DailyHoroscopeRow | WeeklyHoroscopeRow, prefix: 'dailyHoroscope' | 'weeklyHoroscope', t: PersonalPdfContext['t']): PdfBlock[] {
  const weekly = 'luckyDays' in row ? row : null;
  return [
    { kind: 'quote', label: t(w(`${prefix}.themeLabel`)), text: row.theme },
    { kind: 'text', label: t(w(`${prefix}.opportunities`)), text: row.opportunities },
    { kind: 'text', label: t(w(`${prefix}.challenges`)), text: row.challenges },
    ...(weekly
      ? ([
          { kind: 'list', label: t(w('weeklyHoroscope.luckyDays')), items: weekly.luckyDays ?? [] },
          { kind: 'list', label: t(w('weeklyHoroscope.focusAreas')), items: weekly.focusAreas ?? [] },
        ] as PdfBlock[])
      : []),
    { kind: 'quote', label: t(w(`${prefix}.advice`)), text: row.advice },
  ];
}

function lifeArea(row: LifeAreaRow, t: PersonalPdfContext['t']): PdfBlock[] {
  return [
    { kind: 'quote', text: row.theme },
    { kind: 'text', label: t(w('lifeAreaHoroscope.currentEnergy')), text: row.currentEnergy },
    { kind: 'text', label: t(w('dailyHoroscope.opportunities')), text: row.opportunities },
    { kind: 'text', label: t(w('dailyHoroscope.challenges')), text: row.challenges },
    { kind: 'quote', label: t(w('dailyHoroscope.advice')), text: row.advice },
  ];
}

function morning(row: MorningImpulseRow, t: PersonalPdfContext['t']): PdfBlock[] {
  return [
    { kind: 'facts', items: row.focusWord ? [{ label: t(w('morningImpulse.focusWord')), value: row.focusWord }] : [] },
    { kind: 'text', label: t(w('morningImpulse.messageLabel')), text: row.message },
    { kind: 'quote', label: t(w('morningImpulse.affirmation')), text: row.affirmation },
  ];
}

function fusion(row: FusionRow, ctx: PersonalPdfContext): PdfBlock[] {
  const { t } = ctx;
  const harmony = ['identical', 'supportive', 'neutral', 'challenging'].includes(row.elementHarmony) ? row.elementHarmony : 'neutral';
  const phase = row.moonPhase && /^[a-z_]+$/.test(row.moonPhase) ? t(w(`moonPhase.${row.moonPhase}`)) : null;
  return [
    { kind: 'cards', cards: cardRef(ctx, row.cardId, row.cardReversed, t(w('dailyFusion.cardOfTheDay'))) },
    // The score ring and the moon-phase badge of the screen (the badge has only its moon icon).
    { kind: 'facts', items: [{ label: t(w('dailyFusion.astroEnergy')), value: `${row.energyScore}%` }, ...(phase ? [{ label: '☾', value: phase }] : [])] },
    { kind: 'text', label: t(w('dailyFusion.fusionNarrative')), text: row.fusionNarrative },
    { kind: 'text', label: t(w('dailyFusion.elementHarmony')), text: `${t(w(`dailyFusion.harmony.${harmony}`))}\n${t(w(`dailyFusion.harmonyDescription.${harmony}`))}` },
    { kind: 'quote', label: t(w('dailyFusion.todayAdvice')), text: row.advice },
  ];
}

function weeklyEnergy(row: WeeklyEnergyRow, ctx: PersonalPdfContext): PdfBlock[] {
  const { t } = ctx;
  const scores = row.dailyScores ?? [];
  const values = scores.map((s) => s.score);
  const avg = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
  return [
    { kind: 'table', label: t(w('weeklyEnergy.energyCurve')), head: ['', '%', ''], rows: scores.map((s) => [s.day, String(s.score), s.label ?? '']) },
    {
      kind: 'facts',
      items: values.length
        ? [
            { label: t(w('weeklyEnergy.highest')), value: String(Math.max(...values)) },
            { label: t(w('weeklyEnergy.average')), value: String(avg) },
            { label: t(w('weeklyEnergy.lowest')), value: String(Math.min(...values)) },
          ]
        : [],
    },
    { kind: 'text', label: t(w('weeklyEnergy.overview')), text: row.overview },
    { kind: 'list', label: t(w('weeklyEnergy.actionDays')), items: row.actionDays ?? [] },
    { kind: 'list', label: t(w('weeklyEnergy.restDays')), items: row.restDays ?? [] },
    { kind: 'quote', label: t(w('weeklyEnergy.focusArea')), text: row.focusArea },
    { kind: 'cards', label: t(w('weeklyEnergy.weeklyLeitmotiv')), cards: cardRef(ctx, row.focusCardId, row.focusCardReversed, undefined, row.focusCardMessage) },
  ];
}

function weeklyImpulse(row: WeeklyImpulseRow, ctx: PersonalPdfContext): PdfBlock[] {
  const { t } = ctx;
  const theme = row.theme && ['general', 'love', 'career', 'spirituality'].includes(row.theme) ? t(w(`weeklyImpulse.theme.${row.theme}`)) : null;
  return [
    { kind: 'cards', label: t(w('weeklyImpulse.yourCard')), cards: cardRef(ctx, row.cardId, row.cardReversed, t(w('weeklyImpulse.cardForWeek'))) },
    { kind: 'facts', items: theme ? [{ label: t(w('weeklyImpulse.themeLabel')), value: theme }] : [] },
    { kind: 'text', label: t(w('weeklyImpulse.yourMessage')), text: row.message },
    { kind: 'quote', label: t(w('weeklyImpulse.weeklyAdvice')), text: row.advice },
  ];
}

function monthlyMessage(row: MonthlyMessageRow, ctx: PersonalPdfContext): PdfBlock[] {
  const { t } = ctx;
  return [
    {
      kind: 'cards',
      cards: [...cardRef(ctx, row.focusCardId, row.focusCardReversed, t(w('monthlyMessage.focusCard'))), ...cardRef(ctx, row.challengeCardId, row.challengeCardReversed, t(w('monthlyMessage.challengeCard')))],
    },
    { kind: 'text', label: t(w('monthlyMessage.yourMessage')), text: row.message },
    { kind: 'text', label: t(w('monthlyMessage.focusAdvice')), text: row.focusAdvice },
    { kind: 'text', label: t(w('monthlyMessage.challengeAdvice')), text: row.challengeAdvice },
  ];
}

function monthlyOutlook(row: MonthlyOutlookRow, ctx: PersonalPdfContext): PdfBlock[] {
  const { lang, t } = ctx;
  const day = (iso: string) => (/^\d{4}-\d{2}-\d{2}/.test(iso) ? new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(utcNoon(iso)) : iso);
  return [
    { kind: 'text', label: t(w('monthlyOutlook.overviewLabel')), text: row.overview },
    { kind: 'table', label: t(w('monthlyOutlook.energyCalendar')), head: ['', '%', ''], rows: (row.dailyEnergies ?? []).map((d) => [day(d.date), String(d.score), d.label ?? '']) },
    { kind: 'list', label: t(w('monthlyOutlook.keyDates')), items: (row.keyDates ?? []).map((d) => `${keyDateLabel(d.date, row.monthStart, lang)}: ${d.description}`) },
    { kind: 'text', label: t(w('monthlyOutlook.opportunities')), text: row.opportunities },
    { kind: 'text', label: t(w('monthlyOutlook.challenges')), text: row.challenges },
    { kind: 'quote', label: t(w('monthlyOutlook.advice')), text: row.advice },
  ];
}

function annual(row: AnnualReadingRow, ctx: PersonalPdfContext): PdfBlock[] {
  const { lang, t } = ctx;
  const monthName = (m: number) => new Intl.DateTimeFormat(lang, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(row.year, m - 1, 15)));
  const message = (m: number) => row.messages?.find((x) => x.month === m)?.impulse ?? null;
  const cards = [...(row.cards ?? [])].sort((a, b) => a.month - b.month);
  return [
    { kind: 'quote', label: t(w('annualReading.overallTheme')), text: row.overallTheme },
    { kind: 'cards', label: t(w('annualReading.cardOverview')), cards: cards.flatMap((c) => cardRef(ctx, c.cardId, c.reversed, monthName(c.month), message(c.month))) },
    { kind: 'quote', label: t(w('annualReading.overallAdvice')), text: row.overallAdvice },
  ];
}

function summary(row: PersonalSummaryRow, t: PersonalPdfContext['t']): PdfBlock[] {
  return [
    { kind: 'text', label: t(w('dashboard.personalSummary.synthesisTitle')), text: row.narrative },
    { kind: 'list', label: t(w('dashboard.personalSummary.focusPoints')), items: row.focusPoints ?? [], numbered: true },
    { kind: 'quote', text: row.reflectionQuestion },
  ];
}

/** The sections of a personal text, in screen order. */
export function personalBlocks<T extends PersonalType>(type: T, row: PersonalRows[T], ctx: PersonalPdfContext): PdfBlock[] {
  const { t } = ctx;
  switch (type) {
    case 'daily-horoscope':
      return horoscope(row as DailyHoroscopeRow, 'dailyHoroscope', t);
    case 'weekly-horoscope':
      return horoscope(row as WeeklyHoroscopeRow, 'weeklyHoroscope', t);
    case 'life-area-horoscope':
      return lifeArea(row as LifeAreaRow, t);
    case 'morning-impulse':
      return morning(row as MorningImpulseRow, t);
    case 'daily-tarot-astro-fusion':
      return fusion(row as FusionRow, ctx);
    case 'weekly-energy':
      return weeklyEnergy(row as WeeklyEnergyRow, ctx);
    case 'weekly-impulse':
      return weeklyImpulse(row as WeeklyImpulseRow, ctx);
    case 'monthly-message':
      return monthlyMessage(row as MonthlyMessageRow, ctx);
    case 'monthly-outlook':
      return monthlyOutlook(row as MonthlyOutlookRow, ctx);
    case 'annual-reading':
      return annual(row as AnnualReadingRow, ctx);
    case 'personal-summary':
      return summary(row as PersonalSummaryRow, t);
    default:
      return [];
  }
}

/** Title of the document (the annual reading names its year, as the website's PDF does). */
export function personalPdfTitle<T extends PersonalType>(type: T, row: PersonalRows[T], ctx: Pick<PersonalPdfContext, 't'>): string {
  if (type === 'annual-reading') return ctx.t('extras.pdf.annualTitle', { year: (row as AnnualReadingRow).year });
  return ctx.t(hubItem(type).title);
}

/** The printable HTML of a personal text. */
export function personalPdfHtml<T extends PersonalType>(type: T, row: PersonalRows[T], ctx: PersonalPdfContext): string {
  const { t, lang } = ctx;
  const area = type === 'life-area-horoscope' ? (row as LifeAreaRow).lifeArea : null;
  const closing = CLOSING[type];
  return documentHtml(
    {
      lang,
      title: personalPdfTitle(type, row, ctx),
      subtitle: t(hubItem(type).subtitle),
      badges: [area ? t(`forYou.web.horoscope.lifeAreas.${area}` as StringKey) : null, ...personalBadges(row, ctx)],
      blocks: personalBlocks(type, row, ctx),
      closing: closing ? t(closing) : null,
      footer: `${t('disclaimer.text')} · 4mytarot.com · ${t('extras.pdf.noReplacement')}`,
    },
    t('common.reversed'),
  );
}
