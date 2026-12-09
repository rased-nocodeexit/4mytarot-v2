import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { getZodiacSign, ELEMENT_COLORS, ZodiacElement } from '@core/data/zodiacSigns';
import { AstroChartAnalysis, AstroChartStrength, AstroChartWeakness } from '@core/types/personalContent';
import { drawEmoji, drawEmojiText, cleanText, pdfFileName } from '@core/utils/pdfUtils';

interface AstroChartPdfOptions {
  sunSign: string;
  moonSign: string;
  risingSign?: string;
  analysis: AstroChartAnalysis;
  language: string;
  t: (key: string) => string;
}

// Element colors for PDF (RGB)
const ELEMENT_PDF_COLORS: Record<ZodiacElement, [number, number, number]> = {
  fire: [249, 115, 22],   // orange-500
  earth: [16, 185, 129],  // emerald-500
  air: [14, 165, 233],    // sky-500
  water: [139, 92, 246],  // violet-500
};

export async function generateAstroChartPdf(options: AstroChartPdfOptions): Promise<void> {
  const {
    sunSign,
    moonSign,
    risingSign,
    analysis,
    language,
    t,
  } = options;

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
  const violetColor = [139, 92, 246] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const cardBg = [38, 33, 52] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];
  const emeraldColor = [16, 185, 129] as [number, number, number];
  const amberColor = [245, 158, 11] as [number, number, number];

  // Get zodiac data
  const sunZodiac = getZodiacSign(sunSign);
  const moonZodiac = getZodiacSign(moonSign);
  const risingZodiac = risingSign ? getZodiacSign(risingSign) : null;

  // Background helper
  const addBackground = () => {
    pdf.setFillColor(...darkBg);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  };

  // Check page break helper
  const checkPageBreak = (requiredHeight: number) => {
    if (yPos + requiredHeight > pageHeight - margin) {
      pdf.addPage();
      yPos = margin;
      addBackground();
      return true;
    }
    return false;
  };

  // Draw section header with emoji icon
  const drawSectionHeader = (title: string, emoji: string, color: [number, number, number]) => {
    checkPageBreak(25);
    pdf.setFillColor(...cardBg);
    pdf.roundedRect(margin, yPos, contentWidth, 12, 3, 3, 'F');
    // Draw emoji as image
    drawEmoji(pdf, emoji, margin + 4, yPos + 8, 4);
    // Draw title text
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.setTextColor(...color);
    pdf.text(cleanText(title), margin + 12, yPos + 8);
    yPos += 18;
  };

  // Wrap text helper
  const wrapText = (text: string, maxWidth: number, fontSize: number): string[] => {
    pdf.setFontSize(fontSize);
    return pdf.splitTextToSize(cleanText(text), maxWidth);
  };

  // ============ PAGE 1: Header & Overview ============
  addBackground();

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  // Date
  const dateStr = new Date().toLocaleDateString(language === 'de' ? 'de-DE' : language, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.text(dateStr, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Title
  pdf.setFontSize(22);
  pdf.setTextColor(...textLight);
  const titleText = cleanText(t('astroChart.pdfTitle') || 'Dein Astro-Chartprofil');
  pdf.text(titleText, pageWidth / 2, yPos, { align: 'center' });
  yPos += 8;

  // Subtitle
  pdf.setFontSize(11);
  pdf.setTextColor(...textMuted);
  const subtitleText = cleanText(t('astroChart.pdfSubtitle') || 'Persoenlichkeitsanalyse basierend auf deiner kosmischen Konstellation');
  pdf.text(subtitleText, pageWidth / 2, yPos, { align: 'center' });
  yPos += 18;

  // Signs Overview Box
  pdf.setFillColor(...cardBg);
  pdf.roundedRect(margin, yPos, contentWidth, risingZodiac ? 45 : 35, 4, 4, 'F');

  const signBoxY = yPos + 8;
  const colWidth = contentWidth / (risingZodiac ? 3 : 2);

  // Sun Sign - render zodiac symbol as emoji image
  if (sunZodiac) {
    const sunColor = ELEMENT_PDF_COLORS[sunZodiac.element];
    // Zodiac symbol as emoji image
    drawEmoji(pdf, sunZodiac.symbol, margin + colWidth / 2 - 4, signBoxY + 5, 8);
    pdf.setFontSize(11);
    pdf.setTextColor(...textLight);
    pdf.text(t(`zodiac.${sunZodiac.key}`), margin + colWidth / 2, signBoxY + 14, { align: 'center' });
    pdf.setFontSize(8);
    pdf.setTextColor(...textMuted);
    pdf.text(cleanText(t('astroChart.sunSign') || 'Sonnenzeichen'), margin + colWidth / 2, signBoxY + 20, { align: 'center' });
  }

  // Moon Sign
  if (moonZodiac) {
    const moonColor = ELEMENT_PDF_COLORS[moonZodiac.element];
    drawEmoji(pdf, moonZodiac.symbol, margin + colWidth + colWidth / 2 - 4, signBoxY + 5, 8);
    pdf.setFontSize(11);
    pdf.setTextColor(...textLight);
    pdf.text(t(`zodiac.${moonZodiac.key}`), margin + colWidth + colWidth / 2, signBoxY + 14, { align: 'center' });
    pdf.setFontSize(8);
    pdf.setTextColor(...textMuted);
    pdf.text(cleanText(t('astroChart.moonSign') || 'Mondzeichen'), margin + colWidth + colWidth / 2, signBoxY + 20, { align: 'center' });
  }

  // Rising Sign (if available)
  if (risingZodiac) {
    const risingColor = ELEMENT_PDF_COLORS[risingZodiac.element];
    drawEmoji(pdf, risingZodiac.symbol, margin + 2 * colWidth + colWidth / 2 - 4, signBoxY + 5, 8);
    pdf.setFontSize(11);
    pdf.setTextColor(...textLight);
    pdf.text(t(`zodiac.${risingZodiac.key}`), margin + 2 * colWidth + colWidth / 2, signBoxY + 14, { align: 'center' });
    pdf.setFontSize(8);
    pdf.setTextColor(...textMuted);
    pdf.text(cleanText(t('astroChart.risingSign') || 'Aszendent'), margin + 2 * colWidth + colWidth / 2, signBoxY + 20, { align: 'center' });
  }

  yPos += risingZodiac ? 55 : 45;

  // ============ Element Balance Section ============
  drawSectionHeader(t('astroChart.elementBalance') || 'Elementare Balance', '⚖️', goldColor);

  // Calculate element weights
  const elements: ZodiacElement[] = ['fire', 'earth', 'air', 'water'];
  const elementWeights: Record<ZodiacElement, number> = { fire: 0, earth: 0, air: 0, water: 0 };

  if (sunZodiac) elementWeights[sunZodiac.element] += 50;
  if (moonZodiac) elementWeights[moonZodiac.element] += 35;
  if (risingZodiac) elementWeights[risingZodiac.element] += 15;

  const totalWeight = Object.values(elementWeights).reduce((a, b) => a + b, 0);

  // Element emoji mapping
  const elementEmojis: Record<ZodiacElement, string> = {
    fire: '🔥',
    earth: '🌍',
    air: '💨',
    water: '💧',
  };

  // Draw element bars
  const barHeight = 8;
  const barWidth = contentWidth - 50;

  elements.forEach((element) => {
    const percentage = totalWeight > 0 ? Math.round((elementWeights[element] / totalWeight) * 100) : 0;

    // Element emoji
    drawEmoji(pdf, elementEmojis[element], margin, yPos + 5, 4);

    // Label
    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.text(cleanText(t(`element.${element}`) || element), margin + 6, yPos + 5);

    // Background bar
    pdf.setFillColor(60, 55, 75);
    pdf.roundedRect(margin + 30, yPos, barWidth, barHeight, 2, 2, 'F');

    // Filled bar
    if (percentage > 0) {
      const fillWidth = (barWidth * percentage) / 100;
      pdf.setFillColor(...ELEMENT_PDF_COLORS[element]);
      pdf.roundedRect(margin + 30, yPos, fillWidth, barHeight, 2, 2, 'F');
    }

    // Percentage
    pdf.setFontSize(9);
    pdf.setTextColor(...textMuted);
    pdf.text(`${percentage}%`, margin + 30 + barWidth + 3, yPos + 6);

    yPos += 12;
  });

  yPos += 8;

  // ============ Personality Analysis Section ============
  if (analysis.personalityAnalysis) {
    drawSectionHeader(t('astroChart.personality') || 'Persoenlichkeitsprofil', '✨', violetColor);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);

    const personalityLines = wrapText(analysis.personalityAnalysis, contentWidth - 10, 10);

    personalityLines.forEach((line) => {
      checkPageBreak(6);
      pdf.text(line, margin + 5, yPos);
      yPos += 5;
    });

    yPos += 10;
  }

  // ============ Strengths Section ============
  if (analysis.strengths && analysis.strengths.length > 0) {
    drawSectionHeader(t('astroChart.strengths') || 'Deine Staerken', '💪', emeraldColor);

    analysis.strengths.forEach((strength: AstroChartStrength, index: number) => {
      checkPageBreak(20);

      // Strength title
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(...emeraldColor);
      pdf.text(`${index + 1}. ${cleanText(strength.title)}`, margin + 5, yPos);
      yPos += 6;

      // Strength description
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(...textLight);
      const descLines = wrapText(strength.description, contentWidth - 15, 9);
      descLines.forEach((line) => {
        checkPageBreak(5);
        pdf.text(line, margin + 10, yPos);
        yPos += 4.5;
      });

      yPos += 5;
    });

    yPos += 5;
  }

  // ============ Weaknesses/Shadows Section ============
  if (analysis.weaknesses && analysis.weaknesses.length > 0) {
    drawSectionHeader(t('astroChart.shadows') || 'Deine Schattenseiten', '🌙', amberColor);

    analysis.weaknesses.forEach((weakness: AstroChartWeakness, index: number) => {
      checkPageBreak(30);

      // Weakness title
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(...amberColor);
      pdf.text(`${index + 1}. ${cleanText(weakness.title)}`, margin + 5, yPos);
      yPos += 6;

      // Weakness description
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(...textLight);
      const descLines = wrapText(weakness.description, contentWidth - 15, 9);
      descLines.forEach((line) => {
        checkPageBreak(5);
        pdf.text(line, margin + 10, yPos);
        yPos += 4.5;
      });

      // Growth tip
      if (weakness.growth) {
        yPos += 3;
        const growthLabel = cleanText(t('astroChart.growthTip') || 'Wachstumstipp:');
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...emeraldColor);
        drawEmoji(pdf, '🌱', margin + 10, yPos, 3);
        pdf.text(growthLabel, margin + 15, yPos);
        yPos += 4;
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(...textMuted);
        const growthLines = wrapText(weakness.growth, contentWidth - 20, 8);
        growthLines.forEach((line) => {
          checkPageBreak(4);
          pdf.text(line, margin + 15, yPos);
          yPos += 4;
        });
      }

      yPos += 6;
    });

    yPos += 5;
  }

  // ============ Relationship Insights Section ============
  if (analysis.relationshipInsights) {
    checkPageBreak(40);
    const roseColor = [244, 63, 94] as [number, number, number];
    drawSectionHeader(t('astroChart.relationships') || 'Beziehungsprofil', '❤️', roseColor);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);

    const relationshipLines = wrapText(analysis.relationshipInsights, contentWidth - 10, 10);

    relationshipLines.forEach((line) => {
      checkPageBreak(6);
      pdf.text(line, margin + 5, yPos);
      yPos += 5;
    });

    yPos += 10;
  }

  // ============ Career Guidance Section ============
  if (analysis.careerGuidance) {
    checkPageBreak(40);
    const blueColor = [59, 130, 246] as [number, number, number];
    drawSectionHeader(t('astroChart.career') || 'Beruf & Lebensweg', '💼', blueColor);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);

    const careerLines = wrapText(analysis.careerGuidance, contentWidth - 10, 10);

    careerLines.forEach((line) => {
      checkPageBreak(6);
      pdf.text(line, margin + 5, yPos);
      yPos += 5;
    });

    yPos += 10;
  }

  // ============ Footer ============
  checkPageBreak(25);
  yPos = pageHeight - 25;

  pdf.setDrawColor(...goldColor);
  pdf.setLineWidth(0.3);
  pdf.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 8;

  pdf.setFontSize(8);
  pdf.setTextColor(...textMuted);
  pdf.text(cleanText(t('astroChart.pdfDisclaimer') || 'Diese Analyse dient der Selbstreflexion und Unterhaltung.'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 5;
  pdf.setTextColor(...goldColor);
  pdf.text('www.4mytarot.com', pageWidth / 2, yPos, { align: 'center' });

  // Save PDF
  const fileName = pdfFileName(language, 'astroChart', t(`zodiac.${sunSign}`), t(`zodiac.${moonSign}`), new Date().toISOString().split('T')[0]);
  pdf.save(fileName);
}
