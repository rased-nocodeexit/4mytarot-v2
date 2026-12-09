import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { drawEmoji, drawEmojiText, pdfFileName } from '@core/utils/pdfUtils';
import { cardImages } from '@core/data/tarotCardImages';

interface DailyFusionData {
  card_id: number;
  card_reversed: boolean;
  date: string;
  fusion_narrative: string;
  advice: string | null;
  element_harmony: string;
  energy_score: number;
  moon_phase: string | null;
  is_new_moon: boolean;
  sun_sign: string | null;
  moon_sign: string | null;
}

interface DailyFusionPdfOptions {
  fusion: DailyFusionData;
  cardName: string;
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

// Get moon phase emoji
function getMoonPhaseEmoji(phase: string | null): string {
  const phases: Record<string, string> = {
    new_moon: '🌑',
    waxing_crescent: '🌒',
    first_quarter: '🌓',
    waxing_gibbous: '🌔',
    full_moon: '🌕',
    waning_gibbous: '🌖',
    last_quarter: '🌗',
    waning_crescent: '🌘',
  };
  return phases[phase || 'new_moon'] || '🌙';
}

// Get element harmony color
function getHarmonyColor(harmonyType: string): [number, number, number] {
  const colors: Record<string, [number, number, number]> = {
    fire: [249, 115, 22], // orange
    water: [14, 165, 233], // sky
    air: [148, 163, 184], // slate
    earth: [16, 185, 129], // emerald
    harmonious: [16, 185, 129], // emerald
    creative_tension: [249, 115, 22], // orange
    challenging: [239, 68, 68], // red
    neutral: [156, 163, 175], // gray
  };
  return colors[harmonyType] || [212, 175, 55]; // gold default
}

export async function generateDailyFusionPdf(options: DailyFusionPdfOptions): Promise<void> {
  const { fusion, cardName, language, t } = options;

  // Load card image
  const cardImageSrc = cardImages[fusion.card_id];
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
  const cardBg = [40, 35, 55] as [number, number, number];

  const harmonyColor = getHarmonyColor(fusion.element_harmony);

  // Background
  pdf.setFillColor(...darkBg);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Date display
  const fusionDate = new Date(fusion.date);
  const dateStr = fusionDate.toLocaleDateString(language === 'de' ? 'de-DE' : language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.text(dateStr, pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Title
  pdf.setFontSize(22);
  pdf.setTextColor(...textLight);
  pdf.text(t('dailyFusion.title'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  // Subtitle
  pdf.setFontSize(11);
  pdf.setTextColor(...textMuted);
  pdf.text(t('dailyFusion.subtitle'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Astro signs
  if (fusion.sun_sign || fusion.moon_sign) {
    pdf.setFontSize(10);
    pdf.setTextColor(...textMuted);
    let astroText = '';
    if (fusion.sun_sign) {
      astroText += t(`zodiac.${fusion.sun_sign}`);
    }
    if (fusion.moon_sign) {
      astroText += (astroText ? '   |   ' : '') + t(`zodiac.${fusion.moon_sign}`);
    }
    pdf.text(astroText, pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;
  }

  // Moon phase badge
  if (fusion.moon_phase) {
    const moonEmoji = getMoonPhaseEmoji(fusion.moon_phase);
    const moonPhaseLabel = fusion.is_new_moon ? t('lunarRitual.newMoon') : t(`moonPhase.${fusion.moon_phase}`);
    pdf.setFontSize(10);
    pdf.setTextColor(...violetColor);
    drawEmojiText(pdf, moonEmoji, moonPhaseLabel, pageWidth / 2, yPos, 4, 1.5, { align: 'center' });
    yPos += 8;
  }

  yPos += 10;

  // Card section
  const cardSectionHeight = 100;
  pdf.setFillColor(...cardBg);
  pdf.roundedRect(margin, yPos, contentWidth, cardSectionHeight, 4, 4, 'F');

  // Decorative gold accent
  pdf.setFillColor(...goldColor);
  pdf.rect(margin, yPos, 4, cardSectionHeight, 'F');

  // Card image
  const cardImgWidth = 55;
  const cardImgHeight = 82;
  const imgX = margin + 15;
  const imgY = yPos + 9;

  if (cardImageBase64) {
    try {
      pdf.addImage(cardImageBase64, 'JPEG', imgX, imgY, cardImgWidth, cardImgHeight);

      // Card border based on reversed status
      const borderColor = fusion.card_reversed ? violetColor : goldColor;
      pdf.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
      pdf.setLineWidth(1.5);
      pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'S');

      // Reversed indicator
      if (fusion.card_reversed) {
        pdf.setFontSize(14);
        pdf.setTextColor(...violetColor);
        drawEmoji(pdf, '↻', imgX + cardImgWidth - 8, imgY + 10, 5);
      }
    } catch {
      pdf.setFillColor(50, 45, 65);
      pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'F');
    }
  }

  // Card name and element harmony on the right
  const textX = imgX + cardImgWidth + 15;
  const textWidth = contentWidth - cardImgWidth - 45;

  pdf.setFontSize(9);
  pdf.setTextColor(...textMuted);
  pdf.text(t('dailyFusion.yourCard'), textX, yPos + 15);

  pdf.setFontSize(16);
  const cardNameColor = fusion.card_reversed ? violetColor : goldColor;
  pdf.setTextColor(cardNameColor[0], cardNameColor[1], cardNameColor[2]);
  pdf.setFont('helvetica', 'bold');

  let displayCardName = cardName;
  if (fusion.card_reversed) {
    displayCardName += ` (${t('tarot.reversed')})`;
  }
  const cardNameLines = pdf.splitTextToSize(displayCardName, textWidth);
  pdf.text(cardNameLines, textX, yPos + 25);

  // Element Harmony section
  yPos += 45;
  pdf.setFillColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
  pdf.roundedRect(textX, yPos, textWidth, 18, 3, 3, 'F');

  pdf.setFontSize(10);
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  const harmonyLabel = t(`elementHarmony.${fusion.element_harmony}`) || fusion.element_harmony;
  pdf.text(`✦ ${harmonyLabel}`, textX + 5, yPos + 8);

  // Energy score bar
  const barWidth = textWidth - 10;
  const barHeight = 4;
  const barX = textX + 5;
  const barY = yPos + 12;

  pdf.setFillColor(255, 255, 255, 0.3);
  pdf.roundedRect(barX, barY, barWidth, barHeight, 2, 2, 'F');

  pdf.setFillColor(255, 255, 255);
  pdf.roundedRect(barX, barY, (fusion.energy_score / 100) * barWidth, barHeight, 2, 2, 'F');

  pdf.setFontSize(8);
  pdf.text(`${fusion.energy_score}%`, textX + textWidth - 12, yPos + 8);

  yPos = margin + 12 + 12 + 10 + 10 + 12 + (fusion.sun_sign || fusion.moon_sign ? 10 : 0) + (fusion.moon_phase ? 8 : 0) + 10 + cardSectionHeight + 15;

  // Fusion narrative section
  pdf.setFillColor(50, 40, 70);
  const narrativeBoxHeight = 60;
  pdf.roundedRect(margin, yPos, contentWidth, narrativeBoxHeight, 4, 4, 'F');

  // Gold accent
  pdf.setFillColor(...goldColor);
  pdf.rect(margin, yPos, 4, narrativeBoxHeight, 'F');

  pdf.setFontSize(11);
  pdf.setTextColor(...goldColor);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '✨', t('dailyFusion.fusionNarrative'), margin + 12, yPos + 12, 4);

  pdf.setFontSize(10);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  const narrativeLines = pdf.splitTextToSize(fusion.fusion_narrative, contentWidth - 20);
  pdf.text(narrativeLines.slice(0, 5), margin + 12, yPos + 24);

  yPos += narrativeBoxHeight + 10;

  // Advice section
  if (fusion.advice) {
    pdf.setFillColor(45, 40, 60);
    const adviceBoxHeight = 50;
    pdf.roundedRect(margin, yPos, contentWidth, adviceBoxHeight, 4, 4, 'F');

    // Harmony-colored accent
    pdf.setFillColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
    pdf.rect(margin, yPos, 4, adviceBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '💡', t('dailyFusion.todayAdvice'), margin + 12, yPos + 12, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const adviceLines = pdf.splitTextToSize(fusion.advice, contentWidth - 20);
    pdf.text(adviceLines.slice(0, 4), margin + 12, yPos + 24);

    yPos += adviceBoxHeight + 10;
  }

  // New Moon special section
  if (fusion.is_new_moon) {
    pdf.setFillColor(50, 35, 70);
    const moonBoxHeight = 45;
    pdf.roundedRect(margin, yPos, contentWidth, moonBoxHeight, 4, 4, 'F');

    // Violet accent
    pdf.setFillColor(...violetColor);
    pdf.rect(margin, yPos, 4, moonBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(...violetColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🌑', t('lunarRitual.newMoonIntention'), margin + 12, yPos + 12, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    const moonLines = pdf.splitTextToSize(t('lunarRitual.newMoonMessage'), contentWidth - 20);
    pdf.text(moonLines.slice(0, 3), margin + 12, yPos + 24);

    yPos += moonBoxHeight + 10;
  }

  // Element Harmony explanation section
  pdf.setFillColor(45, 40, 60);
  const harmonyBoxHeight = 35;
  pdf.roundedRect(margin, yPos, contentWidth, harmonyBoxHeight, 4, 4, 'F');

  pdf.setFillColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
  pdf.rect(margin, yPos, 4, harmonyBoxHeight, 'F');

  pdf.setFontSize(10);
  pdf.setTextColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '🔮', t('elementHarmony.title'), margin + 12, yPos + 10, 3.5);

  pdf.setFontSize(9);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');
  const harmonyExplanation = t(`elementHarmony.${fusion.element_harmony}Description`) || t('elementHarmony.defaultDescription');
  const harmonyLines = pdf.splitTextToSize(harmonyExplanation, contentWidth - 20);
  pdf.text(harmonyLines.slice(0, 2), margin + 12, yPos + 20);

  yPos += harmonyBoxHeight + 15;

  // Decorative divider
  pdf.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  pdf.setLineWidth(0.3);
  pdf.line(margin + 30, yPos, pageWidth - margin - 30, yPos);
  yPos += 15;

  // Inspirational closing
  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'italic');
  const closingText = t('dailyFusion.pdfClosing');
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
  const dateFileName = fusionDate.toISOString().split('T')[0];
  const filename = pdfFileName(language, 'dailyFusion', dateFileName);

  // Save PDF
  pdf.save(filename);
}
