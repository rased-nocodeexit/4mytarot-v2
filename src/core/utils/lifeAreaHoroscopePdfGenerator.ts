import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { drawEmojiText, pdfFileName } from '@core/utils/pdfUtils';

type LifeArea = 'love' | 'career' | 'finance' | 'health';

interface LifeAreaHoroscopeData {
  date: string;
  life_area: LifeArea;
  theme: string;
  current_energy: string | null;
  opportunities: string | null;
  challenges: string | null;
  advice: string | null;
  sun_sign: string | null;
  moon_sign: string | null;
}

interface LifeAreaHoroscopePdfOptions {
  horoscope: LifeAreaHoroscopeData;
  zodiacSign: string;
  zodiacSymbol: string;
  areaName: string;
  language: string;
  t: (key: string) => string;
}

// Area-specific color schemes
const AREA_COLORS: Record<LifeArea, {
  primary: [number, number, number];
  secondary: [number, number, number];
  accent: [number, number, number];
  label: string;
}> = {
  love: {
    primary: [244, 63, 94],     // rose-500
    secondary: [251, 113, 133], // rose-400
    accent: [253, 164, 175],    // rose-300
    label: 'Love',
  },
  career: {
    primary: [59, 130, 246],    // blue-500
    secondary: [96, 165, 250],  // blue-400
    accent: [147, 197, 253],    // blue-300
    label: 'Career',
  },
  finance: {
    primary: [16, 185, 129],    // emerald-500
    secondary: [52, 211, 153],  // emerald-400
    accent: [110, 231, 183],    // emerald-300
    label: 'Finance',
  },
  health: {
    primary: [168, 85, 247],    // purple-500
    secondary: [192, 132, 252], // purple-400
    accent: [216, 180, 254],    // purple-300
    label: 'Health',
  },
};

export async function generateLifeAreaHoroscopePdf(options: LifeAreaHoroscopePdfOptions): Promise<void> {
  const { horoscope, zodiacSign, zodiacSymbol, areaName, language, t } = options;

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

  // Get area-specific colors
  const areaColors = AREA_COLORS[horoscope.life_area];

  // Common colors
  const goldColor = [212, 175, 55] as [number, number, number];
  const violetColor = [139, 92, 246] as [number, number, number];
  const amberColor = [245, 158, 11] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];
  const cardBg = [40, 35, 55] as [number, number, number];

  // Background
  pdf.setFillColor(...darkBg);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Area-specific top gradient bar
  pdf.setFillColor(...areaColors.primary);
  pdf.rect(0, 0, pageWidth, 10, 'F');

  yPos = 28;

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(22);
  pdf.setTextColor(...areaColors.primary);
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
  yPos += 15;

  // Title with area icon and zodiac symbol
  pdf.setFontSize(28);
  pdf.setTextColor(...textLight);
  pdf.text(`${areaColors.label} - ${areaName}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Zodiac sign subtitle
  pdf.setFontSize(18);
  pdf.setTextColor(...areaColors.secondary);
  pdf.text(`${zodiacSymbol} ${t(`zodiac.${zodiacSign}`)}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Astro signs badges
  if (horoscope.sun_sign || horoscope.moon_sign) {
    const signBoxWidth = 55;
    const signBoxHeight = 18;
    const gap = 10;
    const totalWidth = (horoscope.sun_sign && horoscope.moon_sign) ? signBoxWidth * 2 + gap : signBoxWidth;
    let startX = (pageWidth - totalWidth) / 2;

    if (horoscope.sun_sign) {
      pdf.setFillColor(amberColor[0], amberColor[1], amberColor[2]);
      pdf.roundedRect(startX, yPos, signBoxWidth, signBoxHeight, 3, 3, 'F');

      pdf.setFontSize(9);
      pdf.setTextColor(255, 255, 255);
      drawEmojiText(pdf, '☀️', t(`zodiac.${horoscope.sun_sign}`), startX + signBoxWidth / 2, yPos + 11, 3.5, 1, { align: 'center' });
      startX += signBoxWidth + gap;
    }

    if (horoscope.moon_sign) {
      pdf.setFillColor(violetColor[0], violetColor[1], violetColor[2]);
      pdf.roundedRect(startX, yPos, signBoxWidth, signBoxHeight, 3, 3, 'F');

      pdf.setFontSize(9);
      pdf.setTextColor(255, 255, 255);
      drawEmojiText(pdf, '🌙', t(`zodiac.${horoscope.moon_sign}`), startX + signBoxWidth / 2, yPos + 11, 3.5, 1, { align: 'center' });
    }

    yPos += signBoxHeight + 15;
  } else {
    yPos += 5;
  }

  // Theme Section (main content with area-specific styling)
  const themeBoxHeight = 65;
  pdf.setFillColor(...cardBg);
  pdf.roundedRect(margin, yPos, contentWidth, themeBoxHeight, 6, 6, 'F');

  // Area-colored accent on left
  pdf.setFillColor(...areaColors.primary);
  pdf.rect(margin, yPos, 5, themeBoxHeight, 'F');

  // Theme icon and label
  pdf.setFontSize(12);
  pdf.setTextColor(...areaColors.primary);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '✨', t('horoscope.sections.theme'), margin + 15, yPos + 14, 4);

  // Theme text
  pdf.setFontSize(11);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  const themeLines = pdf.splitTextToSize(horoscope.theme, contentWidth - 25);
  pdf.text(themeLines.slice(0, 5), margin + 15, yPos + 26);

  yPos += themeBoxHeight + 10;

  // Current Energy Section
  if (horoscope.current_energy) {
    const energyBoxHeight = 50;
    pdf.setFillColor(50, 45, 65);
    pdf.roundedRect(margin, yPos, contentWidth, energyBoxHeight, 6, 6, 'F');

    // Subtle gradient accent
    pdf.setFillColor(...areaColors.secondary);
    pdf.rect(margin, yPos, 5, energyBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(...areaColors.secondary);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '⚡', t('lifeAreaHoroscope.currentEnergy'), margin + 15, yPos + 12, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const energyLines = pdf.splitTextToSize(horoscope.current_energy, contentWidth - 25);
    pdf.text(energyLines.slice(0, 4), margin + 15, yPos + 24);

    yPos += energyBoxHeight + 10;
  }

  // Opportunities and Challenges side by side
  const halfWidth = (contentWidth - 8) / 2;
  const gridBoxHeight = 55;

  // Opportunities
  if (horoscope.opportunities) {
    pdf.setFillColor(16, 185, 129, 0.15); // emerald with transparency
    pdf.roundedRect(margin, yPos, halfWidth, gridBoxHeight, 5, 5, 'F');

    pdf.setFillColor(16, 185, 129);
    pdf.rect(margin, yPos, 4, gridBoxHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(16, 185, 129);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🎯', t('horoscope.sections.opportunities'), margin + 10, yPos + 12, 3.5);

    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const oppLines = pdf.splitTextToSize(horoscope.opportunities, halfWidth - 18);
    pdf.text(oppLines.slice(0, 5), margin + 10, yPos + 23);
  }

  // Challenges
  if (horoscope.challenges) {
    const challengeX = margin + halfWidth + 8;
    pdf.setFillColor(244, 63, 94, 0.15); // rose with transparency
    pdf.roundedRect(challengeX, yPos, halfWidth, gridBoxHeight, 5, 5, 'F');

    pdf.setFillColor(244, 63, 94);
    pdf.rect(challengeX, yPos, 4, gridBoxHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(244, 63, 94);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '⚠️', t('horoscope.sections.challenges'), challengeX + 10, yPos + 12, 3.5);

    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const chalLines = pdf.splitTextToSize(horoscope.challenges, halfWidth - 18);
    pdf.text(chalLines.slice(0, 5), challengeX + 10, yPos + 23);
  }

  yPos += gridBoxHeight + 12;

  // Advice Section with special styling
  if (horoscope.advice) {
    const adviceBoxHeight = 55;

    // Outer glow effect using area color
    pdf.setFillColor(...areaColors.primary);
    pdf.roundedRect(margin - 2, yPos - 2, contentWidth + 4, adviceBoxHeight + 4, 8, 8, 'F');

    // Inner box
    pdf.setFillColor(45, 35, 60);
    pdf.roundedRect(margin, yPos, contentWidth, adviceBoxHeight, 6, 6, 'F');

    // Advice label
    pdf.setFontSize(11);
    pdf.setTextColor(...goldColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '💡', t('horoscope.sections.advice'), margin + 15, yPos + 14, 4);

    // Advice text
    pdf.setFontSize(10);
    pdf.setTextColor(...areaColors.accent);
    pdf.setFont('helvetica', 'italic');
    const adviceLines = pdf.splitTextToSize(`"${horoscope.advice}"`, contentWidth - 30);
    pdf.text(adviceLines.slice(0, 4), margin + 15, yPos + 28);

    yPos += adviceBoxHeight + 20;
  }

  // Decorative divider with area color
  pdf.setDrawColor(...areaColors.primary);
  pdf.setLineWidth(0.5);
  pdf.line(margin + 40, yPos, pageWidth - margin - 40, yPos);
  yPos += 18;

  // Inspirational closing
  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'italic');
  const closingText = t('lifeAreaHoroscope.pdfClosing');
  const closingLines = pdf.splitTextToSize(`"${closingText}"`, contentWidth - 40);
  closingLines.forEach((line: string, index: number) => {
    pdf.text(line, pageWidth / 2, yPos + index * 5, { align: 'center' });
  });

  // Footer
  const footerY = pageHeight - margin;
  pdf.setFontSize(8);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'normal');
  pdf.text(t('footer.noReplacement'), pageWidth / 2, footerY - 5, { align: 'center' });
  pdf.text('4mytarot.com', pageWidth / 2, footerY, { align: 'center' });

  // Decorative bottom bar with area color
  pdf.setFillColor(...areaColors.primary);
  pdf.rect(0, pageHeight - 6, pageWidth, 6, 'F');

  // Generate filename
  const dateFileName = horoscopeDate.toISOString().split('T')[0];
  const filename = pdfFileName(language, 'lifeAreaHoroscope', areaName || horoscope.life_area, t(`zodiac.${zodiacSign}`), dateFileName);

  // Save PDF
  pdf.save(filename);
}
