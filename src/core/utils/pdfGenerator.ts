import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { cleanText, drawEmoji, drawEmojiText, pdfDateLocale, pdfFileName } from '@core/utils/pdfUtils';
import { quoteText } from '@core/i18n/quotes';
import { TarotCardData, getLocalizedSuitName } from '@core/data/tarotDeck';
import { TarotCardTranslationResolved } from '@core/data/tarotTranslations';
import { cardImages } from '@core/data/tarotCardImages';
import type { DynamicPremiumContent } from '@core/utils/dynamicPremiumContent';
import { getChineseZodiacByYear, getChineseElementColor, type ChineseElement } from '@core/data/chineseZodiacSigns';
import { ZODIAC_SIGNS, type ZodiacElement } from '@core/data/zodiacSigns';
import { getZodiacSignFromDate } from '@core/utils/zodiacCalculator';

interface DrawnCard {
  card: TarotCardData;
  position: string;
  isRevealed: boolean;
  isReversed?: boolean;
}

import { SuitDistribution, SuitEnergyType } from '@core/utils/cardEnergyAnalysis';

// Map Western elements to Chinese elements
const WESTERN_TO_CHINESE_ELEMENT: Record<ZodiacElement, ChineseElement> = {
  fire: 'fire',
  earth: 'earth',
  air: 'metal',
  water: 'water',
};

// East-West element harmony types
type EastWestHarmony = 'identical' | 'productive' | 'neutral' | 'conflicting';

// Chinese element cycle
const ELEMENT_SYNERGY: Record<ChineseElement, { supports: ChineseElement; weakens: ChineseElement }> = {
  wood: { supports: 'fire', weakens: 'earth' },
  fire: { supports: 'earth', weakens: 'metal' },
  earth: { supports: 'metal', weakens: 'water' },
  metal: { supports: 'water', weakens: 'wood' },
  water: { supports: 'wood', weakens: 'fire' },
};

function getEastWestHarmony(westernElement: ZodiacElement, chineseElement: ChineseElement): EastWestHarmony {
  const mappedWestern = WESTERN_TO_CHINESE_ELEMENT[westernElement];

  if (mappedWestern === chineseElement) {
    return 'identical';
  }

  if (ELEMENT_SYNERGY[mappedWestern]?.supports === chineseElement ||
    ELEMENT_SYNERGY[chineseElement]?.supports === mappedWestern) {
    return 'productive';
  }

  if (ELEMENT_SYNERGY[mappedWestern]?.weakens === chineseElement ||
    ELEMENT_SYNERGY[chineseElement]?.weakens === mappedWestern) {
    return 'conflicting';
  }

  return 'neutral';
}

interface PdfGeneratorOptions {
  cards: DrawnCard[];
  question: string;
  topic: string;
  subtopic: string;
  zodiac: string | null;
  zodiacSignKey: string | null; // For zodiac-specific impulse
  moonSign: string | null;
  birthDate: string | null; // For Chinese zodiac calculation
  layoutType: "basic" | "loveCross" | "celticCross" | "celticCross10" | "decisionMirror";
  language: string;
  cardTranslations: Record<string, TarotCardTranslationResolved>;
  getPositionLabel: (pos: string) => string;
  t: (key: string) => string;
  closingImpulseText?: string; // Dynamic themed impulse text
  cardEnergyType?: 'positive' | 'challenging'; // Energy type for coloring
  cardEnergyImpulseText?: string; // Energy-based impulse text
  suitEnergyType?: SuitEnergyType; // Dominant suit energy
  suitEnergyImpulseText?: string; // Suit-based impulse text
  suitDistribution?: SuitDistribution; // Distribution of suits in reading
  /** 3-month perspective and action steps from POST /api/readings/unlock (premium layouts). */
  premiumContent?: DynamicPremiumContent | null;
}

// Check if layout is premium (5-card layouts)
const isPremiumLayout = (layoutType: string): boolean => {
  return layoutType === "loveCross" || layoutType === "celticCross" || layoutType === "celticCross10";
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

// Pre-load all card images
const preloadCardImages = async (cards: DrawnCard[]): Promise<Map<number, string>> => {
  const imageMap = new Map<number, string>();

  await Promise.all(
    cards.map(async (drawnCard) => {
      const cardImageSrc = cardImages[drawnCard.card.id];
      if (cardImageSrc) {
        const base64 = await loadImageAsBase64(cardImageSrc);
        if (base64) {
          imageMap.set(drawnCard.card.id, base64);
        }
      }
    })
  );

  return imageMap;
};

export async function generateTarotPdf(options: PdfGeneratorOptions): Promise<void> {
  const {
    cards,
    question,
    topic,
    subtopic,
    zodiac,
    zodiacSignKey,
    moonSign,
    birthDate,
    layoutType,
    language,
    cardTranslations,
    getPositionLabel,
    t,
    closingImpulseText,
    cardEnergyType,
    cardEnergyImpulseText,
    suitEnergyType,
    suitEnergyImpulseText,
    suitDistribution,
  } = options;

  // Pre-load card images
  const cardImageMap = await preloadCardImages(cards);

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

  // Card image dimensions
  const cardImgWidth = 28;
  const cardImgHeight = 42;

  // Colors
  const goldColor = [212, 175, 55] as [number, number, number];
  const violetColor = [138, 43, 226] as [number, number, number];
  const darkBg = [26, 22, 37] as [number, number, number];
  const textLight = [245, 245, 245] as [number, number, number];
  const textMuted = [156, 163, 175] as [number, number, number];

  // Helper function to add new page if needed
  const checkPageBreak = (requiredHeight: number) => {
    if (yPos + requiredHeight > pageHeight - margin) {
      pdf.addPage();
      yPos = margin;
      return true;
    }
    return false;
  };

  // Background color for all pages
  const addBackground = () => {
    pdf.setFillColor(...darkBg);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  };

  addBackground();

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(...goldColor);
  pdf.text('4mytarot.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Date
  const dateStr = new Date().toLocaleDateString(pdfDateLocale(language), {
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
  pdf.text(t('legung.result.title'), pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Topic & Subtopic
  pdf.setFontSize(12);
  pdf.setTextColor(...goldColor);
  pdf.text(`${topic} – ${subtopic}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  // Astrological info
  if (zodiac || moonSign) {
    pdf.setFontSize(10);
    pdf.setTextColor(...textMuted);
    let astroText = '';
    const astroY = yPos;
    if (zodiac) {
      astroText += zodiac;
    }
    if (moonSign) {
      astroText += (astroText ? '  |  ' : '') + moonSign;
    }
    pdf.text(astroText, pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;
  }

  // Astrological Profile Section (if zodiac is available)
  if (zodiac) {
    yPos += 5;

    // Get zodiac key from translated name using language-specific logic
    const getZodiacKey = (): string | null => {
      const zodiacKeys = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
      for (const key of zodiacKeys) {
        if (t(`zodiac.${key}`) === zodiac) {
          return key;
        }
      }
      return null;
    };

    const zodiacKey = getZodiacKey();

    if (zodiacKey) {
      // Determine topic-specific context
      let contextLabel = t('zodiacContext.characterLabel');
      let contextText = t(`zodiacProfile.${zodiacKey}.character`);

      if (topic.includes('Liebe') || topic.includes('Love') || topic.includes('Amor') || topic.includes('Amore') || topic.includes('Amour') || topic.includes('Aşk')) {
        contextLabel = t('zodiacContext.topicLabel');
        contextText = t(`zodiacProfile.${zodiacKey}.love`);
      } else if (topic.includes('Beruf') || topic.includes('Career') || topic.includes('Carrera') || topic.includes('Carriera') || topic.includes('Carrière') || topic.includes('Kariyer')) {
        contextLabel = t('zodiacContext.topicLabel');
        contextText = t(`zodiacProfile.${zodiacKey}.career`);
      }

      const decisionStyle = t(`zodiacProfile.${zodiacKey}.decision`);

      // Draw astrological profile box
      pdf.setFillColor(50, 45, 65);
      pdf.roundedRect(margin, yPos, contentWidth, 35, 3, 3, 'F');

      // Gold accent line
      pdf.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
      pdf.rect(margin, yPos, 3, 35, 'F');

      pdf.setFontSize(10);
      pdf.setTextColor(...goldColor);
      pdf.setFont('helvetica', 'bold');
      drawEmojiText(pdf, '☀️', cleanText(t('zodiacContext.title')), margin + 8, yPos + 8, 3.5);

      // Two columns for profile info
      const colWidth = (contentWidth - 20) / 2;

      // Left column - topic context
      pdf.setFontSize(7);
      pdf.setTextColor(...goldColor);
      pdf.text(contextLabel, margin + 8, yPos + 16);
      pdf.setFontSize(6);
      pdf.setTextColor(...textLight);
      pdf.setFont('helvetica', 'normal');
      const contextLines = pdf.splitTextToSize(contextText, colWidth - 5);
      pdf.text(contextLines.slice(0, 2), margin + 8, yPos + 22);

      // Right column - decision style
      pdf.setFontSize(7);
      pdf.setTextColor(...goldColor);
      pdf.setFont('helvetica', 'bold');
      pdf.text(t('zodiacContext.decisionStyle'), margin + 8 + colWidth, yPos + 16);
      pdf.setFontSize(6);
      pdf.setTextColor(...textLight);
      pdf.setFont('helvetica', 'normal');
      const decisionLines = pdf.splitTextToSize(decisionStyle, colWidth - 5);
      pdf.text(decisionLines.slice(0, 2), margin + 8 + colWidth, yPos + 22);

      yPos += 40;
    }
  }

  // Chinese Zodiac Section (if birthDate is available)
  if (birthDate) {
    const birthDateObj = new Date(birthDate);
    if (!isNaN(birthDateObj.getTime())) {
      const chineseZodiac = getChineseZodiacByYear(birthDateObj.getFullYear());
      const westernZodiacSign = ZODIAC_SIGNS.find(s => s.key === getZodiacSignFromDate(birthDateObj));

      if (chineseZodiac) {
        checkPageBreak(55);
        if (yPos === margin) {
          addBackground();
        }

        yPos += 3;

        // Element colors for Chinese zodiac
        const elementColors: Record<ChineseElement, [number, number, number]> = {
          fire: [239, 68, 68],    // red
          water: [59, 130, 246], // blue
          wood: [34, 197, 94],   // green
          metal: [148, 163, 184], // slate
          earth: [245, 158, 11], // amber
        };

        const chineseColor = elementColors[chineseZodiac.element];
        const chineseBoxHeight = 50;

        // Draw Chinese zodiac box
        pdf.setFillColor(45, 40, 60);
        pdf.roundedRect(margin, yPos, contentWidth, chineseBoxHeight, 3, 3, 'F');

        // Element accent line
        pdf.setFillColor(chineseColor[0], chineseColor[1], chineseColor[2]);
        pdf.rect(margin, yPos, 3, chineseBoxHeight, 'F');

        // Title
        pdf.setFontSize(10);
        pdf.setTextColor(chineseColor[0], chineseColor[1], chineseColor[2]);
        pdf.setFont('helvetica', 'bold');
        drawEmojiText(pdf, chineseZodiac.emoji, cleanText(t('chineseZodiacSection.title')), margin + 8, yPos + 8, 3.5);

        // Yin Yang badge
        pdf.setFontSize(7);
        pdf.setTextColor(...textMuted);
        pdf.text(`${chineseZodiac.yinYang === 'yin' ? 'Yin' : 'Yang'}`, margin + contentWidth - 20, yPos + 8);

        // Sign and element display
        pdf.setFontSize(9);
        pdf.setTextColor(...textLight);
        pdf.setFont('helvetica', 'normal');
        const signText = `${t('chineseZodiacSection.yourSign')}: ${t(`chineseZodiac.${chineseZodiac.key}`)}`;
        const elementText = `${t('chineseZodiacSection.element')}: ${t(`chineseZodiacSection.elements.${chineseZodiac.element}`)}`;
        pdf.text(`${signText}  |  ${elementText}`, margin + 8, yPos + 18);

        // Impulse text
        pdf.setFontSize(7);
        pdf.setTextColor(chineseColor[0], chineseColor[1], chineseColor[2]);
        pdf.setFont('helvetica', 'bold');
        pdf.text(t('chineseZodiacSection.impulseLabel'), margin + 8, yPos + 26);

        pdf.setFontSize(6);
        pdf.setTextColor(...textLight);
        pdf.setFont('helvetica', 'normal');
        const impulseText = t(`legung.result.chineseZodiac.${chineseZodiac.key}`);
        const impulseLines = pdf.splitTextToSize(impulseText, contentWidth - 16);
        pdf.text(impulseLines.slice(0, 2), margin + 8, yPos + 32);

        // East-West Harmony (if western zodiac is also available)
        if (westernZodiacSign) {
          const harmonyType = getEastWestHarmony(westernZodiacSign.element, chineseZodiac.element);
          const harmonyColors: Record<EastWestHarmony, [number, number, number]> = {
            identical: [212, 175, 55],    // gold
            productive: [34, 197, 94],    // emerald
            neutral: [148, 163, 184],     // slate
            conflicting: [244, 63, 94],   // rose
          };
          const harmonyColor = harmonyColors[harmonyType];
          const harmonySymbol = harmonyType === 'identical' ? '=' : harmonyType === 'productive' ? '<->' : harmonyType === 'conflicting' ? 'X' : 'O';

          pdf.setFontSize(7);
          pdf.setTextColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
          pdf.setFont('helvetica', 'bold');
          drawEmojiText(pdf, '🌐', `${cleanText(t('chineseZodiacSection.eastWest.title'))}:`, margin + 8, yPos + 42, 3);

          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(6);
          const harmonyText = `${t(`zodiac.${westernZodiacSign.key}`)} ${harmonySymbol} ${t(`chineseZodiac.${chineseZodiac.key}`)} -> ${t(`chineseZodiacSection.eastWest.types.${harmonyType}`)}`;
          pdf.text(harmonyText, margin + 60, yPos + 42);
        }

        yPos += chineseBoxHeight + 3;
      }
    }
  }

  // Question box
  yPos += 5;
  pdf.setFillColor(40, 35, 55);
  pdf.roundedRect(margin, yPos, contentWidth, 25, 3, 3, 'F');

  pdf.setFontSize(9);
  pdf.setTextColor(...textMuted);
  pdf.text(t('legung.result.yourQuestion') + ':', margin + 5, yPos + 7);

  pdf.setFontSize(11);
  pdf.setTextColor(...textLight);
  const questionLines = pdf.splitTextToSize(quoteText(language, question), contentWidth - 10);
  pdf.text(questionLines, margin + 5, yPos + 15);
  yPos += 30;

  // Cards section
  for (let i = 0; i < cards.length; i++) {
    const drawnCard = cards[i];
    const translationKey = `${drawnCard.card.id}-${drawnCard.position}`;
    const cardTranslation = cardTranslations[translationKey];
    const cardImageBase64 = cardImageMap.get(drawnCard.card.id);
    const isReversed = drawnCard.isReversed || false;

    // Check if we need a new page (card section needs ~55mm with image)
    const cardBoxHeight = 52;
    checkPageBreak(cardBoxHeight + 8);
    if (yPos === margin) {
      addBackground();
    }

    // Card container
    pdf.setFillColor(40, 35, 55);
    pdf.roundedRect(margin, yPos, contentWidth, cardBoxHeight, 3, 3, 'F');

    // Card image (left side)
    const imgX = margin + 4;
    const imgY = yPos + 5;

    if (cardImageBase64) {
      try {
        // Create a temporary canvas to handle rotation for reversed cards
        if (isReversed) {
          const tempCanvas = document.createElement('canvas');
          const tempCtx = tempCanvas.getContext('2d');
          const tempImg = new Image();
          tempImg.src = cardImageBase64;

          // For reversed, we'll add a visual indicator instead of rotating
          // (rotation in jsPDF is complex, so we add a border indicator)
          pdf.addImage(cardImageBase64, 'JPEG', imgX, imgY, cardImgWidth, cardImgHeight);

          // Add reversed indicator border
          pdf.setDrawColor(violetColor[0], violetColor[1], violetColor[2]);
          pdf.setLineWidth(0.8);
          pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'S');

          // Add small "↻" indicator
          pdf.setFontSize(10);
          pdf.setTextColor(violetColor[0], violetColor[1], violetColor[2]);
          pdf.text('R', imgX + cardImgWidth - 4, imgY + 5);
        } else {
          pdf.addImage(cardImageBase64, 'JPEG', imgX, imgY, cardImgWidth, cardImgHeight);

          // Add gold border
          pdf.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
          pdf.setLineWidth(0.5);
          pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'S');
        }
      } catch (e) {
        // Fallback: draw placeholder
        pdf.setFillColor(50, 45, 65);
        pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'F');
        pdf.setFontSize(6);
        pdf.setTextColor(...textMuted);
        pdf.text('?', imgX + cardImgWidth / 2, imgY + cardImgHeight / 2, { align: 'center' });
      }
    } else {
      // No image available - draw placeholder
      pdf.setFillColor(50, 45, 65);
      pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'F');
      pdf.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
      pdf.setLineWidth(0.3);
      pdf.rect(imgX, imgY, cardImgWidth, cardImgHeight, 'S');
    }

    // Text content offset (right of image)
    const textX = imgX + cardImgWidth + 6;
    const textWidth = contentWidth - cardImgWidth - 18;

    // Position label
    pdf.setFontSize(10);
    const positionColor = isReversed ? violetColor : goldColor;
    pdf.setTextColor(positionColor[0], positionColor[1], positionColor[2]);
    pdf.setFont('helvetica', 'bold');
    pdf.text(getPositionLabel(drawnCard.position), textX, yPos + 8);

    // Card name
    pdf.setFontSize(11);
    pdf.setTextColor(positionColor[0], positionColor[1], positionColor[2]);
    let cardName = cardTranslation.name;
    if (isReversed) {
      cardName += ` (${t('legung.result.reversed')})`;
    }
    pdf.text(cardName, textX, yPos + 15);

    // Keywords
    pdf.setFontSize(7);
    pdf.setTextColor(...textMuted);
    pdf.setFont('helvetica', 'normal');
    const keywords = cardTranslation.keywords.slice(0, 3).join(' • ');
    pdf.text(keywords, textX, yPos + 21);

    // Interpretation (shortened)
    pdf.setFontSize(8);
    pdf.setTextColor(...textLight);
    const interpretation = isReversed ? cardTranslation.reversed : cardTranslation.upright;
    const interpretationLines = pdf.splitTextToSize(interpretation, textWidth);
    pdf.text(interpretationLines.slice(0, 2), textX, yPos + 28);

    // Advice
    pdf.setFontSize(7);
    pdf.setTextColor(positionColor[0], positionColor[1], positionColor[2]);
    pdf.text(`${t('legung.result.impulse')}:`, textX, yPos + 40);
    pdf.setTextColor(...textMuted);
    const adviceLines = pdf.splitTextToSize(cardTranslation.advice, textWidth);
    pdf.text(adviceLines.slice(0, 1), textX, yPos + 45);

    yPos += cardBoxHeight + 5;
  }

  // Suit Distribution Chart (if available and has variety)
  if (suitDistribution) {
    const totalCards = suitDistribution.major + suitDistribution.wands + suitDistribution.cups + suitDistribution.swords + suitDistribution.pentacles;
    if (totalCards > 0) {
      checkPageBreak(45);
      if (yPos === margin) {
        addBackground();
      }

      yPos += 5;
      pdf.setFillColor(45, 40, 60);
      const chartBoxHeight = 40;
      pdf.roundedRect(margin, yPos, contentWidth, chartBoxHeight, 3, 3, 'F');

      pdf.setFontSize(11);
      pdf.setTextColor(...goldColor);
      pdf.setFont('helvetica', 'bold');
      drawEmojiText(pdf, '🔮', cleanText(t('legung.result.suitDistribution.title')), margin + 8, yPos + 12, 4);

      // Element bars
      const barStartX = margin + 8;
      const barY = yPos + 20;
      const barHeight = 12;
      const maxBarWidth = contentWidth - 16;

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
        pdf.roundedRect(currentX, barY, Math.max(width - 1, 8), barHeight, 2, 2, 'F');

        // Count label
        pdf.setFontSize(8);
        pdf.setTextColor(255, 255, 255);
        if (width > 15) {
          pdf.text(String(elem.count), currentX + width / 2 - 2, barY + 8);
        }
        currentX += width;
      }

      yPos += chartBoxHeight + 5;
    }
  }

  // Summary section
  checkPageBreak(50);
  if (yPos === margin) {
    addBackground();
  }

  yPos += 5;
  pdf.setFillColor(50, 40, 70);
  pdf.roundedRect(margin, yPos, contentWidth, 40, 3, 3, 'F');

  pdf.setFontSize(12);
  pdf.setTextColor(...goldColor);
  pdf.setFont('helvetica', 'bold');
  pdf.text(t('legung.result.summary'), margin + 5, yPos + 10);

  pdf.setFontSize(9);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'normal');

  const summaryText = `${t('legung.result.summaryConclusion')} ${quoteText(language, topic)}.`;
  const summaryLines = pdf.splitTextToSize(summaryText, contentWidth - 10);
  pdf.text(summaryLines.slice(0, 3), margin + 5, yPos + 20);

  yPos += 45;

  // Premium Sections (only for 5-card layouts)
  const dynamicContent = options.premiumContent;
  if (isPremiumLayout(layoutType) && dynamicContent) {

    // Time Perspective Section
    checkPageBreak(75);
    if (yPos === margin) {
      addBackground();
    }

    yPos += 5;

    // Section header with gradient-like effect
    pdf.setFillColor(60, 50, 80);
    pdf.roundedRect(margin, yPos, contentWidth, 70, 3, 3, 'F');

    // Gold accent line
    pdf.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
    pdf.rect(margin, yPos, 3, 70, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(...goldColor);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '📅', cleanText(t('legung.result.timePerspective.title')), margin + 8, yPos + 10, 4);

    pdf.setFontSize(7);
    pdf.setTextColor(...textMuted);
    pdf.setFont('helvetica', 'normal');
    const perspectiveIntro = pdf.splitTextToSize(t('legung.result.timePerspective.intro'), contentWidth - 15);
    pdf.text(perspectiveIntro.slice(0, 1), margin + 8, yPos + 17);

    // Three columns for months with dynamic content
    const colWidth = (contentWidth - 20) / 3;
    const months = [
      { title: t('legung.result.timePerspective.month1'), text: dynamicContent.timePerspective.month1 },
      { title: t('legung.result.timePerspective.month2'), text: dynamicContent.timePerspective.month2 },
      { title: t('legung.result.timePerspective.month3'), text: dynamicContent.timePerspective.month3 },
    ];

    months.forEach((month, idx) => {
      const colX = margin + 8 + idx * colWidth;

      pdf.setFontSize(8);
      pdf.setTextColor(...goldColor);
      pdf.setFont('helvetica', 'bold');
      pdf.text(month.title, colX, yPos + 26);

      pdf.setFontSize(6);
      pdf.setTextColor(...textLight);
      pdf.setFont('helvetica', 'normal');
      const monthLines = pdf.splitTextToSize(month.text, colWidth - 5);
      pdf.text(monthLines.slice(0, 6), colX, yPos + 33);
    });

    yPos += 75;

    // Action Recommendations Section
    checkPageBreak(75);
    if (yPos === margin) {
      addBackground();
    }

    yPos += 5;

    // Section with emerald accent
    const emeraldColor = [16, 185, 129] as [number, number, number];
    pdf.setFillColor(45, 55, 60);
    pdf.roundedRect(margin, yPos, contentWidth, 70, 3, 3, 'F');

    // Emerald accent line
    pdf.setFillColor(emeraldColor[0], emeraldColor[1], emeraldColor[2]);
    pdf.rect(margin, yPos, 3, 70, 'F');

    pdf.setFontSize(11);
    pdf.setTextColor(emeraldColor[0], emeraldColor[1], emeraldColor[2]);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '💡', cleanText(t('legung.result.actionRecommendations.title')), margin + 8, yPos + 10, 4);

    pdf.setFontSize(7);
    pdf.setTextColor(...textMuted);
    pdf.setFont('helvetica', 'normal');
    const actionIntro = pdf.splitTextToSize(t('legung.result.actionRecommendations.intro'), contentWidth - 15);
    pdf.text(actionIntro.slice(0, 1), margin + 8, yPos + 17);

    // Three columns for actions with dynamic content
    const actions = [
      { title: dynamicContent.actionRecommendations.action1.title, text: dynamicContent.actionRecommendations.action1.text },
      { title: dynamicContent.actionRecommendations.action2.title, text: dynamicContent.actionRecommendations.action2.text },
      { title: dynamicContent.actionRecommendations.action3.title, text: dynamicContent.actionRecommendations.action3.text },
    ];

    actions.forEach((action, idx) => {
      const colX = margin + 8 + idx * colWidth;

      pdf.setFontSize(8);
      pdf.setTextColor(emeraldColor[0], emeraldColor[1], emeraldColor[2]);
      pdf.setFont('helvetica', 'bold');
      pdf.text(action.title, colX, yPos + 26);

      pdf.setFontSize(6);
      pdf.setTextColor(...textLight);
      pdf.setFont('helvetica', 'normal');
      const actionLines = pdf.splitTextToSize(action.text, colWidth - 5);
      pdf.text(actionLines.slice(0, 6), colX, yPos + 33);
    });

    yPos += 75;
  }

  // Personal Closing Impulse
  // Calculate height needed: base 45 + energy section 25 + suit section 25 + zodiac section if applicable
  const hasZodiacImpulse = zodiacSignKey !== null && zodiacSignKey !== undefined;
  const hasEnergyImpulse = cardEnergyImpulseText !== undefined && cardEnergyImpulseText !== '';
  const hasSuitImpulse = suitEnergyType !== undefined && suitEnergyType !== 'balanced' && suitEnergyImpulseText;
  let closingImpulseHeight = 45;
  if (hasEnergyImpulse) closingImpulseHeight += 25;
  if (hasSuitImpulse) closingImpulseHeight += 25;
  if (hasZodiacImpulse) closingImpulseHeight += 25;

  checkPageBreak(closingImpulseHeight);
  if (yPos === margin) {
    addBackground();
  }

  const closingGoldColor = [201, 162, 39] as [number, number, number]; // #C9A227

  // Centered closing impulse box
  pdf.setFillColor(35, 30, 25);
  pdf.roundedRect(margin + 20, yPos, contentWidth - 40, closingImpulseHeight - 5, 3, 3, 'F');

  // Gold accent lines
  pdf.setFillColor(closingGoldColor[0], closingGoldColor[1], closingGoldColor[2]);
  pdf.rect(margin + 20, yPos, contentWidth - 40, 1, 'F');
  pdf.rect(margin + 20, yPos + closingImpulseHeight - 6, contentWidth - 40, 1, 'F');

  // Title
  pdf.setFontSize(10);
  pdf.setTextColor(closingGoldColor[0], closingGoldColor[1], closingGoldColor[2]);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '✦', cleanText(t('legung.result.closingImpulse.title')), pageWidth / 2, yPos + 10, 3.5, 1.5, { align: 'center' });

  // Main impulse text - use dynamic themed text if provided
  pdf.setFontSize(9);
  pdf.setTextColor(...textLight);
  pdf.setFont('helvetica', 'italic');
  const impulseText = quoteText(language, closingImpulseText || t('legung.result.closingImpulse.general'));
  const impulseLines = pdf.splitTextToSize(impulseText, contentWidth - 60);
  pdf.text(impulseLines.slice(0, 2), pageWidth / 2, yPos + 20, { align: 'center' });

  // Energy-based impulse if available
  let currentY = yPos + 30;
  const positiveColor = [52, 211, 153] as [number, number, number]; // Emerald
  const challengingColor = [167, 139, 250] as [number, number, number]; // Violet

  if (hasEnergyImpulse) {
    const energyColor = cardEnergyType === 'positive' ? positiveColor : challengingColor;

    // Energy impulse title
    pdf.setFontSize(8);
    pdf.setTextColor(energyColor[0], energyColor[1], energyColor[2]);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '⚡', cleanText(t('legung.result.closingImpulse.energyTitle')), pageWidth / 2, currentY, 3, 1.5, { align: 'center' });

    // Energy impulse text
    pdf.setFontSize(7);
    pdf.setTextColor(energyColor[0], energyColor[1], energyColor[2]);
    pdf.setFont('helvetica', 'normal');
    const energyLines = pdf.splitTextToSize(cardEnergyImpulseText!, contentWidth - 60);
    pdf.text(energyLines.slice(0, 2), pageWidth / 2, currentY + 8, { align: 'center' });

    currentY += 22;
  }

  // Suit energy impulse if available
  if (hasSuitImpulse) {
    const suitColors: Record<SuitEnergyType, [number, number, number]> = {
      cups: [14, 165, 233], // Sky
      wands: [249, 115, 22], // Orange
      swords: [148, 163, 184], // Slate
      pentacles: [16, 185, 129], // Emerald
      balanced: goldColor,
    };
    const suitColor = suitColors[suitEnergyType!] || goldColor;

    // Suit impulse title
    pdf.setFontSize(8);
    pdf.setTextColor(suitColor[0], suitColor[1], suitColor[2]);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '🌀', cleanText(t('legung.result.closingImpulse.suitTitle')), pageWidth / 2, currentY, 3, 1.5, { align: 'center' });

    // Suit impulse text
    pdf.setFontSize(7);
    pdf.setTextColor(suitColor[0], suitColor[1], suitColor[2]);
    pdf.setFont('helvetica', 'normal');
    const suitLines = pdf.splitTextToSize(suitEnergyImpulseText!, contentWidth - 60);
    pdf.text(suitLines.slice(0, 2), pageWidth / 2, currentY + 8, { align: 'center' });

    currentY += 22;
  }

  // Zodiac-specific impulse if available
  if (hasZodiacImpulse) {
    // Zodiac impulse title
    pdf.setFontSize(8);
    pdf.setTextColor(closingGoldColor[0], closingGoldColor[1], closingGoldColor[2]);
    pdf.setFont('helvetica', 'bold');
    drawEmojiText(pdf, '☀️', cleanText(t('legung.result.closingImpulse.zodiacTitle')), pageWidth / 2, currentY, 3, 1.5, { align: 'center' });

    // Zodiac impulse text
    pdf.setFontSize(7);
    pdf.setTextColor(...textLight);
    pdf.setFont('helvetica', 'normal');
    // zodiacSignKey always arrives prefixed ("zodiac.aries" — Legung builds it that way).
    // Without stripping the prefix this looked up ...closingImpulse.zodiac.zodiac.aries,
    // which exists in no language table, so t() returned the raw key and every paid PDF
    // printed it in the gold "Sternzeichen-Impuls" box.
    const zodiacImpulseText = t(`legung.result.closingImpulse.zodiac.${zodiacSignKey.replace('zodiac.', '')}`);
    const zodiacImpulseLines = pdf.splitTextToSize(zodiacImpulseText, contentWidth - 60);
    pdf.text(zodiacImpulseLines.slice(0, 2), pageWidth / 2, currentY + 8, { align: 'center' });

    currentY += 22;
  }

  // Reminder
  pdf.setFontSize(7);
  pdf.setTextColor(...textMuted);
  pdf.setFont('helvetica', 'normal');
  pdf.text(t('legung.result.closingImpulse.reminder'), pageWidth / 2, yPos + closingImpulseHeight - 10, { align: 'center' });

  yPos += closingImpulseHeight + 5;

  // Premium East-West Harmony Deep Dive Page (only for premium layouts with birthDate)
  if (isPremiumLayout(layoutType) && birthDate) {
    const birthDateObj = new Date(birthDate);
    if (!isNaN(birthDateObj.getTime())) {
      const chineseZodiac = getChineseZodiacByYear(birthDateObj.getFullYear());
      const westernZodiacSign = ZODIAC_SIGNS.find(s => s.key === getZodiacSignFromDate(birthDateObj));

      if (chineseZodiac && westernZodiacSign) {
        const harmonyType = getEastWestHarmony(westernZodiacSign.element, chineseZodiac.element);

        // New page for East-West Harmony Deep Dive
        pdf.addPage();
        addBackground();
        yPos = margin;

        // Page Header with decorative border
        pdf.setFillColor(35, 30, 50);
        pdf.roundedRect(margin - 5, margin - 5, contentWidth + 10, pageHeight - 2 * margin + 10, 5, 5, 'F');

        // Inner border
        pdf.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
        pdf.setLineWidth(0.5);
        pdf.roundedRect(margin, margin, contentWidth, pageHeight - 2 * margin, 3, 3, 'S');

        // Title
        yPos += 15;
        pdf.setFontSize(18);
        pdf.setTextColor(...goldColor);
        pdf.setFont('helvetica', 'bold');
        drawEmojiText(pdf, '🌐', cleanText(t('pdf.eastWest.pageTitle')), pageWidth / 2, yPos, 5, 2, { align: 'center' });

        yPos += 10;
        pdf.setFontSize(10);
        pdf.setTextColor(...textMuted);
        pdf.setFont('helvetica', 'normal');
        pdf.text(t('pdf.eastWest.pageSubtitle'), pageWidth / 2, yPos, { align: 'center' });

        yPos += 20;

        // Visual Harmony Display
        const harmonyColors: Record<EastWestHarmony, [number, number, number]> = {
          identical: [212, 175, 55],
          productive: [34, 197, 94],
          neutral: [148, 163, 184],
          conflicting: [244, 63, 94],
        };
        const harmonyColor = harmonyColors[harmonyType];
        const harmonySymbol = harmonyType === 'identical' ? '=' : harmonyType === 'productive' ? '<->' : harmonyType === 'conflicting' ? 'X' : 'O';

        // Central harmony display box
        pdf.setFillColor(45, 40, 60);
        pdf.roundedRect(margin + 20, yPos, contentWidth - 40, 55, 4, 4, 'F');

        // Western Sign (left)
        const leftCenterX = margin + 50;
        pdf.setFontSize(28);
        pdf.setTextColor(...textLight);
        drawEmoji(pdf, westernZodiacSign.symbol, leftCenterX - 5, yPos + 25, 10);
        pdf.setFontSize(9);
        pdf.setTextColor(...goldColor);
        pdf.text(t(`zodiac.${westernZodiacSign.key}`), leftCenterX, yPos + 35, { align: 'center' });
        pdf.setFontSize(7);
        pdf.setTextColor(...textMuted);
        pdf.text(t(`chineseZodiacSection.elements.${WESTERN_TO_CHINESE_ELEMENT[westernZodiacSign.element]}`), leftCenterX, yPos + 42, { align: 'center' });
        pdf.text(t('pdf.eastWest.western'), leftCenterX, yPos + 50, { align: 'center' });

        // Harmony symbol (center)
        pdf.setFontSize(24);
        pdf.setTextColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
        pdf.text(harmonySymbol, pageWidth / 2, yPos + 25, { align: 'center' });
        pdf.setFontSize(8);
        pdf.text(t(`chineseZodiacSection.eastWest.types.${harmonyType}`), pageWidth / 2, yPos + 38, { align: 'center' });

        // Chinese Sign (right)
        const rightCenterX = pageWidth - margin - 50;
        pdf.setFontSize(28);
        pdf.setTextColor(...textLight);
        drawEmoji(pdf, chineseZodiac.emoji, rightCenterX - 5, yPos + 25, 10);
        pdf.setFontSize(9);
        pdf.setTextColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
        pdf.text(t(`chineseZodiac.${chineseZodiac.key}`), rightCenterX, yPos + 35, { align: 'center' });
        pdf.setFontSize(7);
        pdf.setTextColor(...textMuted);
        pdf.text(t(`chineseZodiacSection.elements.${chineseZodiac.element}`), rightCenterX, yPos + 42, { align: 'center' });
        pdf.text(t('pdf.eastWest.chinese'), rightCenterX, yPos + 50, { align: 'center' });

        yPos += 65;

        // Harmony Explanation Box
        pdf.setFillColor(50, 45, 65);
        pdf.roundedRect(margin + 10, yPos, contentWidth - 20, 45, 3, 3, 'F');

        // Accent line
        pdf.setFillColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
        pdf.rect(margin + 10, yPos, 4, 45, 'F');

        pdf.setFontSize(10);
        pdf.setTextColor(harmonyColor[0], harmonyColor[1], harmonyColor[2]);
        pdf.setFont('helvetica', 'bold');
        pdf.text(t(`pdf.eastWest.harmony.${harmonyType}.title`), margin + 20, yPos + 10);

        pdf.setFontSize(8);
        pdf.setTextColor(...textLight);
        pdf.setFont('helvetica', 'normal');
        const harmonyExplanation = t(`chineseZodiacSection.eastWest.messages.${harmonyType}`);
        const explanationLines = pdf.splitTextToSize(harmonyExplanation, contentWidth - 40);
        pdf.text(explanationLines.slice(0, 4), margin + 20, yPos + 20);

        yPos += 55;

        // Element Cycle Explanation
        pdf.setFillColor(40, 35, 55);
        pdf.roundedRect(margin + 10, yPos, contentWidth - 20, 70, 3, 3, 'F');

        pdf.setFontSize(10);
        pdf.setTextColor(...goldColor);
        pdf.setFont('helvetica', 'bold');
        drawEmojiText(pdf, '🔄', cleanText(t('pdf.eastWest.cycleName')), margin + 20, yPos + 12, 3.5);

        pdf.setFontSize(7);
        pdf.setTextColor(...textMuted);
        pdf.setFont('helvetica', 'normal');
        const cycleIntro = t('pdf.eastWest.cycleIntro');
        const cycleLines = pdf.splitTextToSize(cycleIntro, contentWidth - 40);
        pdf.text(cycleLines.slice(0, 2), margin + 20, yPos + 22);

        // Draw element cycle diagram
        const cycleY = yPos + 38;
        const cycleElements: { element: ChineseElement; emoji: string; color: [number, number, number] }[] = [
          { element: 'wood', emoji: '🌳', color: [34, 197, 94] },
          { element: 'fire', emoji: '🔥', color: [239, 68, 68] },
          { element: 'earth', emoji: '⛰️', color: [245, 158, 11] },
          { element: 'metal', emoji: '🪙', color: [148, 163, 184] },
          { element: 'water', emoji: '💧', color: [59, 130, 246] },
        ];

        const cycleStartX = margin + 30;
        const cycleSpacing = (contentWidth - 60) / 5;

        cycleElements.forEach((elem, idx) => {
          const x = cycleStartX + idx * cycleSpacing + cycleSpacing / 2;

          // Highlight if it's the user's element
          const isUserWestern = WESTERN_TO_CHINESE_ELEMENT[westernZodiacSign.element] === elem.element;
          const isUserChinese = chineseZodiac.element === elem.element;

          if (isUserWestern || isUserChinese) {
            pdf.setFillColor(elem.color[0], elem.color[1], elem.color[2]);
            pdf.circle(x, cycleY + 8, 12, 'F');
          }

          pdf.setFontSize(14);
          pdf.setTextColor(...textLight);
          drawEmoji(pdf, elem.emoji, x - 3, cycleY + 5, 6);

          pdf.setFontSize(6);
          pdf.setTextColor(elem.color[0], elem.color[1], elem.color[2]);
          pdf.text(t(`chineseZodiacSection.elements.${elem.element}`), x, cycleY + 18, { align: 'center' });

          // Arrow to next
          if (idx < cycleElements.length - 1) {
            pdf.setFontSize(10);
            pdf.setTextColor(...textMuted);
            drawEmoji(pdf, '→', x + cycleSpacing / 2 - 2, cycleY + 5, 4);
          }
        });

        // Cycle arrow back
        pdf.setFontSize(6);
        pdf.setTextColor(...textMuted);
        drawEmojiText(pdf, '↩', cleanText(t('pdf.eastWest.cycleLoop')), pageWidth / 2, cycleY + 28, 3, 1, { align: 'center' });

        yPos += 80;

        // Personal Insight Section
        pdf.setFillColor(50, 45, 65);
        pdf.roundedRect(margin + 10, yPos, contentWidth - 20, 50, 3, 3, 'F');

        pdf.setFontSize(10);
        pdf.setTextColor(...goldColor);
        pdf.setFont('helvetica', 'bold');
        drawEmojiText(pdf, '✨', cleanText(t('pdf.eastWest.insightTitle')), margin + 20, yPos + 12, 3.5);

        pdf.setFontSize(8);
        pdf.setTextColor(...textLight);
        pdf.setFont('helvetica', 'normal');
        const insightText = t(`pdf.eastWest.insight.${harmonyType}`);
        const insightLines = pdf.splitTextToSize(insightText, contentWidth - 40);
        pdf.text(insightLines.slice(0, 4), margin + 20, yPos + 24);

        yPos += 55;

        // Footer note
        pdf.setFontSize(7);
        pdf.setTextColor(...textMuted);
        pdf.setFont('helvetica', 'italic');
        const footerNote = t('pdf.eastWest.footerNote');
        const footerLines = pdf.splitTextToSize(footerNote, contentWidth - 20);
        pdf.text(footerLines, pageWidth / 2, yPos + 5, { align: 'center' });
      }
    }
  }

  // Disclaimer
  checkPageBreak(25);
  if (yPos === margin) {
    addBackground();
  }

  pdf.setFillColor(45, 40, 35);
  pdf.roundedRect(margin, yPos, contentWidth, 20, 2, 2, 'F');

  pdf.setFontSize(7);
  pdf.setTextColor(180, 140, 100);
  pdf.setFont('helvetica', 'bold');
  drawEmojiText(pdf, '⚠️', `${cleanText(t('legung.result.disclaimerTitle'))}:`, margin + 5, yPos + 7, 3);

  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...textMuted);
  const disclaimerLines = pdf.splitTextToSize(t('legung.result.disclaimerText'), contentWidth - 10);
  pdf.text(disclaimerLines.slice(0, 2), margin + 5, yPos + 13);

  yPos += 25;

  // Footer
  checkPageBreak(15);
  if (yPos === margin) {
    addBackground();
  }

  pdf.setFontSize(8);
  pdf.setTextColor(...textMuted);
  pdf.text(t('pdf.footer'), pageWidth / 2, pageHeight - 10, { align: 'center' });

  // Save the PDF
  const fileName = pdfFileName(language, 'tarotReading', new Date().toISOString().split('T')[0]);
  pdf.save(fileName);
}
