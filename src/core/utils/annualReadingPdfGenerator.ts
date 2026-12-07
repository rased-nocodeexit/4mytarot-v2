import jsPDF from 'jspdf';
import { drawEmojiText } from '@core/utils/pdfUtils';
import { cardImages } from '@core/data/tarotCardImages';
import { AnnualCard, MonthlyImpulse } from '@core/types/personalContent';
import { CardEnergyType, SuitDistribution, SuitEnergyType, getSuitFromId } from '@core/utils/cardEnergyAnalysis';

// Challenging Major Arcana (same as AnnualEnergyChart)
const CHALLENGING_MAJOR = [13, 15, 16]; // Death, Devil, Tower
const MILDLY_CHALLENGING_MAJOR = [12, 18]; // Hanged Man, Moon
const POSITIVE_MAJOR = [0, 1, 3, 6, 10, 17, 19, 21]; // Fool, Magician, Empress, Lovers, Wheel, Star, Sun, World

// Calculate energy score for a single card (0-100 scale)
function calculateCardEnergyScore(cardId: number, isReversed: boolean): number {
  let baseScore = 65; // Neutral starting point
  const suit = getSuitFromId(cardId);

  if (suit === 'major') {
    if (POSITIVE_MAJOR.includes(cardId)) {
      baseScore = 85;
    } else if (CHALLENGING_MAJOR.includes(cardId)) {
      baseScore = 35;
    } else if (MILDLY_CHALLENGING_MAJOR.includes(cardId)) {
      baseScore = 50;
    } else {
      baseScore = 70;
    }
  } else if (suit === 'cups') {
    const cardNum = (cardId - 36) % 14 + 1;
    if ([5, 7, 8].includes(cardNum)) baseScore = 45;
    else if ([1, 2, 3, 6, 9, 10].includes(cardNum)) baseScore = 80;
    else baseScore = 65;
  } else if (suit === 'wands') {
    const cardNum = (cardId - 22) % 14 + 1;
    if ([5, 7, 10].includes(cardNum)) baseScore = 50;
    else if ([1, 3, 4, 6].includes(cardNum)) baseScore = 80;
    else baseScore = 68;
  } else if (suit === 'swords') {
    const cardNum = (cardId - 50) % 14 + 1;
    if ([3, 5, 7, 8, 9, 10].includes(cardNum)) baseScore = 35;
    else if ([1, 6].includes(cardNum)) baseScore = 70;
    else baseScore = 55;
  } else if (suit === 'pentacles') {
    const cardNum = (cardId - 64) % 14 + 1;
    if ([5, 7].includes(cardNum)) baseScore = 48;
    else if ([1, 3, 6, 9, 10].includes(cardNum)) baseScore = 78;
    else baseScore = 65;
  }

  if (isReversed) {
    if (baseScore > 60) {
      baseScore = Math.max(30, baseScore - 25);
    } else {
      baseScore = Math.min(55, baseScore + 10);
    }
  }

  return Math.round(baseScore);
}

// Get color based on energy score
function getEnergyColorRGB(score: number): [number, number, number] {
  if (score >= 75) return [212, 175, 55]; // gold
  if (score >= 60) return [16, 185, 129]; // emerald
  if (score >= 45) return [138, 43, 226]; // violet
  return [139, 92, 246]; // deep purple
}

interface AnnualReadingPdfOptions {
  year: number;
  cards: AnnualCard[];
  messages: MonthlyImpulse[];
  overallTheme: string | null;
  overallAdvice: string | null;
  sunSign: string | null;
  moonSign: string | null;
  createdAt: string;
  language: string;
  t: (key: string) => string;
  getCardName: (cardId: number, reversed: boolean) => string;
  cardEnergyType?: CardEnergyType;
  cardEnergyImpulseText?: string;
  suitEnergyType?: SuitEnergyType;
  suitEnergyImpulseText?: string;
  suitDistribution?: SuitDistribution;
}

// Month names by language
const MONTH_NAMES: Record<string, string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  fr: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  it: ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'],
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
};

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
          resolve(canvas.toDataURL('image/jpeg', 0.8));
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

export async function generateAnnualReadingPdf(options: AnnualReadingPdfOptions): Promise<void> {
  const { year, cards, messages, overallTheme, overallAdvice, sunSign, moonSign, createdAt, language, t, getCardName, cardEnergyType, cardEnergyImpulseText, suitEnergyType, suitEnergyImpulseText, suitDistribution } = options;

  // Load all card images
  const cardImagesBase64: (string | null)[] = await Promise.all(
    cards.map(c => {
      const src = cardImages[c.card_id];
      return src ? loadImageAsBase64(src) : Promise.resolve(null);
    })
  );

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  // Colors
  const goldColor = [212, 175, 55] as [number, number, number];
  const violetColor = [138, 43, 226] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];
  const cardBg = [40, 35, 55] as [number, number, number];

  const monthNames = MONTH_NAMES[language] || MONTH_NAMES.de;

  // =====================
  // PAGE 1: Title Page
  // =====================
  let yPos = margin;

  // Background
  pdf.setFillColor(...darkBg);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos + 15, { align: 'center' });
  yPos += 35;

  // Title
  pdf.setFontSize(28);
  pdf.setTextColor(...textLight);
  pdf.text(t('annualReading.pdfTitle').replace('{year}', String(year)), pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Astro signs
  if (sunSign || moonSign) {
    pdf.setFontSize(12);
    pdf.setTextColor(...textMuted);
    let astroText = '';
    if (sunSign) {
      astroText += `☀️ ${t(`zodiac.${sunSign}`)}`;
    }
    if (moonSign) {
      astroText += (astroText ? '   |   ' : '') + `🌙 ${t(`zodiac.${moonSign}`)}`;
    }
    pdf.text(astroText, pageWidth / 2, yPos, { align: 'center' });
    yPos += 8;
  }

  // Created date
  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  const createdDate = new Date(createdAt);
  pdf.text(`${t('annualReading.createdOn')}: ${createdDate.toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US')}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 20;

  // Decorative line
  pdf.setDrawColor(...goldColor);
  pdf.setLineWidth(0.5);
  pdf.line(margin + 40, yPos, pageWidth - margin - 40, yPos);
  yPos += 15;

  // Overall Theme Box
  if (overallTheme) {
    pdf.setFillColor(...cardBg);
    const themeBoxHeight = 35;
    pdf.roundedRect(margin, yPos, contentWidth, themeBoxHeight, 4, 4, 'F');

    pdf.setFillColor(...goldColor);
    pdf.rect(margin, yPos, 3, themeBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(...goldColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '✨', t('annualReading.overallTheme'), margin + 10, yPos + 10, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const themeLines = pdf.splitTextToSize(overallTheme, contentWidth - 18);
    pdf.text(themeLines.slice(0, 3), margin + 10, yPos + 20);

    yPos += themeBoxHeight + 10;
  }

  // Overall Advice Box
  if (overallAdvice) {
    pdf.setFillColor(...cardBg);
    const adviceBoxHeight = 40;
    pdf.roundedRect(margin, yPos, contentWidth, adviceBoxHeight, 4, 4, 'F');

    pdf.setFillColor(...violetColor);
    pdf.rect(margin, yPos, 3, adviceBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(...violetColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '💫', t('annualReading.overallAdvice'), margin + 10, yPos + 10, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const adviceLines = pdf.splitTextToSize(overallAdvice, contentWidth - 18);
    pdf.text(adviceLines.slice(0, 4), margin + 10, yPos + 20);

    yPos += adviceBoxHeight + 10;
  }

  // Card Energy Impulse Box
  if (cardEnergyImpulseText) {
    const emeraldColor = [16, 185, 129] as [number, number, number];
    const energyColor = cardEnergyType === 'positive' ? emeraldColor : violetColor;

    pdf.setFillColor(...cardBg);
    const energyBoxHeight = 35;
    pdf.roundedRect(margin, yPos, contentWidth, energyBoxHeight, 4, 4, 'F');

    pdf.setFillColor(...energyColor);
    pdf.rect(margin, yPos, 3, energyBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(...energyColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '⚡', t('legung.result.closingImpulse.energyTitle'), margin + 10, yPos + 10, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const energyLines = pdf.splitTextToSize(cardEnergyImpulseText, contentWidth - 18);
    pdf.text(energyLines.slice(0, 3), margin + 10, yPos + 20);

    yPos += energyBoxHeight + 10;
  }

  // Suit Energy Impulse Box
  if (suitEnergyType && suitEnergyType !== 'balanced' && suitEnergyImpulseText) {
    const suitColors: Record<string, [number, number, number]> = {
      cups: [14, 165, 233], // Sky
      wands: [249, 115, 22], // Orange
      swords: [148, 163, 184], // Slate
      pentacles: [16, 185, 129], // Emerald
    };
    const suitColor = suitColors[suitEnergyType] || goldColor;

    pdf.setFillColor(...cardBg);
    const suitBoxHeight = 35;
    pdf.roundedRect(margin, yPos, contentWidth, suitBoxHeight, 4, 4, 'F');

    pdf.setFillColor(suitColor[0], suitColor[1], suitColor[2]);
    pdf.rect(margin, yPos, 3, suitBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(suitColor[0], suitColor[1], suitColor[2]);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🌀', t('legung.result.closingImpulse.suitTitle'), margin + 10, yPos + 10, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const suitLines = pdf.splitTextToSize(suitEnergyImpulseText, contentWidth - 18);
    pdf.text(suitLines.slice(0, 3), margin + 10, yPos + 20);

    yPos += suitBoxHeight + 10;
  }

  // Suit Distribution Chart
  if (suitDistribution) {
    const totalCards = suitDistribution.major + suitDistribution.wands + suitDistribution.cups + suitDistribution.swords + suitDistribution.pentacles;
    if (totalCards > 0) {
      pdf.setFillColor(...cardBg);
      const chartBoxHeight = 40;
      pdf.roundedRect(margin, yPos, contentWidth, chartBoxHeight, 4, 4, 'F');

      pdf.setFontSize(11);
      pdf.setTextColor(...goldColor);
      pdf.setFont('helvetica', 'bold');
      drawEmojiText(pdf, '🔮', t('legung.result.suitDistribution.title'), margin + 10, yPos + 12, 4);

      // Element bars
      const barStartX = margin + 10;
      const barY = yPos + 20;
      const barHeight = 10;
      const maxBarWidth = contentWidth - 20;

      const elements = [
        { key: 'major', count: suitDistribution.major, color: goldColor },
        { key: 'wands', count: suitDistribution.wands, color: [249, 115, 22] as [number, number, number] },
        { key: 'cups', count: suitDistribution.cups, color: [14, 165, 233] as [number, number, number] },
        { key: 'swords', count: suitDistribution.swords, color: [148, 163, 184] as [number, number, number] },
        { key: 'pentacles', count: suitDistribution.pentacles, color: [16, 185, 129] as [number, number, number] },
      ].filter(e => e.count > 0);

      let currentX = barStartX;
      for (const elem of elements) {
        const width = (elem.count / totalCards) * maxBarWidth;
        pdf.setFillColor(elem.color[0], elem.color[1], elem.color[2]);
        pdf.roundedRect(currentX, barY, Math.max(width - 1, 5), barHeight, 2, 2, 'F');

        // Count label
        pdf.setFontSize(7);
        pdf.setTextColor(255, 255, 255);
        if (width > 12) {
          pdf.text(String(elem.count), currentX + width / 2 - 1, barY + 7);
        }
        currentX += width;
      }

      yPos += chartBoxHeight + 5;
    }
  }

  // =====================
  // ENERGY COMPARISON CHART
  // =====================
  // Calculate energy data for all 12 months
  const energyData = cards.map(card => ({
    month: card.month,
    monthName: monthNames[card.month - 1],
    energy: calculateCardEnergyScore(card.card_id, card.reversed),
  })).sort((a, b) => a.month - b.month);

  const averageEnergy = Math.round(energyData.reduce((acc, d) => acc + d.energy, 0) / energyData.length);
  const highEnergyMonths = energyData.filter(d => d.energy >= 75).map(d => d.monthName);
  const lowEnergyMonths = energyData.filter(d => d.energy < 45).map(d => d.monthName);

  // Energy Chart Box
  pdf.setFillColor(...cardBg);
  const energyChartHeight = 75;
  pdf.roundedRect(margin, yPos, contentWidth, energyChartHeight, 4, 4, 'F');

  // Title
  pdf.setFontSize(11);
  pdf.setTextColor(...goldColor);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '📊', t('annualReading.energyChart.title'), margin + 10, yPos + 10, 4);

  pdf.setFontSize(9);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Ø ${averageEnergy}%`, margin + contentWidth - 25, yPos + 10);

  // Draw energy chart bars
  const chartStartX = margin + 10;
  const chartStartY = yPos + 20;
  const chartHeight = 35;
  const barWidth = (contentWidth - 25) / 12;

  for (let i = 0; i < 12; i++) {
    const data = energyData[i];
    const barHeightPx = (data.energy / 100) * chartHeight;
    const barX = chartStartX + i * barWidth;
    const barY = chartStartY + chartHeight - barHeightPx;

    // Bar
    const barColor = getEnergyColorRGB(data.energy);
    pdf.setFillColor(barColor[0], barColor[1], barColor[2]);
    pdf.roundedRect(barX + 1, barY, barWidth - 2, barHeightPx, 1, 1, 'F');

    // Month label
    pdf.setFontSize(6);
    pdf.setTextColor(...textMuted);
    pdf.text(data.monthName, barX + barWidth / 2, chartStartY + chartHeight + 5, { align: 'center' });
  }

  // Average line
  const avgLineY = chartStartY + chartHeight - (averageEnergy / 100) * chartHeight;
  pdf.setDrawColor(...textMuted);
  pdf.setLineWidth(0.3);
  pdf.setLineDashPattern([2, 2], 0);
  pdf.line(chartStartX, avgLineY, chartStartX + contentWidth - 25, avgLineY);
  pdf.setLineDashPattern([], 0);

  // Summary row
  const summaryY = yPos + energyChartHeight - 12;
  if (highEnergyMonths.length > 0) {
    pdf.setFontSize(7);
    pdf.setTextColor(...goldColor);
    drawEmojiText(pdf, '✨', `${t('annualReading.energyChart.highEnergy')}: ${highEnergyMonths.join(', ')}`, margin + 10, summaryY, 3);
  }
  if (lowEnergyMonths.length > 0) {
    pdf.setFontSize(7);
    pdf.setTextColor(...violetColor);
    drawEmojiText(pdf, '🌙', `${t('annualReading.energyChart.lowEnergy')}: ${lowEnergyMonths.join(', ')}`, margin + 10 + contentWidth / 2, summaryY, 3);
  }

  yPos += energyChartHeight + 5;

  // Mini card grid overview (3x4)
  const gridCardWidth = 25;
  const gridCardHeight = 38;
  const gridGapX = 5;
  const gridGapY = 5;
  const gridStartX = margin + (contentWidth - (gridCardWidth * 4 + gridGapX * 3)) / 2;

  pdf.setFontSize(12);
  pdf.setTextColor(...goldColor);
  pdf.text(t('annualReading.cardOverview'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 8;

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const idx = row * 4 + col;
      if (idx >= 12) break;

      const card = cards[idx];
      const x = gridStartX + col * (gridCardWidth + gridGapX);
      const y = yPos + row * (gridCardHeight + gridGapY + 8);

      // Card background
      const borderColor = card.reversed ? violetColor : goldColor;
      pdf.setFillColor(50, 45, 65);
      pdf.roundedRect(x, y, gridCardWidth, gridCardHeight, 2, 2, 'F');
      pdf.setDrawColor(...borderColor);
      pdf.setLineWidth(0.8);
      pdf.roundedRect(x, y, gridCardWidth, gridCardHeight, 2, 2, 'S');

      // Card image
      const imgBase64 = cardImagesBase64[idx];
      if (imgBase64) {
        try {
          pdf.addImage(imgBase64, 'JPEG', x + 2, y + 2, gridCardWidth - 4, gridCardHeight - 4);
        } catch {
          // Fallback
        }
      }

      // Month label
      pdf.setFontSize(7);
      pdf.setTextColor(...textMuted);
      const monthLabel = monthNames[idx].substring(0, 3);
      pdf.text(monthLabel, x + gridCardWidth / 2, y + gridCardHeight + 5, { align: 'center' });
    }
  }

  // =====================
  // PAGES 2-3: Monthly Details (6 per page)
  // =====================
  const monthsPerPage = 6;

  for (let page = 0; page < 2; page++) {
    pdf.addPage();

    // Background
    pdf.setFillColor(...darkBg);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');

    yPos = margin;

    // Page title
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.setTextColor(...goldColor);
    const startMonth = page * monthsPerPage + 1;
    const endMonth = Math.min((page + 1) * monthsPerPage, 12);
    pdf.text(`${monthNames[startMonth - 1]} – ${monthNames[endMonth - 1]} ${year}`, pageWidth / 2, yPos, { align: 'center' });
    yPos += 12;

    // Decorative line
    pdf.setDrawColor(...goldColor);
    pdf.setLineWidth(0.3);
    pdf.line(margin + 30, yPos, pageWidth - margin - 30, yPos);
    yPos += 8;

    for (let i = 0; i < monthsPerPage; i++) {
      const monthIdx = page * monthsPerPage + i;
      if (monthIdx >= 12) break;

      const card = cards[monthIdx];
      const message = messages.find(m => m.month === monthIdx + 1);
      const cardName = getCardName(card.card_id, card.reversed);
      const borderColor = card.reversed ? violetColor : goldColor;

      // Month box
      const boxHeight = 38;
      pdf.setFillColor(...cardBg);
      pdf.roundedRect(margin, yPos, contentWidth, boxHeight, 3, 3, 'F');

      // Left accent
      pdf.setFillColor(...borderColor);
      pdf.rect(margin, yPos, 3, boxHeight, 'F');

      // Card image
      const imgX = margin + 8;
      const imgY = yPos + 4;
      const imgW = 20;
      const imgH = 30;

      const imgBase64 = cardImagesBase64[monthIdx];
      if (imgBase64) {
        try {
          pdf.addImage(imgBase64, 'JPEG', imgX, imgY, imgW, imgH);
          pdf.setDrawColor(...borderColor);
          pdf.setLineWidth(0.5);
          pdf.rect(imgX, imgY, imgW, imgH, 'S');
        } catch {
          pdf.setFillColor(50, 45, 65);
          pdf.rect(imgX, imgY, imgW, imgH, 'F');
        }
      }

      // Month name and card
      const textX = imgX + imgW + 8;
      pdf.setFontSize(12);
      pdf.setTextColor(...goldColor);
      pdf.setFont('helvetica', 'bold');
      pdf.text(monthNames[monthIdx].toUpperCase(), textX, yPos + 10);

      pdf.setFontSize(10);
      pdf.setTextColor(...textLight);
      pdf.setFont('helvetica', 'normal');
      pdf.text(cardName, textX, yPos + 18);

      // Impulse text
      if (message?.impulse) {
        pdf.setFontSize(9);
        pdf.setTextColor(...textMuted);
        const impulseLines = pdf.splitTextToSize(message.impulse, contentWidth - imgW - 25);
        pdf.text(impulseLines.slice(0, 2), textX, yPos + 27);
      }

      yPos += boxHeight + 5;
    }

    // Footer
    pdf.setFontSize(8);
    pdf.setTextColor(...textMuted);
    pdf.text('4mytarot.com', pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  // Generate filename
  const filename = `jahreslegung-${year}.pdf`;

  // Save PDF
  pdf.save(filename);
}
