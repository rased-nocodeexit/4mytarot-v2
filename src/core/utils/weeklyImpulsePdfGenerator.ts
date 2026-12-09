import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { drawEmoji, drawEmojiText, pdfFileName } from '@core/utils/pdfUtils';
import { cardImages } from '@core/data/tarotCardImages';

interface WeeklyImpulseData {
  card_id: number;
  card_reversed: boolean;
  week_start: string;
  message: string;
  advice: string | null;
  theme: string | null;
  sun_sign: string | null;
  moon_sign: string | null;
}

import { SuitEnergyType } from '@core/utils/cardEnergyAnalysis';

interface WeeklyImpulsePdfOptions {
  impulse: WeeklyImpulseData;
  cardName: string;
  language: string;
  cardEnergyType?: 'positive' | 'challenging';
  cardEnergyImpulseText?: string;
  suitEnergyType?: SuitEnergyType;
  suitEnergyImpulseText?: string;
  t: (key: string) => string;
}

// Helper to load image as base64
const loadImageAsBase64 = async (src: string): Promise<string | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } else {
          resolve(null);
        }
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
};

export async function generateWeeklyImpulsePdf(options: WeeklyImpulsePdfOptions): Promise<void> {
  const { impulse, cardName, language, cardEnergyType, cardEnergyImpulseText, suitEnergyType, suitEnergyImpulseText, t } = options;

  // Load card image
  const cardImageSrc = cardImages[impulse.card_id];
  const cardImageBase64 = cardImageSrc ? await loadImageAsBase64(cardImageSrc) : null;

  // Create PDF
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
  const goldColor = [212, 175, 55] as [number, number, number];
  const violetColor = [138, 43, 226] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];

  // Theme colors
  const themeColors: Record<string, [number, number, number]> = {
    general: goldColor,
    love: [236, 72, 153],
    career: [59, 130, 246],
    spirituality: violetColor,
  };

  const themeColor = themeColors[impulse.theme || 'general'] || goldColor;

  // Background
  pdf.setFillColor(...darkBg);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Week dates
  const weekStart = new Date(impulse.week_start);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const formatDate = (d: Date) => {
    return d.toLocaleDateString(language === 'de' ? 'de-DE' : language, {
      day: 'numeric',
      month: 'long',
    });
  };

  const weekStr = `${formatDate(weekStart)} - ${formatDate(weekEnd)} ${weekEnd.getFullYear()}`;

  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.text(weekStr, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Title
  pdf.setFontSize(22);
  pdf.setTextColor(...textLight);
  pdf.text(t('weeklyImpulse.title'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  // Theme badge
  pdf.setFontSize(11);
  pdf.setTextColor(themeColor[0], themeColor[1], themeColor[2]);
  const themeText = t(`weeklyImpulse.theme.${impulse.theme || 'general'}`);
  drawEmojiText(pdf, '✦', themeText, pageWidth / 2, yPos, 4, 1.5, { align: 'center' });
  yPos += 12;

  // Astro signs
  if (impulse.sun_sign || impulse.moon_sign) {
    pdf.setFontSize(10);
    pdf.setTextColor(...textMuted);
    let astroText = '';
    if (impulse.sun_sign) {
      astroText += t(`zodiac.${impulse.sun_sign}`);
    }
    if (impulse.moon_sign) {
      astroText += (astroText ? '   |   ' : '') + t(`zodiac.${impulse.moon_sign}`);
    }
    pdf.text(astroText, pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;
  }

  yPos += 10;

  // Card section with decorative border
  const cardSectionHeight = 95;
  pdf.setFillColor(40, 35, 55);
  pdf.roundedRect(margin, yPos, contentWidth, cardSectionHeight, 4, 4, 'F');

  // Decorative gold accent
  pdf.setFillColor(...goldColor);
  pdf.rect(margin, yPos, 4, cardSectionHeight, 'F');

  // Card image
  const cardImgWidth = 50;
  const cardImgHeight = 75;
  const imgX = margin + 15;
  const imgY = yPos + 10;

  if (cardImageBase64) {
    try {
      pdf.addImage(cardImageBase64, 'JPEG', imgX, imgY, cardImgWidth, cardImgHeight);

      // Card border based on reversed status
      const borderColor = impulse.card_reversed ? violetColor : goldColor;
      pdf.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
      pdf.setLineWidth(1);
      pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'S');

      // Reversed indicator
      if (impulse.card_reversed) {
        pdf.setFontSize(14);
        pdf.setTextColor(...violetColor);
        drawEmoji(pdf, '↻', imgX + cardImgWidth - 6, imgY + 8, 5);
      }
    } catch (e) {
      // Fallback placeholder
      pdf.setFillColor(50, 45, 65);
      pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'F');
    }
  }

  // Card name next to image
  const textX = imgX + cardImgWidth + 15;
  const textWidth = contentWidth - cardImgWidth - 45;

  pdf.setFontSize(9);
  pdf.setTextColor(...textMuted);
  pdf.text(t('weeklyImpulse.yourCard'), textX, yPos + 18);

  pdf.setFontSize(16);
  const cardNameColor = impulse.card_reversed ? violetColor : goldColor;
  pdf.setTextColor(cardNameColor[0], cardNameColor[1], cardNameColor[2]);
  pdf.setFont('helvetica', 'bold');

  let displayCardName = cardName;
  if (impulse.card_reversed) {
    displayCardName += ` (${t('tarot.reversed')})`;
  }
  const cardNameLines = pdf.splitTextToSize(displayCardName, textWidth);
  pdf.text(cardNameLines, textX, yPos + 28);

  // Card description
  pdf.setFontSize(10);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  pdf.text(t('weeklyImpulse.cardForWeek'), textX, yPos + 45);

  yPos += cardSectionHeight + 15;

  // Message section
  pdf.setFillColor(50, 40, 70);
  const messageBoxHeight = 55;
  pdf.roundedRect(margin, yPos, contentWidth, messageBoxHeight, 4, 4, 'F');

  // Gold accent
  pdf.setFillColor(...goldColor);
  pdf.rect(margin, yPos, 4, messageBoxHeight, 'F');

  pdf.setFontSize(11);
  pdf.setTextColor(...goldColor);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '✨', t('weeklyImpulse.yourMessage'), margin + 12, yPos + 12, 4);

  pdf.setFontSize(10);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  const messageLines = pdf.splitTextToSize(impulse.message, contentWidth - 20);
  pdf.text(messageLines.slice(0, 4), margin + 12, yPos + 24);

  yPos += messageBoxHeight + 10;

  // Advice section
  if (impulse.advice) {
    pdf.setFillColor(45, 40, 60);
    const adviceBoxHeight = 50;
    pdf.roundedRect(margin, yPos, contentWidth, adviceBoxHeight, 4, 4, 'F');

    // Theme-colored accent
    pdf.setFillColor(themeColor[0], themeColor[1], themeColor[2]);
    pdf.rect(margin, yPos, 4, adviceBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(themeColor[0], themeColor[1], themeColor[2]);
    pdf.setFont('helvetica', 'bold');
    pdf.text(t('weeklyImpulse.weeklyAdvice'), margin + 12, yPos + 12);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const adviceLines = pdf.splitTextToSize(impulse.advice, contentWidth - 20);
    pdf.text(adviceLines.slice(0, 4), margin + 12, yPos + 24);

    yPos += adviceBoxHeight + 10;
  }

  // Card Energy Impulse section
  if (cardEnergyType && cardEnergyImpulseText) {
    const emeraldColor = [16, 185, 129] as [number, number, number];
    const energyColor = cardEnergyType === 'positive' ? emeraldColor : violetColor;

    pdf.setFillColor(45, 40, 60);
    const energyBoxHeight = 45;
    pdf.roundedRect(margin, yPos, contentWidth, energyBoxHeight, 4, 4, 'F');

    // Energy-colored accent
    pdf.setFillColor(energyColor[0], energyColor[1], energyColor[2]);
    pdf.rect(margin, yPos, 4, energyBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(energyColor[0], energyColor[1], energyColor[2]);
    pdf.setFont('helvetica', 'bold');
    const energyTitle = t('legung.result.closingImpulse.energyTitle');
    drawEmojiText(pdf, '⚡', energyTitle, margin + 12, yPos + 12, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'italic');
    const energyLines = pdf.splitTextToSize(cardEnergyImpulseText, contentWidth - 20);
    pdf.text(energyLines.slice(0, 3), margin + 12, yPos + 24);

    yPos += energyBoxHeight + 10;
  }

  // Suit Energy Impulse section
  if (suitEnergyType && suitEnergyType !== 'balanced' && suitEnergyImpulseText) {
    const suitColors: Record<string, [number, number, number]> = {
      cups: [14, 165, 233], // Sky
      wands: [249, 115, 22], // Orange
      swords: [148, 163, 184], // Slate
      pentacles: [16, 185, 129], // Emerald
    };
    const suitColor = suitColors[suitEnergyType] || goldColor;

    pdf.setFillColor(45, 40, 60);
    const suitBoxHeight = 45;
    pdf.roundedRect(margin, yPos, contentWidth, suitBoxHeight, 4, 4, 'F');

    // Suit-colored accent
    pdf.setFillColor(suitColor[0], suitColor[1], suitColor[2]);
    pdf.rect(margin, yPos, 4, suitBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(suitColor[0], suitColor[1], suitColor[2]);
    pdf.setFont('helvetica', 'bold');
    const suitTitle = t('legung.result.closingImpulse.suitTitle');
    drawEmojiText(pdf, '🌀', suitTitle, margin + 12, yPos + 12, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'italic');
    const suitLines = pdf.splitTextToSize(suitEnergyImpulseText, contentWidth - 20);
    pdf.text(suitLines.slice(0, 3), margin + 12, yPos + 24);

    yPos += suitBoxHeight + 10;
  }

  // Decorative divider
  yPos += 10;
  pdf.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  pdf.setLineWidth(0.3);
  pdf.line(margin + 30, yPos, pageWidth - margin - 30, yPos);
  yPos += 15;

  // Inspirational quote or closing
  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'italic');
  const closingText = t('weeklyImpulse.pdfClosing');
  const closingLines = pdf.splitTextToSize(`"${closingText}"`, contentWidth - 40);
  pdf.text(closingLines, pageWidth / 2, yPos, { align: 'center' });

  // Footer
  const footerY = pageHeight - margin;
  pdf.setFontSize(8);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'normal');
  pdf.text(t('footer.noReplacement'), pageWidth / 2, footerY - 5, { align: 'center' });
  pdf.text('4mytarot.com', pageWidth / 2, footerY, { align: 'center' });

  // Generate filename
  const dateStr = weekStart.toISOString().split('T')[0];
  const filename = pdfFileName(language, 'weeklyImpulse', dateStr);

  // Save PDF
  pdf.save(filename);
}
