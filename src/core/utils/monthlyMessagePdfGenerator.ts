import jsPDF from 'jspdf';
import { drawEmojiText } from '@core/utils/pdfUtils';
import { cardImages } from '@core/data/tarotCardImages';

interface MonthlyMessageData {
  focus_card_id: number;
  focus_card_reversed: boolean;
  challenge_card_id: number;
  challenge_card_reversed: boolean;
  month_start: string;
  message: string;
  focus_advice: string | null;
  challenge_advice: string | null;
  theme: string | null;
  sun_sign: string | null;
  moon_sign: string | null;
}

import { SuitDistribution, SuitEnergyType } from '@core/utils/cardEnergyAnalysis';

interface MonthlyMessagePdfOptions {
  message: MonthlyMessageData;
  focusCardName: string;
  challengeCardName: string;
  language: string;
  cardEnergyType?: 'positive' | 'challenging';
  cardEnergyImpulseText?: string;
  suitEnergyType?: SuitEnergyType;
  suitEnergyImpulseText?: string;
  suitDistribution?: SuitDistribution;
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

export async function generateMonthlyMessagePdf(options: MonthlyMessagePdfOptions): Promise<void> {
  const { message, focusCardName, challengeCardName, language, cardEnergyType, cardEnergyImpulseText, suitEnergyType, suitEnergyImpulseText, suitDistribution, t } = options;

  // Load card images
  const focusImageSrc = cardImages[message.focus_card_id];
  const challengeImageSrc = cardImages[message.challenge_card_id];
  const focusImageBase64 = focusImageSrc ? await loadImageAsBase64(focusImageSrc) : null;
  const challengeImageBase64 = challengeImageSrc ? await loadImageAsBase64(challengeImageSrc) : null;

  // Create PDF
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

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

  const themeColor = themeColors[message.theme || 'general'] || goldColor;

  // Background
  pdf.setFillColor(...darkBg);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Month display
  const monthDate = new Date(message.month_start);
  const monthNames: Record<string, string[]> = {
    de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  };
  const monthList = monthNames[language] || monthNames.de;
  const monthStr = `${monthList[monthDate.getMonth()]} ${monthDate.getFullYear()}`;

  pdf.setFontSize(12);
  pdf.setTextColor(...textMuted);
  pdf.text(monthStr, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Title
  pdf.setFontSize(22);
  pdf.setTextColor(...textLight);
  pdf.text(t('monthlyMessage.title'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  // Theme badge
  pdf.setFontSize(11);
  pdf.setTextColor(themeColor[0], themeColor[1], themeColor[2]);
  const themeText = t(`monthlyMessage.theme.${message.theme || 'general'}`);
  drawEmojiText(pdf, '✦', themeText, pageWidth / 2, yPos, 4, 1.5, { align: 'center' });
  yPos += 12;

  // Astro signs
  if (message.sun_sign || message.moon_sign) {
    pdf.setFontSize(10);
    pdf.setTextColor(...textMuted);
    let astroText = '';
    if (message.sun_sign) {
      astroText += t(`zodiac.${message.sun_sign}`);
    }
    if (message.moon_sign) {
      astroText += (astroText ? '   |   ' : '') + t(`zodiac.${message.moon_sign}`);
    }
    pdf.text(astroText, pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;
  }

  yPos += 8;

  // Cards section - two cards side by side
  const cardSectionHeight = 95;
  pdf.setFillColor(40, 35, 55);
  pdf.roundedRect(margin, yPos, contentWidth, cardSectionHeight, 4, 4, 'F');

  // Decorative gold accent on left
  pdf.setFillColor(...goldColor);
  pdf.rect(margin, yPos, 2, cardSectionHeight, 'F');

  // Decorative violet accent on right
  pdf.setFillColor(...violetColor);
  pdf.rect(margin + contentWidth - 2, yPos, 2, cardSectionHeight, 'F');

  const cardImgWidth = 40;
  const cardImgHeight = 60;
  const cardsStartX = margin + 20;
  const cardGap = 25;
  const imgY = yPos + 10;

  // Focus Card
  if (focusImageBase64) {
    try {
      pdf.addImage(focusImageBase64, 'JPEG', cardsStartX, imgY, cardImgWidth, cardImgHeight);
      pdf.setDrawColor(...goldColor);
      pdf.setLineWidth(1);
      pdf.rect(cardsStartX, imgY, cardImgWidth, cardImgHeight, 'S');

      if (message.focus_card_reversed) {
        pdf.setFontSize(12);
        pdf.setTextColor(...violetColor);
        pdf.text('↻', cardsStartX + cardImgWidth - 5, imgY + 7);
      }
    } catch (e) {
      pdf.setFillColor(50, 45, 65);
      pdf.rect(cardsStartX, imgY, cardImgWidth, cardImgHeight, 'F');
    }
  }

  // Focus card label
  pdf.setFontSize(8);
  pdf.setTextColor(...goldColor);
  pdf.text(t('monthlyMessage.focusCard'), cardsStartX + cardImgWidth / 2, imgY + cardImgHeight + 8, { align: 'center' });
  pdf.setFontSize(9);
  pdf.setTextColor(...textLight);
  const focusDisplayName = message.focus_card_reversed ? `${focusCardName} ↻` : focusCardName;
  pdf.text(focusDisplayName, cardsStartX + cardImgWidth / 2, imgY + cardImgHeight + 15, { align: 'center' });

  // Challenge Card
  const challengeCardX = cardsStartX + cardImgWidth + cardGap;
  if (challengeImageBase64) {
    try {
      pdf.addImage(challengeImageBase64, 'JPEG', challengeCardX, imgY, cardImgWidth, cardImgHeight);
      pdf.setDrawColor(...violetColor);
      pdf.setLineWidth(1);
      pdf.rect(challengeCardX, imgY, cardImgWidth, cardImgHeight, 'S');

      if (message.challenge_card_reversed) {
        pdf.setFontSize(12);
        pdf.setTextColor(...violetColor);
        pdf.text('↻', challengeCardX + cardImgWidth - 5, imgY + 7);
      }
    } catch (e) {
      pdf.setFillColor(50, 45, 65);
      pdf.rect(challengeCardX, imgY, cardImgWidth, cardImgHeight, 'F');
    }
  }

  // Challenge card label
  pdf.setFontSize(8);
  pdf.setTextColor(...violetColor);
  pdf.text(t('monthlyMessage.challengeCard'), challengeCardX + cardImgWidth / 2, imgY + cardImgHeight + 8, { align: 'center' });
  pdf.setFontSize(9);
  pdf.setTextColor(...textLight);
  const challengeDisplayName = message.challenge_card_reversed ? `${challengeCardName} ↻` : challengeCardName;
  pdf.text(challengeDisplayName, challengeCardX + cardImgWidth / 2, imgY + cardImgHeight + 15, { align: 'center' });

  yPos += cardSectionHeight + 12;

  // Message section
  pdf.setFillColor(50, 40, 70);
  const messageBoxHeight = 50;
  pdf.roundedRect(margin, yPos, contentWidth, messageBoxHeight, 4, 4, 'F');

  // Gold accent
  pdf.setFillColor(...goldColor);
  pdf.rect(margin, yPos, 3, messageBoxHeight, 'F');

  pdf.setFontSize(11);
  pdf.setTextColor(...goldColor);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '✨', t('monthlyMessage.yourMessage'), margin + 10, yPos + 10, 4);

  pdf.setFontSize(10);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  const messageLines = pdf.splitTextToSize(message.message, contentWidth - 18);
  pdf.text(messageLines.slice(0, 4), margin + 10, yPos + 20);

  yPos += messageBoxHeight + 8;

  // Focus Advice section
  if (message.focus_advice) {
    pdf.setFillColor(45, 40, 60);
    const focusBoxHeight = 35;
    pdf.roundedRect(margin, yPos, contentWidth, focusBoxHeight, 4, 4, 'F');

    pdf.setFillColor(...goldColor);
    pdf.rect(margin, yPos, 3, focusBoxHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(...goldColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🎯', t('monthlyMessage.focusAdvice'), margin + 10, yPos + 10, 4);

    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const focusLines = pdf.splitTextToSize(message.focus_advice, contentWidth - 18);
    pdf.text(focusLines.slice(0, 3), margin + 10, yPos + 20);

    yPos += focusBoxHeight + 6;
  }

  // Challenge Advice section
  if (message.challenge_advice) {
    pdf.setFillColor(45, 40, 60);
    const challengeBoxHeight = 35;
    pdf.roundedRect(margin, yPos, contentWidth, challengeBoxHeight, 4, 4, 'F');

    pdf.setFillColor(...violetColor);
    pdf.rect(margin, yPos, 3, challengeBoxHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(...violetColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '💡', t('monthlyMessage.challengeAdvice'), margin + 10, yPos + 10, 4);

    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const challengeLines = pdf.splitTextToSize(message.challenge_advice, contentWidth - 18);
    pdf.text(challengeLines.slice(0, 3), margin + 10, yPos + 20);

    yPos += challengeBoxHeight + 10;
  }

  // Card Energy Impulse section
  if (cardEnergyType && cardEnergyImpulseText) {
    const emeraldColor = [16, 185, 129] as [number, number, number];
    const energyColor = cardEnergyType === 'positive' ? emeraldColor : violetColor;

    pdf.setFillColor(45, 40, 60);
    const energyBoxHeight = 40;
    pdf.roundedRect(margin, yPos, contentWidth, energyBoxHeight, 4, 4, 'F');

    // Energy-colored accent
    pdf.setFillColor(energyColor[0], energyColor[1], energyColor[2]);
    pdf.rect(margin, yPos, 3, energyBoxHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(energyColor[0], energyColor[1], energyColor[2]);
    pdf.setFont('helvetica', 'bold');
    const energyTitle = t('legung.result.closingImpulse.energyTitle');
    drawEmojiText(pdf, '⚡', energyTitle, margin + 10, yPos + 10, 4);

    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'italic');
    const energyLines = pdf.splitTextToSize(cardEnergyImpulseText, contentWidth - 18);
    pdf.text(energyLines.slice(0, 3), margin + 10, yPos + 20);

    yPos += energyBoxHeight + 8;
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
    const suitBoxHeight = 40;
    pdf.roundedRect(margin, yPos, contentWidth, suitBoxHeight, 4, 4, 'F');

    pdf.setFillColor(suitColor[0], suitColor[1], suitColor[2]);
    pdf.rect(margin, yPos, 3, suitBoxHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(suitColor[0], suitColor[1], suitColor[2]);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🌀', t('legung.result.closingImpulse.suitTitle'), margin + 10, yPos + 10, 4);

    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'italic');
    const suitLines = pdf.splitTextToSize(suitEnergyImpulseText, contentWidth - 18);
    pdf.text(suitLines.slice(0, 3), margin + 10, yPos + 20);

    yPos += suitBoxHeight + 8;
  }

  // Suit Distribution mini chart (if 2 cards)
  if (suitDistribution) {
    const totalCards = suitDistribution.major + suitDistribution.wands + suitDistribution.cups + suitDistribution.swords + suitDistribution.pentacles;
    if (totalCards > 0) {
      pdf.setFillColor(45, 40, 60);
      const chartBoxHeight = 35;
      pdf.roundedRect(margin, yPos, contentWidth, chartBoxHeight, 4, 4, 'F');

      pdf.setFontSize(9);
      pdf.setTextColor(...goldColor);
      pdf.setFont('helvetica', 'bold');
      pdf.text(t('legung.result.suitDistribution.title'), margin + 10, yPos + 10);

      // Mini bar chart
      const barStartX = margin + 10;
      const barY = yPos + 18;
      const barHeight = 8;
      const maxBarWidth = contentWidth - 20;

      const elements = [
        { name: 'Große Arkana', count: suitDistribution.major, color: goldColor },
        { name: 'Stäbe', count: suitDistribution.wands, color: [249, 115, 22] as [number, number, number] },
        { name: 'Kelche', count: suitDistribution.cups, color: [14, 165, 233] as [number, number, number] },
        { name: 'Schwerter', count: suitDistribution.swords, color: [148, 163, 184] as [number, number, number] },
        { name: 'Münzen', count: suitDistribution.pentacles, color: [16, 185, 129] as [number, number, number] },
      ].filter(e => e.count > 0);

      let currentX = barStartX;
      for (const elem of elements) {
        const width = (elem.count / totalCards) * maxBarWidth;
        pdf.setFillColor(elem.color[0], elem.color[1], elem.color[2]);
        pdf.roundedRect(currentX, barY, width, barHeight, 2, 2, 'F');
        currentX += width + 1;
      }

      yPos += chartBoxHeight + 8;
    }
  }

  // Decorative divider
  yPos += 5;
  pdf.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  pdf.setLineWidth(0.3);
  pdf.line(margin + 30, yPos, pageWidth - margin - 30, yPos);
  yPos += 12;

  // Closing quote
  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'italic');
  const closingText = t('monthlyMessage.pdfClosing');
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
  const dateStr = monthDate.toISOString().split('T')[0].substring(0, 7);
  const filename = `monatsbotschaft-${dateStr}.pdf`;

  // Save PDF
  pdf.save(filename);
}
