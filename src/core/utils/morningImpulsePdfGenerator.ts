import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { drawEmojiText, pdfFileName } from '@core/utils/pdfUtils';

interface MorningImpulseData {
  date: string;
  message: string;
  focus_word: string | null;
  affirmation: string | null;
  sun_sign: string | null;
  moon_sign: string | null;
}

interface MorningImpulsePdfOptions {
  impulse: MorningImpulseData;
  language: string;
  t: (key: string) => string;
}

export async function generateMorningImpulsePdf(options: MorningImpulsePdfOptions): Promise<void> {
  const { impulse, language, t } = options;

  const pdf = new jsPDF({
    compress: true, // the embedded Unicode font is ~3x smaller deflated
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  await embedPdfFont(pdf);

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let yPos = margin;

  // Colors
  const roseColor = [244, 63, 94] as [number, number, number]; // rose-500
  const roseLightColor = [251, 207, 232] as [number, number, number]; // rose-200
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];
  const cardBg = [40, 35, 55] as [number, number, number];
  const amberColor = [245, 158, 11] as [number, number, number]; // amber-500
  const violetColor = [139, 92, 246] as [number, number, number]; // violet-500

  // Background
  pdf.setFillColor(...darkBg);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative top gradient bar
  pdf.setFillColor(...roseColor);
  pdf.rect(0, 0, pageWidth, 8, 'F');

  yPos = 25;

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...roseColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Date display
  const impulseDate = new Date(impulse.date);
  const dateStr = impulseDate.toLocaleDateString(language === 'de' ? 'de-DE' : language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.text(dateStr, pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Title with sunrise icon
  pdf.setFontSize(26);
  pdf.setTextColor(...textLight);
  drawEmojiText(pdf, '🌅', t('morningImpulse.title'), pageWidth / 2, yPos, 6, 2, { align: 'center' });
  yPos += 10;

  // Subtitle
  pdf.setFontSize(11);
  pdf.setTextColor(...textMuted);
  pdf.text(t('morningImpulse.subtitle'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Astro signs section
  if (impulse.sun_sign || impulse.moon_sign) {
    const signBoxWidth = 60;
    const signBoxHeight = 20;
    const gap = 10;
    const totalWidth = (impulse.sun_sign && impulse.moon_sign) ? signBoxWidth * 2 + gap : signBoxWidth;
    let startX = (pageWidth - totalWidth) / 2;

    if (impulse.sun_sign) {
      pdf.setFillColor(amberColor[0], amberColor[1], amberColor[2], 0.15);
      pdf.roundedRect(startX, yPos, signBoxWidth, signBoxHeight, 3, 3, 'F');
      pdf.setDrawColor(...amberColor);
      pdf.setLineWidth(0.5);
      pdf.roundedRect(startX, yPos, signBoxWidth, signBoxHeight, 3, 3, 'S');

      pdf.setFontSize(10);
      pdf.setTextColor(...amberColor);
      drawEmojiText(pdf, '☀️', t(`zodiac.${impulse.sun_sign}`), startX + signBoxWidth / 2, yPos + 12, 3.5, 1, { align: 'center' });
      startX += signBoxWidth + gap;
    }

    if (impulse.moon_sign) {
      pdf.setFillColor(violetColor[0], violetColor[1], violetColor[2], 0.15);
      pdf.roundedRect(startX, yPos, signBoxWidth, signBoxHeight, 3, 3, 'F');
      pdf.setDrawColor(...violetColor);
      pdf.setLineWidth(0.5);
      pdf.roundedRect(startX, yPos, signBoxWidth, signBoxHeight, 3, 3, 'S');

      pdf.setFontSize(10);
      pdf.setTextColor(...violetColor);
      drawEmojiText(pdf, '🌙', t(`zodiac.${impulse.moon_sign}`), startX + signBoxWidth / 2, yPos + 12, 3.5, 1, { align: 'center' });
    }

    yPos += signBoxHeight + 15;
  }

  // Focus Word Section (centered, prominent)
  if (impulse.focus_word) {
    const focusBoxHeight = 50;
    pdf.setFillColor(...cardBg);
    pdf.roundedRect(margin, yPos, contentWidth, focusBoxHeight, 6, 6, 'F');

    // Rose accent on left
    pdf.setFillColor(...roseColor);
    pdf.rect(margin, yPos, 5, focusBoxHeight, 'F');

    // Focus word label
    pdf.setFontSize(10);
    pdf.setTextColor(...textMuted);
    pdf.text(t('morningImpulse.focusWord'), pageWidth / 2, yPos + 15, { align: 'center' });

    // Focus word itself
    pdf.setFontSize(28);
    pdf.setTextColor(...roseColor);
    pdf.setFont('helvetica', 'bold');
    pdf.text(impulse.focus_word, pageWidth / 2, yPos + 35, { align: 'center' });

    yPos += focusBoxHeight + 15;
  }

  // Message Section
  const messageBoxHeight = 70;
  pdf.setFillColor(50, 40, 70);
  pdf.roundedRect(margin, yPos, contentWidth, messageBoxHeight, 6, 6, 'F');

  // Rose gradient accent
  pdf.setFillColor(...roseColor);
  pdf.rect(margin, yPos, 5, messageBoxHeight, 'F');

  pdf.setFontSize(12);
  pdf.setTextColor(...roseColor);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '✨', t('morningImpulse.messageLabel'), margin + 15, yPos + 15, 4);

  pdf.setFontSize(11);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  const messageLines = pdf.splitTextToSize(impulse.message, contentWidth - 25);
  pdf.text(messageLines.slice(0, 5), margin + 15, yPos + 28);

  yPos += messageBoxHeight + 15;

  // Affirmation Section (special styling)
  if (impulse.affirmation) {
    const affirmationBoxHeight = 65;

    // Outer glow effect (subtle)
    pdf.setFillColor(roseColor[0], roseColor[1], roseColor[2]);
    pdf.roundedRect(margin - 2, yPos - 2, contentWidth + 4, affirmationBoxHeight + 4, 8, 8, 'F');

    // Inner box
    pdf.setFillColor(45, 35, 60);
    pdf.roundedRect(margin, yPos, contentWidth, affirmationBoxHeight, 6, 6, 'F');

    // Quote icon
    pdf.setFontSize(24);
    pdf.setTextColor(...roseColor);
    pdf.text('"', pageWidth / 2, yPos + 18, { align: 'center' });

    // Affirmation label
    pdf.setFontSize(9);
    pdf.setTextColor(...textMuted);
    pdf.text(t('morningImpulse.affirmation'), pageWidth / 2, yPos + 28, { align: 'center' });

    // Affirmation text
    pdf.setFontSize(13);
    pdf.setTextColor(...roseLightColor);
    pdf.setFont('helvetica', 'italic');
    const affirmationLines = pdf.splitTextToSize(impulse.affirmation, contentWidth - 30);
    const affirmationY = yPos + 42;
    affirmationLines.slice(0, 2).forEach((line: string, index: number) => {
      pdf.text(line, pageWidth / 2, affirmationY + index * 8, { align: 'center' });
    });

    yPos += affirmationBoxHeight + 20;
  }

  // Decorative divider
  pdf.setDrawColor(...roseColor);
  pdf.setLineWidth(0.5);
  pdf.line(margin + 40, yPos, pageWidth - margin - 40, yPos);
  yPos += 20;

  // Inspirational closing
  pdf.setFontSize(11);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'italic');
  const closingText = t('morningImpulse.pdfClosing');
  const closingLines = pdf.splitTextToSize(`"${closingText}"`, contentWidth - 40);
  closingLines.forEach((line: string, index: number) => {
    pdf.text(line, pageWidth / 2, yPos + index * 6, { align: 'center' });
  });

  // Footer
  const footerY = pageHeight - margin;
  pdf.setFontSize(8);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'normal');
  pdf.text(t('footer.noReplacement'), pageWidth / 2, footerY - 5, { align: 'center' });
  pdf.text('4mytarot.com', pageWidth / 2, footerY, { align: 'center' });

  // Decorative bottom bar
  pdf.setFillColor(...roseColor);
  pdf.rect(0, pageHeight - 5, pageWidth, 5, 'F');

  // Generate filename
  const dateFileName = impulseDate.toISOString().split('T')[0];
  const filename = pdfFileName(language, 'morningImpulse', dateFileName);

  // Save PDF
  pdf.save(filename);
}
