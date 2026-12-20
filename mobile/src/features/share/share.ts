/**
 * Native sharing: a rendered image of a view (react-native-view-shot) with the website link,
 * plain text + link, and brand-styled PDFs (expo-print + expo-sharing). Never a WebView.
 *
 * iOS shares the image and the text together (Share.share with a file URL); Android's share
 * sheet takes either a file or text, so the image goes alone there (the link is printed in it).
 */
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import { Platform, Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';

export interface SharePayload {
  /** Sheet title (Android) / subject (mail). */
  title: string;
  /** The text that goes with the share: a short line and the website link. */
  message: string;
  url: string;
}

/** Builds the text of a share: the line, then the link on its own line (pure; tested). */
export function shareMessage(line: string, url: string): string {
  const text = line.trim();
  return text ? `${text}\n${url}` : url;
}

/** Shares text and link through the system sheet. */
export async function shareText(payload: SharePayload): Promise<void> {
  await Share.share(
    Platform.OS === 'ios' ? { message: payload.message.replace(payload.url, '').trim(), url: payload.url, title: payload.title } : { message: payload.message, title: payload.title },
    { dialogTitle: payload.title, subject: payload.title },
  );
}

/**
 * Captures a view as a PNG and shares it with the link. Falls back to text when capturing or
 * file sharing is unavailable (web preview).
 */
export async function shareImage(ref: RefObject<unknown>, payload: SharePayload): Promise<void> {
  if (Platform.OS === 'web' || !ref.current) return shareText(payload);
  const uri = await captureRef(ref as Parameters<typeof captureRef>[0], { format: 'png', quality: 1, result: 'tmpfile' });
  if (Platform.OS === 'ios') {
    await Share.share({ url: uri, message: payload.message }, { subject: payload.title });
    return;
  }
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: payload.title });
  else await shareText(payload);
}

/**
 * Renders HTML to a PDF file and returns its URI. The web preview has no files: there the
 * browser's print dialog opens instead (save as PDF from it) and the result is null.
 */
export async function makePdf(html: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return null;
  }
  const { uri } = await Print.printToFileAsync({ html, margins: { left: 36, right: 36, top: 40, bottom: 40 } });
  return uri;
}

/** Opens the share sheet with a PDF made by makePdf (save to Files, mail, print …). */
export async function sharePdfFile(uri: string, title: string): Promise<void> {
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
}

/** Opens the system print dialog with the HTML. */
export async function printHtml(html: string): Promise<void> {
  await Print.printAsync({ html });
}

/** Escapes text for the PDF templates. */
export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/**
 * The brand frame of a printed document: ivory paper, Instrument-Serif-like headings (Georgia
 * fallback in print engines), gold hairlines, a footer with the website. `body` is trusted HTML
 * built with escapeHtml; `css` adds rules for the body's own elements (trusted, see pdfDoc.ts).
 */
export function brandDocument({ lang, title, subtitle, body, footer, css }: { lang: string; title: string; subtitle?: string; body: string; footer: string; css?: string }): string {
  return `<!doctype html><html lang="${escapeHtml(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@page { margin: 18mm 16mm; }
* { box-sizing: border-box; }
body { font-family: -apple-system, 'Helvetica Neue', Roboto, Arial, sans-serif; color: #171512; background: #fbf8f1; font-size: 11.5pt; line-height: 1.55; margin: 0; }
.brand { font-family: Georgia, 'Times New Roman', serif; letter-spacing: .14em; text-transform: uppercase; font-size: 9pt; color: #875c1c; }
h1 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 26pt; line-height: 1.1; margin: 6pt 0 4pt; }
h2 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 16pt; margin: 18pt 0 6pt; color: #171512; }
h3 { font-size: 11pt; margin: 10pt 0 2pt; text-transform: uppercase; letter-spacing: .08em; color: #875c1c; }
.sub { color: #5d5a52; margin: 0 0 12pt; }
.rule { height: 1px; background: linear-gradient(90deg, #f3d98f, #c8962f, #ecca73); margin: 10pt 0 14pt; border: 0; }
.card { border: 1px solid #e3ddd0; border-radius: 10pt; padding: 10pt 12pt; margin: 8pt 0; background: #fefdfb; page-break-inside: avoid; }
.muted { color: #5d5a52; }
.quote { font-family: Georgia, serif; font-style: italic; font-size: 13pt; border-left: 2px solid #c8962f; padding-left: 10pt; margin: 10pt 0; }
.row { display: flex; gap: 10pt; align-items: flex-start; }
.row img { width: 52pt; border-radius: 4pt; border: 1px solid #cfc5b0; }
.footer { margin-top: 22pt; padding-top: 8pt; border-top: 1px solid #e3ddd0; color: #5d5a52; font-size: 9pt; }
${css ?? ''}
</style></head><body>
<div class="brand">4mytarot</div>
<h1>${escapeHtml(title)}</h1>
${subtitle ? `<p class="sub">${escapeHtml(subtitle)}</p>` : ''}
<div class="rule"></div>
${body}
<div class="footer">${escapeHtml(footer)}</div>
</body></html>`;
}
