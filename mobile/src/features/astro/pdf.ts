/**
 * Printable moon pages: one month of the moon calendar (main phases with their journal
 * questions, every day's phase, sign, sign change and void-of-course Moon, retrograde planets)
 * and the moon year (full moons, new moons, eclipses, retrograde periods). The same data the
 * screens show (GET /api/app/v1/moon/…), in the brand frame of the reading PDF. Pure.
 */
import type { MoonMonth } from '@/api/astroTypes';
import type { MoonYear } from '@/api/cosmosTypes';
import type { Lang } from '@/content/types';
import { documentHtml, type PdfBlock } from '@/features/share/pdfDoc';
import type { Params, StringKey } from '@/i18n/types';
import { dayDate, zurichDate, zurichTime } from '@/lib/cosmos';

import { dateTimeOf, dayLabel, timeOf } from './format';

interface Ctx {
  lang: Lang;
  t: (key: StringKey, params?: Params) => string;
}

export function moonMonthBlocks(data: MoonMonth, { lang, t }: Ctx): PdfBlock[] {
  return [
    {
      kind: 'table',
      label: t('moon.mainPhases'),
      head: ['', '', t('moon.question')],
      rows: data.mainPhases.map((p) => [p.title, dateTimeOf(p.time, lang), p.question]),
    },
    {
      kind: 'table',
      label: t('moon.days'),
      head: ['', '', '', ''],
      rows: data.days.map((d) => {
        const notes = [
          d.ingress ? t('moon.enters', { sign: d.ingress.signName, time: timeOf(d.ingress.time, lang) }) : null,
          d.void ? t('moon.void', { start: dateTimeOf(d.void.start, lang), end: dateTimeOf(d.void.end, lang) }) : null,
        ].filter(Boolean);
        return [dayLabel(d.date, lang, { weekday: 'short', day: 'numeric' }), `${d.phaseName} · ${d.signName}`, t('moon.illumination', { percent: d.illumination }), notes.join('\n')];
      }),
    },
    {
      kind: 'list',
      label: t('moon.retrogrades'),
      items: data.retrogrades.map((r) => `${r.planetName}: ${t('moon.retroRange', { start: dateTimeOf(r.start.time, lang), end: dateTimeOf(r.end.time, lang) })}${r.note ? `\n${r.note}` : ''}`),
    },
    { kind: 'text', text: t('moon.timeNote') },
  ];
}

/** One month of the moon calendar. */
export function moonMonthPdfHtml(data: MoonMonth, ctx: Ctx): string {
  return documentHtml({
    lang: ctx.lang,
    title: `${data.monthName} ${data.year}`,
    subtitle: ctx.t('moon.title'),
    blocks: moonMonthBlocks(data, ctx),
    footer: `${ctx.t('disclaimer.text')} · 4mytarot.com`,
  });
}

const station = (s: { degree: number; minute: number; signName: string }) => `${s.degree}° ${String(s.minute).padStart(2, '0')}′ ${s.signName}`;

export function moonYearBlocks(data: MoonYear, { lang, t }: Ctx): PdfBlock[] {
  const c = data.copy.year;
  const r = data.copy.retrogrades;
  const when = (iso: string) => `${zurichDate(iso, lang, { day: 'numeric', month: 'long' })}, ${zurichTime(iso, lang)}`;
  const long = (iso: string) => zurichDate(iso, lang, { day: 'numeric', month: 'long', year: 'numeric' });
  const blocks: PdfBlock[] = [
    { kind: 'text', text: c.intro },
    { kind: 'heading', text: c.fullTitle },
    { kind: 'text', text: c.fullIntro },
    {
      kind: 'table',
      head: ['', '', ''],
      rows: data.fullMoons.map((m) => [
        `${dayDate(m.date, lang, { weekday: 'short', day: 'numeric', month: 'long' })} · ${zurichTime(m.time, lang)} ${m.zone}`,
        t('cosmos.moonYear.fullMoonIn', { sign: m.signName }),
        [m.supermoon ? data.copy.fullMoon.supermoon : null, m.blueMoon ? data.copy.fullMoon.blueMoon : null, m.lunarEclipse?.name ?? null].filter(Boolean).join(' · '),
      ]),
    },
    { kind: 'heading', text: c.newTitle },
    { kind: 'text', text: c.newIntro },
    { kind: 'table', head: ['', ''], rows: data.newMoons.map((m) => [when(m.time), t('cosmos.moonYear.newMoonIn', { sign: m.signName })]) },
    { kind: 'heading', text: c.eclipsesTitle },
    { kind: 'text', text: c.eclipsesIntro },
  ];
  if (!data.lunarEclipses.length && !data.solarEclipses.length) blocks.push({ kind: 'text', text: t('cosmos.moonYear.noEclipses') });
  blocks.push({
    kind: 'list',
    label: c.lunarTitle,
    items: data.lunarEclipses.map(
      (e) =>
        `${e.name}: ${when(e.peak)} (${t('cosmos.moonYear.span', { start: zurichTime(e.start, lang), end: zurichTime(e.end, lang) })}${e.umbralPercent ? ` · ${t('cosmos.moonYear.umbral', { percent: e.umbralPercent })}` : ''})\n${e.visibilityText}`,
    ),
  });
  blocks.push({
    kind: 'list',
    label: c.solarTitle,
    items: data.solarEclipses.map(
      (e) => `${e.name}: ${when(e.peak)}\n${e.local ? t('cosmos.moonYear.solarLocal', { percent: Math.round(e.local.obscurationPercent), time: zurichTime(e.local.peak, lang) }) : t('cosmos.moonYear.notVisible')}`,
    ),
  });
  blocks.push(
    { kind: 'heading', text: r.title },
    data.retrogrades.length
      ? {
          kind: 'table',
          head: ['', r.th.retrograde ?? r.stationRetrograde, r.th.direct ?? r.stationDirect],
          rows: data.retrogrades.map((p) => [`${p.planetName}${p.note ? `\n${p.note}` : ''}`, `${long(p.start.time)}\n${station(p.start)}`, `${long(p.end.time)}\n${station(p.end)}`]),
        }
      : { kind: 'text', text: r.none },
    { kind: 'text', label: c.methodTitle, text: c.methodText },
    { kind: 'text', text: data.copy.timeNote },
  );
  return blocks;
}

/** The moon year: full and new moons, eclipses and retrograde periods. */
export function moonYearPdfHtml(data: MoonYear, ctx: Ctx): string {
  return documentHtml({
    lang: ctx.lang,
    title: `${data.copy.year.title}`,
    subtitle: String(data.year),
    blocks: moonYearBlocks(data, ctx),
    footer: `${ctx.t('disclaimer.text')} · 4mytarot.com`,
  });
}
