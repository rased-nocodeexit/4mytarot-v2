import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { drawEmojiText, pdfFileName } from '@core/utils/pdfUtils';

interface DailyHoroscopeData {
  date: string;
  theme: string;
  opportunities: string | null;
  challenges: string | null;
  advice: string | null;
  sun_sign: string | null;
  moon_sign: string | null;
}

interface DailyHoroscopePdfOptions {
  horoscope: DailyHoroscopeData;
  language: string;
  t: (key: string) => string;
}

export async function generateDailyHoroscopePdf(options: DailyHoroscopePdfOptions): Promise<void> {
  const { horoscope, language, t } = options;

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
  const amberColor = [245, 158, 11] as [number, number, number];
  const amberLightColor = [254, 243, 199] as [number, number, number];
  const emeraldColor = [16, 185, 129] as [number, number, number];
  const violetColor = [139, 92, 246] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];
  const cardBg = [40, 35, 55] as [number, number, number];

  // Background
  pdf.setFillColor(...darkBg);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative top gradient bar
  pdf.setFillColor(...amberColor);
  pdf.rect(0, 0, pageWidth, 8, 'F');

  yPos = 25;

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...amberColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Date display
  const horoscopeDate = new Date(horoscope.date);
  const dateStr = horoscopeDate.toLocaleDateString(language === 'de' ? 'de-DE' : language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.text(dateStr, pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Title with sun icon
  pdf.setFontSize(26);
  pdf.setTextColor(...textLight);
  drawEmojiText(pdf, '☀️', t('dailyHoroscope.title'), pageWidth / 2, yPos, 6, 2, { align: 'center' });
  yPos += 10;

  // Subtitle
  pdf.setFontSize(11);
  pdf.setTextColor(...textMuted);
  pdf.text(t('dailyHoroscope.subtitle'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Astro signs section
  if (horoscope.sun_sign || horoscope.moon_sign) {
    const signBoxWidth = 60;
    const signBoxHeight = 20;
    const gap = 10;
    const totalWidth = (horoscope.sun_sign && horoscope.moon_sign) ? signBoxWidth * 2 + gap : signBoxWidth;
    let startX = (pageWidth - totalWidth) / 2;

    if (horoscope.sun_sign) {
      pdf.setFillColor(amberColor[0], amberColor[1], amberColor[2]);
      pdf.roundedRect(startX, yPos, signBoxWidth, signBoxHeight, 3, 3, 'F');

      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255);
      drawEmojiText(pdf, '☀️', t(`zodiac.${horoscope.sun_sign}`), startX + signBoxWidth / 2, yPos + 12, 3.5, 1, { align: 'center' });
      startX += signBoxWidth + gap;
    }

    if (horoscope.moon_sign) {
      pdf.setFillColor(violetColor[0], violetColor[1], violetColor[2]);
      pdf.roundedRect(startX, yPos, signBoxWidth, signBoxHeight, 3, 3, 'F');

      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255);
      drawEmojiText(pdf, '🌙', t(`zodiac.${horoscope.moon_sign}`), startX + signBoxWidth / 2, yPos + 12, 3.5, 1, { align: 'center' });
    }

    yPos += signBoxHeight + 15;
  }

  // Theme Section (main content)
  const themeBoxHeight = 70;
  pdf.setFillColor(...cardBg);
  pdf.roundedRect(margin, yPos, contentWidth, themeBoxHeight, 6, 6, 'F');

  // Amber accent on left
  pdf.setFillColor(...amberColor);
  pdf.rect(margin, yPos, 5, themeBoxHeight, 'F');

  // Theme label
  pdf.setFontSize(12);
  pdf.setTextColor(...amberColor);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '💡', t('dailyHoroscope.themeLabel'), margin + 15, yPos + 15, 4);

  // Theme text
  pdf.setFontSize(11);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  const themeLines = pdf.splitTextToSize(horoscope.theme, contentWidth - 25);
  pdf.text(themeLines.slice(0, 5), margin + 15, yPos + 28);

  yPos += themeBoxHeight + 12;

  // Opportunities Section
  if (horoscope.opportunities) {
    const opportunitiesBoxHeight = 55;
    pdf.setFillColor(emeraldColor[0], emeraldColor[1], emeraldColor[2], 0.1);
    pdf.roundedRect(margin, yPos, contentWidth, opportunitiesBoxHeight, 6, 6, 'F');

    // Emerald accent
    pdf.setFillColor(...emeraldColor);
    pdf.rect(margin, yPos, 5, opportunitiesBoxHeight, 'F');

    // Opportunities label
    pdf.setFontSize(11);
    pdf.setTextColor(...emeraldColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🎯', t('dailyHoroscope.opportunities'), margin + 15, yPos + 12, 4);

    // Opportunities text
    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const opportunitiesLines = pdf.splitTextToSize(horoscope.opportunities, contentWidth - 25);
    pdf.text(opportunitiesLines.slice(0, 4), margin + 15, yPos + 24);

    yPos += opportunitiesBoxHeight + 10;
  }

  // Challenges Section
  if (horoscope.challenges) {
    const challengesBoxHeight = 55;
    pdf.setFillColor(violetColor[0], violetColor[1], violetColor[2], 0.1);
    pdf.roundedRect(margin, yPos, contentWidth, challengesBoxHeight, 6, 6, 'F');

    // Violet accent
    pdf.setFillColor(...violetColor);
    pdf.rect(margin, yPos, 5, challengesBoxHeight, 'F');

    // Challenges label
    pdf.setFontSize(11);
    pdf.setTextColor(...violetColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '⚠️', t('dailyHoroscope.challenges'), margin + 15, yPos + 12, 4);

    // Challenges text
    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const challengesLines = pdf.splitTextToSize(horoscope.challenges, contentWidth - 25);
    pdf.text(challengesLines.slice(0, 4), margin + 15, yPos + 24);

    yPos += challengesBoxHeight + 10;
  }

  // Advice Section
  if (horoscope.advice) {
    const adviceBoxHeight = 55;

    // Outer glow effect
    pdf.setFillColor(amberColor[0], amberColor[1], amberColor[2]);
    pdf.roundedRect(margin - 2, yPos - 2, contentWidth + 4, adviceBoxHeight + 4, 8, 8, 'F');

    // Inner box
    pdf.setFillColor(45, 35, 60);
    pdf.roundedRect(margin, yPos, contentWidth, adviceBoxHeight, 6, 6, 'F');

    // Advice label
    pdf.setFontSize(11);
    pdf.setTextColor(...amberColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '✨', t('dailyHoroscope.advice'), margin + 15, yPos + 12, 4);

    // Advice text
    pdf.setFontSize(10);
    pdf.setTextColor(...amberLightColor);
    pdf.setFont('helvetica', 'italic');
    const adviceLines = pdf.splitTextToSize(horoscope.advice, contentWidth - 25);
    pdf.text(adviceLines.slice(0, 4), margin + 15, yPos + 24);

    yPos += adviceBoxHeight + 20;
  }

  // Decorative divider
  pdf.setDrawColor(...amberColor);
  pdf.setLineWidth(0.5);
  pdf.line(margin + 40, yPos, pageWidth - margin - 40, yPos);
  yPos += 20;

  // Inspirational closing
  pdf.setFontSize(11);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'italic');
  const closingText = t('dailyHoroscope.pdfClosing');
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
  pdf.setFillColor(...amberColor);
  pdf.rect(0, pageHeight - 5, pageWidth, 5, 'F');

  // Generate filename
  const dateFileName = horoscopeDate.toISOString().split('T')[0];
  const filename = pdfFileName(language, 'dailyHoroscope', dateFileName);

  // Save PDF
  pdf.save(filename);
}
