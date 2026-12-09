import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { drawEmoji, drawEmojiText, pdfFileName } from '@core/utils/pdfUtils';
import { cardImages } from '@core/data/tarotCardImages';

interface DailyScore {
  day: string;
  score: number;
  label?: string;
}

interface WeeklyEnergyData {
  week_start: string;
  overview: string;
  action_days: string[] | null;
  rest_days: string[] | null;
  focus_area: string | null;
  sun_sign: string | null;
  moon_sign: string | null;
  daily_scores: DailyScore[] | null;
  focus_card_id: number | null;
  focus_card_reversed: boolean | null;
  focus_card_message: string | null;
}

interface WeeklyEnergyPdfOptions {
  energy: WeeklyEnergyData;
  focusCardName?: string;
  language: string;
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

export async function generateWeeklyEnergyPdf(options: WeeklyEnergyPdfOptions): Promise<void> {
  const { energy, focusCardName, language, t } = options;

  // Load card image if available
  let cardImageBase64: string | null = null;
  if (energy.focus_card_id !== null && energy.focus_card_id !== undefined) {
    const cardImageSrc = cardImages[energy.focus_card_id];
    cardImageBase64 = cardImageSrc ? await loadImageAsBase64(cardImageSrc) : null;
  }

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
  const cyanColor = [6, 182, 212] as [number, number, number];
  const emeraldColor = [16, 185, 129] as [number, number, number];
  const violetColor = [138, 43, 226] as [number, number, number];
  const amberColor = [245, 158, 11] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];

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
  const weekStart = new Date(energy.week_start);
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
  pdf.text(t('weeklyEnergy.title'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  // Subtitle
  pdf.setFontSize(11);
  pdf.setTextColor(...cyanColor);
  drawEmojiText(pdf, '⚡', t('weeklyEnergy.subtitle'), pageWidth / 2, yPos, 4, 1.5, { align: 'center' });
  yPos += 10;

  // Astro signs
  if (energy.sun_sign || energy.moon_sign) {
    pdf.setFontSize(10);
    pdf.setTextColor(...textMuted);
    let astroText = '';
    if (energy.sun_sign) {
      astroText += t(`zodiac.${energy.sun_sign}`);
    }
    if (energy.moon_sign) {
      astroText += (astroText ? '   |   ' : '') + t(`zodiac.${energy.moon_sign}`);
    }
    pdf.text(astroText, pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;
  }

  yPos += 5;

  // Overview section
  pdf.setFillColor(40, 35, 55);
  const overviewLines = pdf.splitTextToSize(energy.overview, contentWidth - 20);
  const overviewBoxHeight = Math.max(35, 15 + overviewLines.length * 5);
  pdf.roundedRect(margin, yPos, contentWidth, overviewBoxHeight, 4, 4, 'F');

  pdf.setFillColor(...cyanColor);
  pdf.rect(margin, yPos, 4, overviewBoxHeight, 'F');

  pdf.setFontSize(11);
  pdf.setTextColor(...cyanColor);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '📊', t('weeklyEnergy.overview') || 'Wochenueberblick', margin + 12, yPos + 10, 4);

  pdf.setFontSize(10);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  pdf.text(overviewLines.slice(0, 5), margin + 12, yPos + 20);

  yPos += overviewBoxHeight + 10;

  // Action & Rest Days - side by side
  const hasDays = (energy.action_days && energy.action_days.length > 0) ||
    (energy.rest_days && energy.rest_days.length > 0);

  if (hasDays) {
    const halfWidth = (contentWidth - 5) / 2;
    const daysBoxHeight = 45;

    // Action days
    if (energy.action_days && energy.action_days.length > 0) {
      pdf.setFillColor(16, 185, 129, 0.1);
      pdf.setFillColor(30, 45, 40);
      pdf.roundedRect(margin, yPos, halfWidth, daysBoxHeight, 4, 4, 'F');
      pdf.setFillColor(...emeraldColor);
      pdf.rect(margin, yPos, 4, daysBoxHeight, 'F');

      pdf.setFontSize(10);
      pdf.setTextColor(...emeraldColor);
      pdf.setFont('helvetica', 'bold');
      pdf.text(t('weeklyEnergy.actionDays'), margin + 10, yPos + 10);

      pdf.setFontSize(9);
      pdf.setTextColor(...textLight);
      pdf.setFont('helvetica', 'normal');
      energy.action_days.slice(0, 3).forEach((day, i) => {
        pdf.text(`• ${day}`, margin + 10, yPos + 20 + i * 7);
      });
    }

    // Rest days
    if (energy.rest_days && energy.rest_days.length > 0) {
      const restX = margin + halfWidth + 5;
      pdf.setFillColor(45, 35, 55);
      pdf.roundedRect(restX, yPos, halfWidth, daysBoxHeight, 4, 4, 'F');
      pdf.setFillColor(...violetColor);
      pdf.rect(restX, yPos, 4, daysBoxHeight, 'F');

      pdf.setFontSize(10);
      pdf.setTextColor(...violetColor);
      pdf.setFont('helvetica', 'bold');
      pdf.text(t('weeklyEnergy.restDays'), restX + 10, yPos + 10);

      pdf.setFontSize(9);
      pdf.setTextColor(...textLight);
      pdf.setFont('helvetica', 'normal');
      energy.rest_days.slice(0, 3).forEach((day, i) => {
        pdf.text(`• ${day}`, restX + 10, yPos + 20 + i * 7);
      });
    }

    yPos += daysBoxHeight + 10;
  }

  // Focus Area
  if (energy.focus_area) {
    pdf.setFillColor(35, 45, 50);
    const focusBoxHeight = 35;
    pdf.roundedRect(margin, yPos, contentWidth, focusBoxHeight, 4, 4, 'F');
    pdf.setFillColor(...cyanColor);
    pdf.rect(margin, yPos, 4, focusBoxHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(...cyanColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🎯', t('weeklyEnergy.focusArea'), margin + 10, yPos + 12, 3.5);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'italic');
    const focusLines = pdf.splitTextToSize(energy.focus_area, contentWidth - 20);
    pdf.text(focusLines.slice(0, 2), margin + 10, yPos + 24);

    yPos += focusBoxHeight + 10;
  }

  // Tarot Focus Card Section
  if (energy.focus_card_id !== null && energy.focus_card_id !== undefined) {
    pdf.setFillColor(45, 38, 55);
    const cardSectionHeight = 90;
    pdf.roundedRect(margin, yPos, contentWidth, cardSectionHeight, 4, 4, 'F');

    // Gold accent
    pdf.setFillColor(...amberColor);
    pdf.rect(margin, yPos, 4, cardSectionHeight, 'F');

    // Section title
    pdf.setFontSize(11);
    pdf.setTextColor(...amberColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '✨', t('weeklyEnergy.focusCard'), margin + 12, yPos + 12, 4);

    // Card image
    const cardImgWidth = 45;
    const cardImgHeight = 68;
    const imgX = margin + 12;
    const imgY = yPos + 18;

    if (cardImageBase64) {
      try {
        pdf.addImage(cardImageBase64, 'JPEG', imgX, imgY, cardImgWidth, cardImgHeight);

        // Card border
        const borderColor = energy.focus_card_reversed ? violetColor : amberColor;
        pdf.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
        pdf.setLineWidth(1);
        pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'S');

        // Reversed indicator
        if (energy.focus_card_reversed) {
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

    // Card name and message
    const textX = imgX + cardImgWidth + 12;
    const textWidth = contentWidth - cardImgWidth - 40;

    pdf.setFontSize(9);
    pdf.setTextColor(...textMuted);
    pdf.setFont('helvetica', 'normal');
    pdf.text(t('weeklyEnergy.weeklyLeitmotiv') || 'Wochen-Leitmotiv', textX, yPos + 25);

    pdf.setFontSize(14);
    const cardNameColor = energy.focus_card_reversed ? violetColor : amberColor;
    pdf.setTextColor(cardNameColor[0], cardNameColor[1], cardNameColor[2]);
    pdf.setFont('helvetica', 'bold');

    let displayCardName = focusCardName || `Karte ${energy.focus_card_id}`;
    if (energy.focus_card_reversed) {
      displayCardName += ` (${t('tarot.reversed')})`;
    }
    const cardNameLines = pdf.splitTextToSize(displayCardName, textWidth);
    pdf.text(cardNameLines, textX, yPos + 35);

    // Focus card message
    if (energy.focus_card_message) {
      pdf.setFontSize(10);
      pdf.setTextColor(...textLight);
      pdf.setFont('helvetica', 'italic');
      const messageLines = pdf.splitTextToSize(energy.focus_card_message, textWidth);
      pdf.text(messageLines.slice(0, 4), textX, yPos + 50);
    }

    yPos += cardSectionHeight + 10;
  }

  // Energy curve visualization (simplified bar chart)
  if (energy.daily_scores && energy.daily_scores.length > 0) {
    pdf.setFillColor(40, 35, 55);
    const chartBoxHeight = 55;
    pdf.roundedRect(margin, yPos, contentWidth, chartBoxHeight, 4, 4, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(...cyanColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '📈', t('weeklyEnergy.energyCurve') || 'Energie-Verlauf', margin + 10, yPos + 12, 3.5);

    // Draw simple bar chart
    const chartX = margin + 10;
    const chartY = yPos + 20;
    const chartWidth = contentWidth - 20;
    const chartHeight = 25;
    const barWidth = chartWidth / energy.daily_scores.length - 4;

    energy.daily_scores.forEach((score, i) => {
      const barHeight = (score.score / 100) * chartHeight;
      const barX = chartX + i * (barWidth + 4);
      const barY = chartY + chartHeight - barHeight;

      // Bar color based on score
      if (score.score >= 70) {
        pdf.setFillColor(...emeraldColor);
      } else if (score.score >= 40) {
        pdf.setFillColor(...cyanColor);
      } else {
        pdf.setFillColor(...violetColor);
      }
      pdf.roundedRect(barX, barY, barWidth, barHeight, 1, 1, 'F');

      // Day label
      pdf.setFontSize(7);
      pdf.setTextColor(...textMuted);
      pdf.text(score.day.slice(0, 2), barX + barWidth / 2, chartY + chartHeight + 5, { align: 'center' });
    });

    yPos += chartBoxHeight + 10;
  }

  // Decorative divider
  pdf.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  pdf.setLineWidth(0.3);
  pdf.line(margin + 30, yPos, pageWidth - margin - 30, yPos);
  yPos += 10;

  // Inspirational closing
  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'italic');
  const closingText = t('weeklyEnergy.pdfClosing') || 'Nutze diese Energie bewusst für eine erfüllte Woche.';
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
  const filename = pdfFileName(language, 'weeklyEnergy', dateStr);

  // Save PDF
  pdf.save(filename);
}
