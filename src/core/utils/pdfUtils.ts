/**
 * Shared PDF Utilities
 * Render emoji/unicode characters that jsPDF's built-in fonts can't handle.
 * Uses the browser's native emoji font via canvas, then embeds as images.
 */
import jsPDF from 'jspdf';

/**
 * Draw an emoji/unicode symbol as an image in the PDF.
 * Renders emoji via a hidden canvas using the browser's emoji font,
 * then embeds the result as a PNG image in the PDF.
 *
 * @param pdf - jsPDF instance
 * @param emoji - The emoji string to render
 * @param x - X position in mm
 * @param y - Y position in mm (baseline)
 * @param sizeMm - Size in mm (width = height)
 */
export function drawEmoji(
    pdf: jsPDF,
    emoji: string,
    x: number,
    y: number,
    sizeMm: number = 4
): void {
    try {
        const canvas = document.createElement('canvas');
        const scale = 4; // Higher resolution for sharp rendering
        const pxSize = sizeMm * 10; // Rough mm-to-px conversion for canvas
        canvas.width = pxSize * scale;
        canvas.height = pxSize * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Use system emoji fonts
        ctx.font = `${pxSize * scale * 0.8}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Noto Sans Symbols 2", "Noto Sans Symbols", sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText(emoji, canvas.width / 2, canvas.height / 2);

        const dataUrl = canvas.toDataURL('image/png');
        // Position: x stays, y is adjusted so emoji sits on the text baseline
        pdf.addImage(dataUrl, 'PNG', x, y - sizeMm * 0.85, sizeMm, sizeMm);
    } catch {
        // Silently fail - the PDF will just not have the emoji
    }
}

/**
 * Draw text with an emoji prefix.
 * Renders the emoji as an image, then draws the text next to it.
 *
 * @param pdf - jsPDF instance
 * @param emoji - The emoji to render
 * @param text - The text after the emoji
 * @param x - X position in mm
 * @param y - Y position in mm
 * @param emojiSize - Emoji size in mm (default: matches font size roughly)
 * @param gap - Gap between emoji and text in mm
 * @param options - Optional jsPDF text options (like align)
 */
export function drawEmojiText(
    pdf: jsPDF,
    emoji: string,
    text: string,
    x: number,
    y: number,
    emojiSize: number = 4,
    gap: number = 1.5,
    options?: { align?: 'left' | 'center' | 'right' }
): void {
    if (options?.align === 'center') {
        // For centered text, we need to calculate the total width
        const textWidth = pdf.getTextWidth(text);
        const totalWidth = emojiSize + gap + textWidth;
        const startX = x - totalWidth / 2;
        drawEmoji(pdf, emoji, startX, y, emojiSize);
        pdf.text(text, startX + emojiSize + gap, y);
    } else {
        drawEmoji(pdf, emoji, x, y, emojiSize);
        pdf.text(text, x + emojiSize + gap, y);
    }
}

/**
 * Clean AI-generated text: remove markdown formatting.
 * Does NOT remove emoji - those are rendered separately.
 */
export function cleanText(text: string): string {
    if (!text) return '';
    return text
        .replace(/\*\*/g, '')          // Remove bold markdown **
        .replace(/\*/g, '')            // Remove italic markdown *
        .replace(/#{1,6}\s/g, '')      // Remove heading markdown #
        .replace(/`/g, '')             // Remove code backticks
        .replace(/\n{3,}/g, '\n\n')   // Collapse multiple newlines
        .trim();
}

/** Intl tag for dates printed in a PDF, per site language (German as the fallback). */
const PDF_DATE_LOCALES: Record<string, string> = {
    de: 'de-DE',
    en: 'en-US',
    es: 'es-ES',
    it: 'it-IT',
    fr: 'fr-FR',
    tr: 'tr-TR',
};

export function pdfDateLocale(language: string): string {
    return PDF_DATE_LOCALES[language] ?? PDF_DATE_LOCALES.de;
}

/** Month names for PDF headings and chart labels, per site language. */
const PDF_MONTH_NAMES: Record<string, string[]> = {
    de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    fr: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
    es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    it: ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'],
    tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
};

export function pdfMonthNames(language: string): string[] {
    return PDF_MONTH_NAMES[language] ?? PDF_MONTH_NAMES.de;
}
