/**
 * The Rauhnächte wish sheet to print (website: "Vorlage drucken", PrintSheetButton on
 * /de/rauhnaechte): the sheet's title and note and thirteen numbered lines to write the wishes
 * on, cut apart along the lines. Pure.
 */
import type { RauhnaechteBundle } from '@/api/astroTypes';
import { documentHtml } from '@/features/share/pdfDoc';

/** The website's sheet has thirteen wishes: twelve burnt in the nights, one kept. */
export const WISH_COUNT = 13;

export function wishSheetHtml(wishes: RauhnaechteBundle['guide']['wishes'], lang: string, footer: string): string {
  return documentHtml({
    lang,
    title: wishes.sheetTitle,
    subtitle: wishes.sheetNote,
    blocks: [{ kind: 'lines', count: WISH_COUNT }],
    footer,
  });
}
