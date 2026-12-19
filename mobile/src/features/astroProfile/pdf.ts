/**
 * The PDF of the astro profile's AI analysis (website: AstroChartCard "Download PDF",
 * src/core/utils/astroChartPdfGenerator.ts): the signs, the elemental balance, the personality
 * profile, strengths, shadow sides with their growth tips, relationships, career and the
 * website's disclaimer of that PDF. Pure.
 */
import type { AstroChartAnalysis } from '@/api/personalTypes';
import { documentHtml, type PdfBlock } from '@/features/share/pdfDoc';
import type { Params, StringKey } from '@/i18n/types';
import type { Sign } from '@/lib/astro';

import { elementDistribution, sortedElements } from './calc';

export interface AstroPdfInput {
  lang: string;
  t: (key: StringKey, params?: Params) => string;
  sun: Sign;
  moon: Sign;
  rising: Sign | null;
  analysis: AstroChartAnalysis;
}

const w = (key: string) => `forYou.web.${key}` as StringKey;

export function astroProfileBlocks({ t, sun, moon, rising, analysis }: AstroPdfInput): PdfBlock[] {
  const sign = (s: Sign) => t(`signNames.${s}` as StringKey);
  const elements = sortedElements(elementDistribution(sun, moon, rising));
  return [
    {
      kind: 'facts',
      items: [
        { label: t(w('astroChart.sunSign')), value: sign(sun) },
        { label: t(w('astroChart.moonSign')), value: sign(moon) },
        ...(rising ? [{ label: t(w('astroChart.risingSign')), value: sign(rising) }] : []),
      ],
    },
    { kind: 'facts', label: t(w('astroChart.elementBalance')), items: elements.map(([e, p]) => ({ label: t(w(`element.${e}`)), value: `${p}%` })) },
    { kind: 'text', label: t(w('astroChart.personality')), text: analysis.personalityAnalysis },
    { kind: 'list', label: t(w('astroChart.strengths')), items: analysis.strengths.map((s) => `${s.title}: ${s.description}`), numbered: true },
    {
      kind: 'list',
      label: t(w('astroChart.shadows')),
      items: analysis.weaknesses.map((s) => `${s.title}: ${s.description}${s.growth ? `\n${t(w('astroChart.growthTip'))} ${s.growth}` : ''}`),
      numbered: true,
    },
    { kind: 'text', label: t(w('astroChart.relationships')), text: analysis.relationshipInsights },
    { kind: 'text', label: t(w('astroChart.career')), text: analysis.careerGuidance },
  ];
}

/** The printable HTML of the astro profile analysis. */
export function astroProfilePdfHtml(input: AstroPdfInput): string {
  const { t, lang } = input;
  return documentHtml({
    lang,
    title: t('extras.pdf.astroTitle'),
    subtitle: t('extras.pdf.astroSubtitle'),
    blocks: astroProfileBlocks(input),
    closing: t('extras.pdf.astroDisclaimer'),
    footer: `${t('disclaimer.text')} · 4mytarot.com`,
  });
}
