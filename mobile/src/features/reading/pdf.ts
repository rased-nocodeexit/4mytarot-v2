/**
 * The printed reading (PDF / print): the brand frame of src/features/share/share.ts with the
 * question, every card (image, position, meaning, topic and impulse), the open result sections
 * and the personal interpretation. Card images come from the website (absolute URLs).
 */
import { API_BASE } from '@/config';
import { brandDocument, escapeHtml } from '@/features/share/share';

export interface PdfCard {
  index: number;
  label: string;
  name: string;
  reversed: boolean;
  /** Website path of the card image ("/cards/…jpg"). */
  image: string;
  meaning: string;
  extra?: { label: string; text: string }[];
}

export interface PdfInput {
  lang: string;
  title: string;
  subtitle?: string;
  questionTitle?: string;
  question?: string | null;
  reversedLabel: string;
  cards: PdfCard[];
  /** Further sections (summary, perspective …) in reading order. */
  sections?: { title: string; paragraphs: string[] }[];
  footer: string;
}

const p = (text: string) => `<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>`;

export function readingHtml(input: PdfInput): string {
  const parts: string[] = [];
  if (input.question) parts.push(`${input.questionTitle ? `<h3>${escapeHtml(input.questionTitle)}</h3>` : ''}<div class="quote">${escapeHtml(input.question)}</div>`);
  for (const card of input.cards) {
    const img = card.image ? `<img src="${escapeHtml(API_BASE + card.image)}" alt="" style="${card.reversed ? 'transform:rotate(180deg);' : ''}">` : '';
    parts.push(
      `<div class="card"><div class="row">${img}<div><h3>${String(card.index).padStart(2, '0')} · ${escapeHtml(card.label)}</h3>` +
        `<h2 style="margin-top:2pt">${escapeHtml(card.name)}${card.reversed ? ` <span class="muted" style="font-size:10pt">(${escapeHtml(input.reversedLabel)})</span>` : ''}</h2>` +
        `${p(card.meaning)}${(card.extra ?? []).map((e) => `<p><strong>${escapeHtml(e.label)}:</strong> ${escapeHtml(e.text)}</p>`).join('')}</div></div></div>`,
    );
  }
  for (const section of input.sections ?? []) {
    if (!section.paragraphs.length) continue;
    parts.push(`<h2>${escapeHtml(section.title)}</h2>${section.paragraphs.map(p).join('')}`);
  }
  return brandDocument({ lang: input.lang, title: input.title, subtitle: input.subtitle, body: parts.join('\n'), footer: input.footer });
}
