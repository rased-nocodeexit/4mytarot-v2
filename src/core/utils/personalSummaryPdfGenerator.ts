import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { drawEmojiText, pdfFileName } from '@core/utils/pdfUtils';

interface SynthesisData {
  narrative: string;
  focusPoints: string[];
  reflectionQuestion: string | null;
}

interface RecentCard {
  cardId: number;
  name: string;
  count: number;
}

interface PersonalSummaryData {
  dailyTheme: string | null;
  dominantSuit: string | null;
  totalReadings: number;
  sunSign: string | null;
  moonSign: string | null;
  recentCards: RecentCard[];
  suitBreakdown: Record<string, number> | null;
  personalityAnalysis: string | null;
  strengths: string[] | null;
  synthesis: SynthesisData | null;
}

interface PersonalSummaryPdfOptions {
  data: PersonalSummaryData;
  language: string;
  t: (key: string) => string;
  getSuitName: (suit: string) => string;
}

export async function generatePersonalSummaryPdf(options: PersonalSummaryPdfOptions): Promise<void> {
  const { data, language, t, getSuitName } = options;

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
  const cyanColor = [6, 182, 212] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];
  const cardBg = [40, 35, 55] as [number, number, number];

  // Background
  pdf.setFillColor(...darkBg);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Date
  const today = new Date();
  const dateStr = today.toLocaleDateString(language === 'de' ? 'de-DE' : language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.text(dateStr, pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Title
  pdf.setFontSize(20);
  pdf.setTextColor(...textLight);
  pdf.text(t('dashboard.personalSummary.title'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 8;

  // Subtitle
  pdf.setFontSize(11);
  pdf.setTextColor(...goldColor);
  drawEmojiText(pdf, '✨', t('dashboard.personalSummary.subtitle'), pageWidth / 2, yPos, 4, 1.5, { align: 'center' });
  yPos += 15;

  // Quick Overview Section
  const overviewBoxHeight = 40;
  pdf.setFillColor(...cardBg);
  pdf.roundedRect(margin, yPos, contentWidth, overviewBoxHeight, 4, 4, 'F');
  pdf.setFillColor(...goldColor);
  pdf.rect(margin, yPos, 4, overviewBoxHeight, 'F');

  let innerY = yPos + 10;

  // Astro Profile
  if (data.sunSign || data.moonSign) {
    pdf.setFontSize(10);
    pdf.setTextColor(...textMuted);
    pdf.text(t('dashboard.personalSummary.astroProfile'), margin + 12, innerY);
    innerY += 7;

    pdf.setFontSize(11);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    let astroText = '';
    if (data.sunSign) {
      astroText += t(`zodiac.${data.sunSign}`);
    }
    if (data.moonSign) {
      astroText += (astroText ? '   •   ' : '') + t(`zodiac.${data.moonSign}`);
    }
    pdf.text(astroText, margin + 12, innerY);
    innerY += 10;
  }

  // Dominant Energy & Readings Count
  if (data.dominantSuit) {
    pdf.setFontSize(10);
    pdf.setTextColor(...goldColor);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${t('dashboard.personalSummary.dominantEnergy')}: ${getSuitName(data.dominantSuit)}`, margin + 12, innerY);

    pdf.setTextColor(...textMuted);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`  (${data.totalReadings} ${t('dashboard.savedReadingsCount')})`, margin + 12 + pdf.getTextWidth(`${t('dashboard.personalSummary.dominantEnergy')}: ${getSuitName(data.dominantSuit)}`), innerY);
  }

  yPos += overviewBoxHeight + 10;

  // Today's Theme
  if (data.dailyTheme) {
    pdf.setFillColor(...cardBg);
    const themeLines = pdf.splitTextToSize(data.dailyTheme, contentWidth - 24);
    const themeBoxHeight = 20 + themeLines.length * 5;
    pdf.roundedRect(margin, yPos, contentWidth, themeBoxHeight, 4, 4, 'F');
    pdf.setFillColor(...cyanColor);
    pdf.rect(margin, yPos, 4, themeBoxHeight, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(...cyanColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '☀️', t('dashboard.personalSummary.todayTheme'), margin + 12, yPos + 10, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    pdf.text(themeLines, margin + 12, yPos + 18);

    yPos += themeBoxHeight + 10;
  }

  // Tarot Insights Section
  if (data.recentCards && data.recentCards.length > 0) {
    pdf.setFillColor(...cardBg);
    const tarotBoxHeight = 50;
    pdf.roundedRect(margin, yPos, contentWidth, tarotBoxHeight, 4, 4, 'F');
    pdf.setFillColor(...goldColor);
    pdf.rect(margin, yPos, 4, tarotBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(...goldColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🃏', t('dashboard.personalSummary.tarotInsights'), margin + 12, yPos + 12, 4);

    // Frequent Cards
    pdf.setFontSize(9);
    pdf.setTextColor(...textMuted);
    pdf.setFont('helvetica', 'normal');
    pdf.text(t('dashboard.personalSummary.frequentCards'), margin + 12, yPos + 22);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    const cardsList = data.recentCards.slice(0, 5).map(c => `${c.name} (${c.count}×)`).join('  •  ');
    const cardsLines = pdf.splitTextToSize(cardsList, contentWidth - 24);
    pdf.text(cardsLines.slice(0, 2), margin + 12, yPos + 30);

    // Suit Distribution
    if (data.suitBreakdown && Object.keys(data.suitBreakdown).length > 0) {
      pdf.setFontSize(9);
      pdf.setTextColor(...textMuted);
      pdf.text(t('dashboard.personalSummary.suitDistribution'), margin + 12, yPos + 42);

      const suitsList = Object.entries(data.suitBreakdown)
        .filter(([_, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([suit, count]) => `${getSuitName(suit)}: ${count}`)
        .join('  •  ');
      pdf.setTextColor(...textLight);
      pdf.text(suitsList, margin + 80, yPos + 42);
    }

    yPos += tarotBoxHeight + 10;
  }

  // Astro Insights Section
  if (data.personalityAnalysis) {
    pdf.setFillColor(...cardBg);
    const analysisLines = pdf.splitTextToSize(data.personalityAnalysis, contentWidth - 24);
    const astroBoxHeight = 35 + Math.min(analysisLines.length, 4) * 5;
    pdf.roundedRect(margin, yPos, contentWidth, astroBoxHeight, 4, 4, 'F');
    pdf.setFillColor(...violetColor);
    pdf.rect(margin, yPos, 4, astroBoxHeight, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(...violetColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '⭐', t('dashboard.personalSummary.astroInsights'), margin + 12, yPos + 12, 4);

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    pdf.text(analysisLines.slice(0, 4), margin + 12, yPos + 22);

    // Strengths
    if (data.strengths && data.strengths.length > 0) {
      pdf.setFontSize(9);
      pdf.setTextColor(...violetColor);
      const strengthsText = `${t('astroChart.strengths')}: ${data.strengths.slice(0, 3).join(', ')}`;
      pdf.text(strengthsText, margin + 12, yPos + astroBoxHeight - 8);
    }

    yPos += astroBoxHeight + 10;
  }

  // AI Synthesis Section (Main Content)
  if (data.synthesis) {
    // Check if we need a new page
    if (yPos > pageHeight - 100) {
      pdf.addPage();
      pdf.setFillColor(...darkBg);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      yPos = margin;
    }

    // Synthesis Header
    pdf.setFontSize(14);
    pdf.setTextColor(...goldColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '💡', t('dashboard.personalSummary.synthesisTitle'), pageWidth / 2, yPos, 4, 1.5, { align: 'center' });
    yPos += 12;

    // Narrative
    pdf.setFillColor(45, 40, 60);
    const narrativeLines = pdf.splitTextToSize(data.synthesis.narrative, contentWidth - 24);
    const narrativeBoxHeight = 15 + narrativeLines.length * 5;
    pdf.roundedRect(margin, yPos, contentWidth, narrativeBoxHeight, 4, 4, 'F');

    // Golden gradient border effect
    pdf.setDrawColor(...goldColor);
    pdf.setLineWidth(1);
    pdf.roundedRect(margin, yPos, contentWidth, narrativeBoxHeight, 4, 4, 'S');

    pdf.setFontSize(10);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    pdf.text(narrativeLines, margin + 12, yPos + 10);

    yPos += narrativeBoxHeight + 12;

    // Focus Points
    if (data.synthesis.focusPoints.length > 0) {
      pdf.setFontSize(11);
      pdf.setTextColor(...goldColor);
      pdf.setFont('helvetica', 'bold');
      drawEmojiText(pdf, '⭐', t('dashboard.personalSummary.focusPoints'), margin, yPos, 4);
      yPos += 8;

      data.synthesis.focusPoints.forEach((point, i) => {
        pdf.setFontSize(10);
        pdf.setTextColor(...goldColor);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${i + 1}.`, margin + 5, yPos);

        pdf.setTextColor(...textLight);
        pdf.setFont('helvetica', 'normal');
        const pointLines = pdf.splitTextToSize(point, contentWidth - 15);
        pdf.text(pointLines.slice(0, 2), margin + 12, yPos);
        yPos += pointLines.length * 5 + 4;
      });

      yPos += 5;
    }

    // Reflection Question
    if (data.synthesis.reflectionQuestion) {
      pdf.setFillColor(60, 45, 75);
      const questionLines = pdf.splitTextToSize(data.synthesis.reflectionQuestion, contentWidth - 30);
      const questionBoxHeight = 15 + questionLines.length * 5;
      pdf.roundedRect(margin, yPos, contentWidth, questionBoxHeight, 4, 4, 'F');
      pdf.setFillColor(...violetColor);
      pdf.rect(margin, yPos, 4, questionBoxHeight, 'F');

      pdf.setFontSize(10);
      pdf.setTextColor(...violetColor);
      pdf.text('?', margin + 10, yPos + 10);

      pdf.setTextColor(...textLight);
      pdf.setFont('helvetica', 'italic');
      pdf.text(questionLines, margin + 20, yPos + 10);

      yPos += questionBoxHeight + 10;
    }
  }

  // Decorative divider
  pdf.setDrawColor(...goldColor);
  pdf.setLineWidth(0.3);
  pdf.line(margin + 30, yPos, pageWidth - margin - 30, yPos);
  yPos += 10;

  // Inspirational closing
  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'italic');
  const closingText = t('dashboard.personalSummary.pdfClosing') || 'Nutze diese Erkenntnisse für deinen persönlichen Weg.';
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
  const fileDate = today.toISOString().split('T')[0];
  const filename = pdfFileName(language, 'personalSummary', fileDate);

  // Save PDF
  pdf.save(filename);
}
