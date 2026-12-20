/**
 * Printed documents (PDF / print) in the brand frame of the reading PDF (share.ts brandDocument:
 * ivory paper, serif headings, gold hairline, footer with the website): a title, badges (period,
 * signs …) and a list of blocks built from the same data the screens render. Used by the personal
 * texts, the astro profile, the compatibility result, the Rauhnächte wish sheet and the moon
 * calendar / moon year. Pure (tested): every text goes through escapeHtml.
 */
import { API_BASE } from '@/config';

import { brandDocument, escapeHtml } from './share';

/** A card in a document: its image (website path "/cards/…jpg") and name, optionally a caption and a text. */
export interface PdfCardRef {
  name: string;
  image?: string | null;
  reversed?: boolean;
  /** Above the name ("Card of the day", "January"). */
  caption?: string;
  /** Under the name. */
  text?: string | null;
}

export type PdfBlock =
  /** A section heading (h2). */
  | { kind: 'heading'; text: string }
  /** A labelled text; skipped when the text is empty. */
  | { kind: 'text'; label?: string; text: string | null | undefined }
  /** A labelled text set off in the serif italic of the brand (advice, affirmation, question). */
  | { kind: 'quote'; label?: string; text: string | null | undefined }
  | { kind: 'list'; label?: string; items: readonly string[]; numbered?: boolean }
  /** Cards side by side (one row, wraps). */
  | { kind: 'cards'; label?: string; cards: readonly PdfCardRef[] }
  /** Label/value pairs in a row of tiles (scores, signs, stats). */
  | { kind: 'facts'; label?: string; items: readonly { label: string; value: string }[] }
  /** A table; the head row is left out when every head cell is empty. */
  | { kind: 'table'; label?: string; head: readonly string[]; rows: readonly (readonly string[])[] }
  /** Empty numbered writing lines (the wish sheet). */
  | { kind: 'lines'; count: number };

export interface PdfDocInput {
  lang: string;
  title: string;
  subtitle?: string | null;
  /** Small pills under the title (period, signs, life area). */
  badges?: readonly (string | null | undefined)[];
  blocks: readonly PdfBlock[];
  /** The closing line of the website's PDF of this text, set off before the footer. */
  closing?: string | null;
  footer: string;
}

/** Extra rules for the blocks (the base frame is brandDocument's). */
const CSS = `
.badges { display: flex; flex-wrap: wrap; gap: 6pt; margin: -4pt 0 12pt; }
.badge { border: 1px solid #e0cf9f; background: #f7efd9; color: #6b4a16; border-radius: 99pt; padding: 2pt 9pt; font-size: 9.5pt; }
.block { margin: 10pt 0; page-break-inside: avoid; }
.label { font-size: 9.5pt; margin: 0 0 3pt; text-transform: uppercase; letter-spacing: .08em; color: #875c1c; font-weight: 600; }
.quote p { margin: 0; }
ul.list, ol.list { margin: 4pt 0 0; padding-left: 16pt; }
ul.list li, ol.list li { margin: 2pt 0; }
.cards { display: flex; flex-wrap: wrap; gap: 10pt; }
.tile { width: 118pt; page-break-inside: avoid; }
.tile img { width: 72pt; border-radius: 4pt; border: 1px solid #cfc5b0; display: block; margin-bottom: 4pt; }
.tile .cap { font-size: 8.5pt; text-transform: uppercase; letter-spacing: .06em; color: #875c1c; }
.tile .name { font-family: Georgia, 'Times New Roman', serif; font-size: 12pt; }
.tile .txt { font-size: 9.5pt; color: #3c3a35; margin-top: 2pt; }
.facts { display: flex; flex-wrap: wrap; gap: 8pt; }
.fact { flex: 1 1 90pt; border: 1px solid #e3ddd0; background: #fefdfb; border-radius: 8pt; padding: 6pt 8pt; text-align: center; }
.fact .v { font-family: Georgia, 'Times New Roman', serif; font-size: 16pt; }
.fact .l { font-size: 8.5pt; color: #5d5a52; }
table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
th { text-align: left; font-weight: 600; color: #6b4a16; border-bottom: 1px solid #c8962f; padding: 4pt 6pt; }
td { border-bottom: 1px solid #e3ddd0; padding: 4pt 6pt; vertical-align: top; }
tr { page-break-inside: avoid; }
.lines { display: grid; grid-template-columns: 1fr 1fr; column-gap: 24pt; }
.line { border-bottom: 1px dashed #b9ad93; min-height: 30pt; display: flex; align-items: flex-end; padding-bottom: 2pt; font-family: Georgia, serif; color: #875c1c; }
.closing { font-family: Georgia, 'Times New Roman', serif; font-style: italic; text-align: center; color: #5d5a52; margin: 18pt 0 0; }
`;

const text = (s: string) => escapeHtml(s).replace(/\n/g, '<br>');
const paragraphs = (s: string) =>
  s
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${text(p)}</p>`)
    .join('');
const label = (s?: string) => (s ? `<div class="label">${escapeHtml(s)}</div>` : '');

/** Absolute URL of a card image; only website paths and https URLs are used. */
export function imageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('/') && !path.startsWith('//')) return API_BASE + path;
  if (/^https:\/\//.test(path)) return path;
  return null;
}

function cardTile(card: PdfCardRef, reversedLabel: string): string {
  const src = imageUrl(card.image);
  const img = src ? `<img src="${escapeHtml(src)}" alt=""${card.reversed ? ' style="transform:rotate(180deg)"' : ''}>` : '';
  return (
    `<div class="tile">${img}${card.caption ? `<div class="cap">${escapeHtml(card.caption)}</div>` : ''}` +
    `<div class="name">${escapeHtml(card.name)}${card.reversed ? ` <span class="muted" style="font-size:9pt">(${escapeHtml(reversedLabel)})</span>` : ''}</div>` +
    `${card.text ? `<div class="txt">${text(card.text)}</div>` : ''}</div>`
  );
}

/** The HTML of one block ('' when it has nothing to show). */
export function blockHtml(block: PdfBlock, reversedLabel = ''): string {
  switch (block.kind) {
    case 'heading':
      return `<h2>${escapeHtml(block.text)}</h2>`;
    case 'text':
      return block.text?.trim() ? `<div class="block">${label(block.label)}${paragraphs(block.text)}</div>` : '';
    case 'quote':
      return block.text?.trim() ? `<div class="block">${label(block.label)}<div class="quote">${paragraphs(block.text)}</div></div>` : '';
    case 'list': {
      const items = block.items.map((i) => i.trim()).filter(Boolean);
      if (!items.length) return '';
      const tag = block.numbered ? 'ol' : 'ul';
      return `<div class="block">${label(block.label)}<${tag} class="list">${items.map((i) => `<li>${text(i)}</li>`).join('')}</${tag}></div>`;
    }
    case 'cards':
      return block.cards.length ? `<div class="block">${label(block.label)}<div class="cards">${block.cards.map((c) => cardTile(c, reversedLabel)).join('')}</div></div>` : '';
    case 'facts':
      return block.items.length
        ? `<div class="block">${label(block.label)}<div class="facts">${block.items.map((f) => `<div class="fact"><div class="v">${escapeHtml(f.value)}</div><div class="l">${escapeHtml(f.label)}</div></div>`).join('')}</div></div>`
        : '';
    case 'table':
      return block.rows.length
        ? `<div class="block">${label(block.label)}<table>${block.head.some((h) => h.trim()) ? `<thead><tr>${block.head.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>` : ''}<tbody>${block.rows
            .map((r) => `<tr>${r.map((c) => `<td>${text(c)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table></div>`
        : '';
    case 'lines':
      return `<div class="block lines">${Array.from({ length: Math.max(0, Math.min(60, block.count)) }, (_, i) => `<div class="line">${i + 1}.</div>`).join('')}</div>`;
    default:
      return '';
  }
}

/** A complete printable document. `reversedLabel` names reversed cards ("reversed"). */
export function documentHtml(input: PdfDocInput, reversedLabel = ''): string {
  const badges = (input.badges ?? []).filter((b): b is string => !!b?.trim());
  const body = [
    badges.length ? `<div class="badges">${badges.map((b) => `<span class="badge">${escapeHtml(b)}</span>`).join('')}</div>` : '',
    ...input.blocks.map((b) => blockHtml(b, reversedLabel)),
    input.closing ? `<p class="closing">${escapeHtml(input.closing)}</p>` : '',
  ]
    .filter(Boolean)
    .join('\n');
  return brandDocument({ lang: input.lang, title: input.title, subtitle: input.subtitle ?? undefined, body, footer: input.footer, css: CSS });
}
