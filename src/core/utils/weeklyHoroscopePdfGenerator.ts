import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { drawEmojiText, pdfFileName } from '@core/utils/pdfUtils';

interface WeeklyHoroscopeData {
  week_start: string;
  theme: string;
  opportunities: string | null;
  challenges: string | null;
  advice: string | null;
  lucky_days: string[] | null;
  focus_areas: string[] | null;
  sun_sign: string | null;
  moon_sign: string | null;
}

interface WeeklyHoroscopePdfOptions {
  horoscope: WeeklyHoroscopeData;
  language: string;
  t: (key: string) => string;
}

export async function generateWeeklyHoroscopePdf(options: WeeklyHoroscopePdfOptions): Promise<void> {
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
  const goldColor = [245, 158, 11] as [number, number, number];
  const goldLightColor = [254, 243, 199] as [number, number, number];
  const emeraldColor = [16, 185, 129] as [number, number, number];
  const roseColor = [244, 63, 94] as [number, number, number];
  const violetColor = [139, 92, 246] as [number, number, number];
  const amberColor = [251, 191, 36] as [number, number, number];
  const blueColor = [59, 130, 246] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];
  const cardBg = [40, 35, 55] as [number, number, number];

  // Background
  pdf.setFillColor(...darkBg);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative top gradient bar
  pdf.setFillColor(...goldColor);
  pdf.rect(0, 0, pageWidth, 8, 'F');

  yPos = 25;

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Week range display
  const weekStart = new Date(horoscope.week_start);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const formatDate = (date: Date) => date.toLocaleDateString(language === 'de' ? 'de-DE' : language, {
    day: 'numeric',
    month: 'short'
  });

  const weekRangeStr = `${formatDate(weekStart)} – ${formatDate(weekEnd)}`;

  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.text(weekRangeStr, pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Title
  pdf.setFontSize(26);
  pdf.setTextColor(...textLight);
  drawEmojiText(pdf, '📅', t('weeklyHoroscope.title'), pageWidth / 2, yPos, 6, 2, { align: 'center' });
  yPos += 10;

  // Subtitle
  pdf.setFontSize(11);
  pdf.setTextColor(...textMuted);
  pdf.text(t('weeklyHoroscope.subtitle'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Astro signs section
  if (horoscope.sun_sign || horoscope.moon_sign) {
    const signBoxWidth = 60;
    const signBoxHeight = 20;
    const gap = 10;
    const totalWidth = (horoscope.sun_sign && horoscope.moon_sign) ? signBoxWidth * 2 + gap : signBoxWidth;
    let startX = (pageWidth - totalWidth) / 2;

    if (horoscope.sun_sign) {
      pdf.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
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
  const themeBoxHeight = 60;
  pdf.setFillColor(...cardBg);
  pdf.roundedRect(margin, yPos, contentWidth, themeBoxHeight, 6, 6, 'F');

  // Gold accent on left
  pdf.setFillColor(...goldColor);
  pdf.rect(margin, yPos, 5, themeBoxHeight, 'F');

  // Theme label
  pdf.setFontSize(12);
  pdf.setTextColor(...goldColor);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '✨', t('weeklyHoroscope.themeLabel'), margin + 15, yPos + 15, 4);

  // Theme text
  pdf.setFontSize(11);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  const themeLines = pdf.splitTextToSize(horoscope.theme, contentWidth - 25);
  pdf.text(themeLines.slice(0, 4), margin + 15, yPos + 28);

  yPos += themeBoxHeight + 10;

  // Opportunities & Challenges (side by side if space allows)
  const halfWidth = (contentWidth - 8) / 2;
  const sectionHeight = 50;

  // Opportunities Section
  if (horoscope.opportunities) {
    pdf.setFillColor(emeraldColor[0], emeraldColor[1], emeraldColor[2], 0.1);
    pdf.roundedRect(margin, yPos, halfWidth, sectionHeight, 6, 6, 'F');

    pdf.setFillColor(...emeraldColor);
    pdf.rect(margin, yPos, 4, sectionHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(...emeraldColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🎯', t('weeklyHoroscope.opportunities'), margin + 12, yPos + 12, 3.5);

    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const opportunitiesLines = pdf.splitTextToSize(horoscope.opportunities, halfWidth - 20);
    pdf.text(opportunitiesLines.slice(0, 4), margin + 12, yPos + 22);
  }

  // Challenges Section
  if (horoscope.challenges) {
    const challengeX = margin + halfWidth + 8;
    pdf.setFillColor(roseColor[0], roseColor[1], roseColor[2], 0.1);
    pdf.roundedRect(challengeX, yPos, halfWidth, sectionHeight, 6, 6, 'F');

    pdf.setFillColor(...roseColor);
    pdf.rect(challengeX, yPos, 4, sectionHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(...roseColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '⚠️', t('weeklyHoroscope.challenges'), challengeX + 12, yPos + 12, 3.5);

    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const challengesLines = pdf.splitTextToSize(horoscope.challenges, halfWidth - 20);
    pdf.text(challengesLines.slice(0, 4), challengeX + 12, yPos + 22);
  }

  yPos += sectionHeight + 10;

  // Lucky Days & Focus Areas (side by side)
  const hasDays = horoscope.lucky_days && horoscope.lucky_days.length > 0;
  const hasFocus = horoscope.focus_areas && horoscope.focus_areas.length > 0;
  const specialSectionHeight = 45;

  if (hasDays) {
    const daysBoxWidth = hasFocus ? halfWidth : contentWidth;
    pdf.setFillColor(amberColor[0], amberColor[1], amberColor[2], 0.1);
    pdf.roundedRect(margin, yPos, daysBoxWidth, specialSectionHeight, 6, 6, 'F');

    pdf.setFillColor(...amberColor);
    pdf.rect(margin, yPos, 4, specialSectionHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(...amberColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '📅', t('weeklyHoroscope.luckyDays'), margin + 12, yPos + 12, 3.5);

    // Lucky days as badges
    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const daysText = horoscope.lucky_days!.join(' • ');
    const daysLines = pdf.splitTextToSize(daysText, daysBoxWidth - 20);
    pdf.text(daysLines.slice(0, 2), margin + 12, yPos + 25);
  }

  if (hasFocus) {
    const focusX = hasDays ? margin + halfWidth + 8 : margin;
    const focusBoxWidth = hasDays ? halfWidth : contentWidth;

    pdf.setFillColor(blueColor[0], blueColor[1], blueColor[2], 0.1);
    pdf.roundedRect(focusX, yPos, focusBoxWidth, specialSectionHeight, 6, 6, 'F');

    pdf.setFillColor(...blueColor);
    pdf.rect(focusX, yPos, 4, specialSectionHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(...blueColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🎯', t('weeklyHoroscope.focusAreas'), focusX + 12, yPos + 12, 3.5);

    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const focusText = horoscope.focus_areas!.join(' • ');
    const focusLines = pdf.splitTextToSize(focusText, focusBoxWidth - 20);
    pdf.text(focusLines.slice(0, 2), focusX + 12, yPos + 25);
  }

  if (hasDays || hasFocus) {
    yPos += specialSectionHeight + 10;
  }

  // Advice Section
  if (horoscope.advice) {
    const adviceBoxHeight = 50;

    // Outer glow effect
    pdf.setFillColor(violetColor[0], violetColor[1], violetColor[2]);
    pdf.roundedRect(margin - 2, yPos - 2, contentWidth + 4, adviceBoxHeight + 4, 8, 8, 'F');

    // Inner box
    pdf.setFillColor(45, 35, 60);
    pdf.roundedRect(margin, yPos, contentWidth, adviceBoxHeight, 6, 6, 'F');

    // Advice label
    pdf.setFontSize(11);
    pdf.setTextColor(...violetColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '💡', t('weeklyHoroscope.advice'), margin + 15, yPos + 12, 4);

    // Advice text
    pdf.setFontSize(10);
    pdf.setTextColor(...goldLightColor);
    pdf.setFont('helvetica', 'italic');
    const adviceLines = pdf.splitTextToSize(horoscope.advice, contentWidth - 25);
    pdf.text(adviceLines.slice(0, 3), margin + 15, yPos + 24);

    yPos += adviceBoxHeight + 20;
  }

  // Decorative divider
  pdf.setDrawColor(...goldColor);
  pdf.setLineWidth(0.5);
  pdf.line(margin + 40, yPos, pageWidth - margin - 40, yPos);
  yPos += 20;

  // Inspirational closing
  pdf.setFontSize(11);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'italic');
  const closingText = t('weeklyHoroscope.pdfClosing');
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
  pdf.setFillColor(...goldColor);
  pdf.rect(0, pageHeight - 5, pageWidth, 5, 'F');

  // Generate filename
  const weekStartStr = weekStart.toISOString().split('T')[0];
  const filename = pdfFileName(language, 'weeklyHoroscope', weekStartStr);

  // Save PDF
  pdf.save(filename);
}
