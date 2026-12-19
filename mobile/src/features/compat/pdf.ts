/**
 * The PDF of a compatibility result (free for everyone, as on the website: EastWestQuiz
 * "Download PDF", src/core/utils/compatibilityPdfGenerator.ts): the two people or signs, the
 * overall score with its dynamics, the detailed scores and the texts the result screen shows,
 * with the website's footer of that PDF. Pure; the screens pass what they render.
 */
import { documentHtml, type PdfBlock } from '@/features/share/pdfDoc';
import type { Params, StringKey } from '@/i18n/types';

export interface CompatPdfInput {
  lang: string;
  t: (key: StringKey, params?: Params) => string;
  title: string;
  subtitle?: string | null;
  /** "Aries & Leo", "Anna: Aries · Monkey" … */
  people: readonly string[];
  overall: { label: string; value: number; dynamics?: string | null; rating?: string | null };
  /** Groups of scores ("Detailed analysis": love 80 …). */
  scores?: readonly { label?: string; items: readonly { label: string; value: number }[] }[];
  /** Further texts in screen order (tip, insight, strengths …). */
  texts?: readonly { label?: string; text: string | null | undefined; quote?: boolean }[];
  lists?: readonly { label: string; items: readonly string[] }[];
}

export function compatBlocks(input: CompatPdfInput): PdfBlock[] {
  const { overall } = input;
  const blocks: PdfBlock[] = [
    {
      kind: 'facts',
      items: [{ label: overall.label, value: `${Math.round(overall.value)}%` }, ...(overall.rating ? [{ label: '★', value: overall.rating }] : [])],
    },
    { kind: 'quote', text: overall.dynamics },
  ];
  for (const group of input.scores ?? []) {
    if (group.items.length) blocks.push({ kind: 'facts', label: group.label, items: group.items.map((s) => ({ label: s.label, value: `${Math.round(s.value)}%` })) });
  }
  for (const list of input.lists ?? []) blocks.push({ kind: 'list', label: list.label, items: list.items });
  for (const entry of input.texts ?? []) blocks.push({ kind: entry.quote ? 'quote' : 'text', label: entry.label, text: entry.text });
  return blocks;
}

/** The printable HTML of a compatibility result. */
export function compatPdfHtml(input: CompatPdfInput): string {
  const { t } = input;
  return documentHtml({
    lang: input.lang,
    title: input.title,
    subtitle: input.subtitle ?? null,
    badges: input.people,
    blocks: compatBlocks(input),
    closing: t('extras.pdf.compatFooter'),
    footer: `${t('disclaimer.text')} · 4mytarot.com`,
  });
}
