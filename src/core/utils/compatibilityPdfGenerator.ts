import jsPDF from 'jspdf';
import { drawEmojiText } from '@core/utils/pdfUtils';
import { ZodiacSignKey } from '@core/utils/moonCalculator';
import { getZodiacSign, getElementColor } from '@core/data/zodiacSigns';
import { getChineseZodiacSign } from '@core/data/chineseZodiacSigns';
import { CompatibilityDetail } from '@core/data/zodiacCompatibility';
import { ChineseCompatibilityDetail } from '@core/data/chineseZodiacCompatibility';

interface PersonInfo {
  name: string;
  birthDate: string;
  birthTime?: string;
  sunSign: string;
  moonSign?: ZodiacSignKey | null;
  moonIsExact?: boolean;
  chineseSign: string;
}

interface CompatibilityPdfOptions {
  person1: PersonInfo;
  person2: PersonInfo;
  westernCompat: CompatibilityDetail;
  moonCompat?: CompatibilityDetail | null;
  chineseCompat: ChineseCompatibilityDetail;
  combinedScore: number;
  isPremium: boolean;
  t: (key: string) => string;
  language: string;
}

export async function generateCompatibilityPdf(options: CompatibilityPdfOptions): Promise<void> {
  const {
    person1,
    person2,
    westernCompat,
    moonCompat,
    chineseCompat,
    combinedScore,
    isPremium,
    t,
    language,
  } = options;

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
  const roseColor = [244, 63, 94] as [number, number, number];
  const amberColor = [245, 158, 11] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];
  const emeraldColor = [16, 185, 129] as [number, number, number];
  const skyColor = [14, 165, 233] as [number, number, number];

  // Helper function to add new page if needed
  const checkPageBreak = (requiredHeight: number) => {
    if (yPos + requiredHeight > pageHeight - margin) {
      pdf.addPage();
      yPos = margin;
      addBackground();
      return true;
    }
    return false;
  };

  // Background for all pages
  const addBackground = () => {
    pdf.setFillColor(...darkBg);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  };

  // Get score color helper
  const getScoreColorRgb = (score: number): [number, number, number] => {
    if (score >= 80) return emeraldColor;
    if (score >= 65) return skyColor;
    if (score >= 50) return amberColor;
    return roseColor;
  };

  // Get zodiac data
  const zodiac1Sun = getZodiacSign(person1.sunSign);
  const zodiac2Sun = getZodiacSign(person2.sunSign);
  const zodiac1Moon = person1.moonSign ? getZodiacSign(person1.moonSign) : null;
  const zodiac2Moon = person2.moonSign ? getZodiacSign(person2.moonSign) : null;
  const chinese1 = getChineseZodiacSign(person1.chineseSign);
  const chinese2 = getChineseZodiacSign(person2.chineseSign);

  addBackground();

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Date
  const dateStr = new Date().toLocaleDateString(language === 'de' ? 'de-DE' : language === 'en' ? 'en-US' : language, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  pdf.text(dateStr, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Title
  pdf.setFontSize(20);
  pdf.setTextColor(...textLight);
  const titleText = t('combinedCompatibility.pdfTitle') || 'Ost-West Kompatibilitätsanalyse';
  pdf.text(titleText, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Partner Names with symbols
  const person1Name = person1.name || t('combinedCompatibility.person1') || 'Person 1';
  const person2Name = person2.name || t('combinedCompatibility.person2') || 'Person 2';

  pdf.setFontSize(14);
  pdf.setTextColor(...goldColor);
  pdf.text(`${zodiac1Sun?.symbol || '☉'} ${person1Name}  ❤️  ${zodiac2Sun?.symbol || '☉'} ${person2Name}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Combined Score Box
  pdf.setFillColor(50, 45, 65);
  pdf.roundedRect(margin, yPos, contentWidth, 35, 4, 4, 'F');

  // Score circle
  const scoreColor = getScoreColorRgb(combinedScore);
  pdf.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  pdf.circle(pageWidth / 2, yPos + 17, 14, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.setTextColor(255, 255, 255);
  pdf.text(`${combinedScore}%`, pageWidth / 2, yPos + 20, { align: 'center' });

  pdf.setFontSize(10);
  pdf.setTextColor(...textMuted);
  const overallText = t('combinedCompatibility.overallScore') || 'Gesamtkompatibilität';
  pdf.text(overallText, pageWidth / 2, yPos + 32, { align: 'center' });
  yPos += 45;

  // Person Details Section
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- v1 code kept verbatim
  const drawPersonBox = (person: PersonInfo, zodiacSun: any, chinese: any, xPos: number, width: number) => {
    pdf.setFillColor(40, 35, 55);
    pdf.roundedRect(xPos, yPos, width, 50, 3, 3, 'F');

    const name = person.name || t('combinedCompatibility.person1') || 'Person';
    pdf.setFontSize(11);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'bold');
    pdf.text(name, xPos + 5, yPos + 10);

    // Sun sign
    pdf.setFontSize(8);
    pdf.setTextColor(...amberColor);
    drawEmojiText(pdf, '☀️', t(`zodiac.${person.sunSign}`) || person.sunSign, xPos + 5, yPos + 22, 3);

    // Moon sign (if available)
    if (person.moonSign) {
      pdf.setTextColor(...violetColor);
      drawEmojiText(pdf, '🌙', t(`zodiac.${person.moonSign}`) || person.moonSign, xPos + 5, yPos + 32, 3);
    }

    // Chinese sign
    if (chinese) {
      pdf.setTextColor(...roseColor);
      pdf.text(`${chinese.emoji} ${t(`chineseZodiac.${person.chineseSign}`) || person.chineseSign}`, xPos + 5, yPos + 42);
    }
  };

  const halfWidth = (contentWidth - 10) / 2;
  drawPersonBox(person1, zodiac1Sun, chinese1, margin, halfWidth);
  drawPersonBox(person2, zodiac2Sun, chinese2, margin + halfWidth + 10, halfWidth);
  yPos += 60;

  // Score Sections
  const drawScoreSection = (title: string, icon: string, scores: Record<string, number>, bgColor: [number, number, number], accentColor: [number, number, number], categories: string[]) => {
    checkPageBreak(55);

    // Accent bar
    pdf.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
    pdf.rect(margin, yPos, 3, 50, 'F');

    // Background
    pdf.setFillColor(40, 35, 55);
    pdf.roundedRect(margin + 3, yPos, contentWidth - 3, 50, 3, 3, 'F');

    // Title
    pdf.setFontSize(12);
    pdf.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${icon} ${title}`, margin + 10, yPos + 12);

    // Overall score
    const overallScore = scores.overall || 0;
    pdf.setFontSize(16);
    const scoreCol = getScoreColorRgb(overallScore);
    pdf.setTextColor(scoreCol[0], scoreCol[1], scoreCol[2]);
    pdf.text(`${overallScore}%`, margin + contentWidth - 15, yPos + 12, { align: 'right' });

    // Category bars
    const barStartX = margin + 10;
    const barWidth = contentWidth - 25;
    let barY = yPos + 22;

    categories.forEach((category, index) => {
      const score = scores[category] || 0;
      // Score labels are defined as `<ns>.compatibility.score.<category>`. These keys were
      // missing the `.score.` segment, and t() returns the key itself on a miss — so the PDF
      // printed literal "zodiac.compatibility.love" instead of the translated label.
      const labelKey = category === 'love' ? 'zodiac.compatibility.score.love' :
        category === 'communication' ? 'zodiac.compatibility.score.communication' :
          category === 'trust' ? 'zodiac.compatibility.score.trust' :
            category === 'values' ? 'zodiac.compatibility.score.values' :
              category === 'friendship' ? 'chineseZodiac.compatibility.score.friendship' :
                category === 'business' ? 'chineseZodiac.compatibility.score.business' :
                  null;
      const label = labelKey ? t(labelKey) : category;

      pdf.setFontSize(7);
      pdf.setTextColor(...textMuted);
      pdf.text(label, barStartX, barY);

      pdf.setFontSize(7);
      const catScoreColor = getScoreColorRgb(score);
      pdf.setTextColor(catScoreColor[0], catScoreColor[1], catScoreColor[2]);
      pdf.text(`${score}%`, barStartX + barWidth, barY, { align: 'right' });

      // Progress bar background
      pdf.setFillColor(60, 55, 75);
      pdf.roundedRect(barStartX, barY + 2, barWidth, 3, 1, 1, 'F');

      // Progress bar fill
      pdf.setFillColor(catScoreColor[0], catScoreColor[1], catScoreColor[2]);
      pdf.roundedRect(barStartX, barY + 2, (barWidth * score) / 100, 3, 1, 1, 'F');

      barY += 9;
    });

    yPos += 55;
  };

  // Western Sun Sign Compatibility
  const westernTitle = t('combinedCompatibility.westernSun') || 'Westliche Astrologie (Sonnenzeichen)';
  drawScoreSection(
    westernTitle,
    '☀️',
    westernCompat.scores as unknown as Record<string, number>,
    [40, 35, 55],
    amberColor,
    ['love', 'communication', 'trust', 'values']
  );

  // Moon Sign Compatibility (if available)
  if (moonCompat && person1.moonSign && person2.moonSign) {
    const moonTitle = t('combinedCompatibility.moonSigns') || 'Mondzeichen-Harmonie';
    drawScoreSection(
      moonTitle,
      '🌙',
      moonCompat.scores as unknown as Record<string, number>,
      [40, 35, 55],
      violetColor,
      ['love', 'communication', 'trust', 'values']
    );
  }

  // Chinese Zodiac Compatibility
  const chineseTitle = t('combinedCompatibility.chineseZodiac') || 'Chinesische Astrologie';
  drawScoreSection(
    chineseTitle,
    '🐲',
    chineseCompat.scores as unknown as Record<string, number>,
    [40, 35, 55],
    roseColor,
    ['love', 'friendship', 'business', 'communication']
  );

  // Premium Insights Section
  if (isPremium) {
    checkPageBreak(50);

    pdf.setFillColor(50, 40, 70);
    pdf.roundedRect(margin, yPos, contentWidth, 45, 4, 4, 'F');

    // Gold accent
    pdf.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
    pdf.rect(margin, yPos, contentWidth, 4, 'F');

    pdf.setFontSize(12);
    pdf.setTextColor(...goldColor);
    pdf.setFont('helvetica', 'bold');
    const premiumTitle = t('combinedCompatibility.premiumInsights') || 'Premium Synthese';
    drawEmojiText(pdf, '👑', premiumTitle, margin + 8, yPos + 14, 4);

    // Dynamics description
    pdf.setFontSize(9);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');

    const dynamicsKey = `zodiac.compatibility.dynamics.${westernCompat.dynamics}`;
    const dynamicsText = t(dynamicsKey) || 'Harmonische Verbindung';
    const dynamicsLines = pdf.splitTextToSize(dynamicsText, contentWidth - 16);
    pdf.text(dynamicsLines.slice(0, 2), margin + 8, yPos + 24);

    // Strengths & Challenges
    const halfW = (contentWidth - 20) / 2;

    pdf.setFontSize(8);
    pdf.setTextColor(...emeraldColor);
    pdf.setFont('helvetica', 'bold');
    const strengthsTitle = t('combinedCompatibility.strengths') || 'Stärken';
    drawEmojiText(pdf, '⚡', strengthsTitle, margin + 8, yPos + 35, 3.5);

    pdf.setTextColor(...amberColor);
    const challengesTitle = t('combinedCompatibility.challenges') || 'Herausforderungen';
    drawEmojiText(pdf, '⚠️', challengesTitle, margin + 12 + halfW, yPos + 35, 3.5);

    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...textMuted);

    const strengthKey = `combinedCompatibility.strength.${westernCompat.dynamics}`;
    const strengthText = t(strengthKey) || 'Natürliche Harmonie';
    const strengthLines = pdf.splitTextToSize(strengthText, halfW - 5);
    pdf.text(strengthLines.slice(0, 1), margin + 8, yPos + 42);

    const challengeKey = `combinedCompatibility.challenge.${chineseCompat.dynamics}`;
    const challengeText = t(challengeKey) || 'Gegensätzliche Energien';
    const challengeLines = pdf.splitTextToSize(challengeText, halfW - 5);
    pdf.text(challengeLines.slice(0, 1), margin + 12 + halfW, yPos + 42);

    yPos += 55;
  }

  // Footer
  checkPageBreak(25);
  yPos = pageHeight - 25;

  pdf.setFillColor(40, 35, 55);
  pdf.rect(0, yPos - 5, pageWidth, 30, 'F');

  pdf.setFontSize(8);
  pdf.setTextColor(...textMuted);
  const footerNote = t('combinedCompatibility.pdfFooter') || 'Diese Analyse dient zur Unterhaltung und ersetzt keine professionelle Beratung.';
  pdf.text(footerNote, pageWidth / 2, yPos + 5, { align: 'center' });

  pdf.setFontSize(10);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos + 15, { align: 'center' });

  // Download PDF
  const person1NameClean = (person1.name || 'Person1').replace(/[^a-zA-Z0-9äöüÄÖÜß]/g, '_');
  const person2NameClean = (person2.name || 'Person2').replace(/[^a-zA-Z0-9äöüÄÖÜß]/g, '_');
  const filename = `Kompatibilität_${person1NameClean}_${person2NameClean}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}
