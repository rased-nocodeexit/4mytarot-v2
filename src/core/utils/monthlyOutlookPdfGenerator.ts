import jsPDF from 'jspdf';
import { embedPdfFont } from './pdfFont';
import { pdfFileName } from './pdfUtils';
import type { MonthlyOutlook, DailyEnergy } from '@core/types/personalContent';

interface MonthlyOutlookPdfOptions {
  outlook: MonthlyOutlook;
  translations: {
    title: string;
    overview: string;
    keyDates: string;
    opportunities: string;
    challenges: string;
    advice: string;
    energyCalendar: string;
    lowEnergy: string;
    highEnergy: string;
    generatedOn: string;
    sunSign: string;
    moonSign: string;
  };
  zodiacTranslations: Record<string, string>;
  locale: string;
}

const COLORS = {
  primary: [79, 70, 229] as [number, number, number], // Indigo
  gold: [212, 175, 55] as [number, number, number],
  violet: [124, 58, 237] as [number, number, number],
  emerald: [16, 185, 129] as [number, number, number],
  amber: [245, 158, 11] as [number, number, number],
  text: [31, 41, 55] as [number, number, number],
  textLight: [107, 114, 128] as [number, number, number],
  background: [249, 250, 251] as [number, number, number],
};

const ENERGY_COLORS: [number, number, number][] = [
  [124, 58, 237],   // violet-600 (low)
  [139, 92, 246],   // violet-500
  [167, 139, 250],  // purple-400
  [251, 191, 36],   // amber-400
  [245, 158, 11],   // amber-500
  [212, 175, 55],   // gold (high)
];

function getEnergyColor(score: number): [number, number, number] {
  if (score <= 30) return ENERGY_COLORS[0];
  if (score <= 45) return ENERGY_COLORS[1];
  if (score <= 55) return ENERGY_COLORS[2];
  if (score <= 65) return ENERGY_COLORS[3];
  if (score <= 80) return ENERGY_COLORS[4];
  return ENERGY_COLORS[5];
}

function getMonthDisplay(monthStart: string, locale: string): string {
  const date = new Date(monthStart);
  const options: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };
  return date.toLocaleDateString(locale, options);
}

function buildCalendarData(dailyEnergies: DailyEnergy[], monthStart: string) {
  const startDate = new Date(monthStart);
  const year = startDate.getFullYear();
  const month = startDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const energyMap = new Map<number, DailyEnergy>();
  dailyEnergies.forEach(energy => {
    const energyDate = new Date(energy.date);
    if (energyDate.getMonth() === month && energyDate.getFullYear() === year) {
      energyMap.set(energyDate.getDate(), energy);
    }
  });

  const weeks: (DailyEnergy | null)[][] = [];
  let currentWeek: (DailyEnergy | null)[] = [];

  for (let i = 0; i < startOffset; i++) {
    currentWeek.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const energy = energyMap.get(day) || {
      date: new Date(year, month, day).toISOString().split('T')[0],
      score: 50,
    };

    currentWeek.push(energy);

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

export async function generateMonthlyOutlookPdf(options: MonthlyOutlookPdfOptions): Promise<void> {
  const { outlook, translations, zodiacTranslations, locale } = options;

  const doc = new jsPDF({
    compress: true, // the embedded Unicode font is ~3x smaller deflated
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  await embedPdfFont(doc);

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let yPos = margin;

  // Header background
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, pageWidth, 45, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(translations.title, margin, yPos + 10);

  // Month subtitle
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  const monthDisplay = getMonthDisplay(outlook.month_start, locale);
  doc.text(monthDisplay, margin, yPos + 20);

  // Zodiac signs badge
  if (outlook.sun_sign || outlook.moon_sign) {
    doc.setFontSize(10);
    let badgeText = '';
    if (outlook.sun_sign) {
      badgeText += zodiacTranslations[outlook.sun_sign] || outlook.sun_sign;
    }
    if (outlook.moon_sign) {
      if (badgeText) badgeText += '  |  ';
      badgeText += zodiacTranslations[outlook.moon_sign] || outlook.moon_sign;
    }
    doc.text(badgeText, margin, yPos + 30);
  }

  yPos = 55;

  // Overview section
  doc.setTextColor(...COLORS.text);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(translations.overview, margin, yPos);
  yPos += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.textLight);
  const overviewLines = doc.splitTextToSize(outlook.overview, contentWidth);
  doc.text(overviewLines, margin, yPos);
  yPos += overviewLines.length * 5 + 8;

  // Key Dates section
  if (outlook.key_dates && outlook.key_dates.length > 0) {
    doc.setFillColor(...COLORS.primary);
    doc.setDrawColor(...COLORS.primary);
    doc.roundedRect(margin, yPos - 2, contentWidth, 8 + outlook.key_dates.length * 6, 2, 2, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(translations.keyDates, margin + 4, yPos + 4);
    yPos += 10;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    outlook.key_dates.forEach((keyDate) => {
      const dateText = `${keyDate.date}: ${keyDate.description}`;
      const lines = doc.splitTextToSize(dateText, contentWidth - 8);
      doc.text(lines, margin + 4, yPos);
      yPos += lines.length * 4;
    });
    yPos += 6;
  }

  // Opportunities and Challenges side by side
  const halfWidth = (contentWidth - 5) / 2;
  const boxStartY = yPos;

  // Opportunities
  if (outlook.opportunities) {
    doc.setFillColor(236, 253, 245); // emerald-50
    doc.roundedRect(margin, boxStartY, halfWidth, 35, 2, 2, 'F');

    doc.setTextColor(...COLORS.emerald);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(translations.opportunities, margin + 3, boxStartY + 6);

    doc.setTextColor(...COLORS.text);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const oppLines = doc.splitTextToSize(outlook.opportunities, halfWidth - 6);
    doc.text(oppLines.slice(0, 5), margin + 3, boxStartY + 12);
  }

  // Challenges
  if (outlook.challenges) {
    doc.setFillColor(245, 243, 255); // violet-50
    doc.roundedRect(margin + halfWidth + 5, boxStartY, halfWidth, 35, 2, 2, 'F');

    doc.setTextColor(...COLORS.violet);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(translations.challenges, margin + halfWidth + 8, boxStartY + 6);

    doc.setTextColor(...COLORS.text);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const chalLines = doc.splitTextToSize(outlook.challenges, halfWidth - 6);
    doc.text(chalLines.slice(0, 5), margin + halfWidth + 8, boxStartY + 12);
  }

  yPos = boxStartY + 40;

  // Advice section
  if (outlook.advice) {
    doc.setFillColor(255, 251, 235); // amber-50
    doc.roundedRect(margin, yPos, contentWidth, 25, 2, 2, 'F');

    doc.setTextColor(...COLORS.gold);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(translations.advice, margin + 3, yPos + 6);

    doc.setTextColor(...COLORS.text);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    const adviceLines = doc.splitTextToSize(outlook.advice, contentWidth - 6);
    doc.text(adviceLines.slice(0, 3), margin + 3, yPos + 12);

    yPos += 30;
  }

  // Energy Calendar Heatmap
  if (outlook.daily_energies && outlook.daily_energies.length > 0) {
    yPos += 5;

    doc.setTextColor(...COLORS.text);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(translations.energyCalendar, margin, yPos);
    yPos += 8;

    const weeks = buildCalendarData(outlook.daily_energies, outlook.month_start);
    const cellSize = 10;
    const cellGap = 2;
    const calendarWidth = 7 * (cellSize + cellGap);
    const calendarStartX = margin + (contentWidth - calendarWidth) / 2;

    // Weekday headers
    const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.textLight);
    weekdays.forEach((day, i) => {
      const x = calendarStartX + i * (cellSize + cellGap) + cellSize / 2;
      doc.text(day, x, yPos, { align: 'center' });
    });
    yPos += 5;

    // Calendar grid
    weeks.forEach((week) => {
      week.forEach((energy, dayIndex) => {
        const x = calendarStartX + dayIndex * (cellSize + cellGap);

        if (energy) {
          const color = getEnergyColor(energy.score);
          doc.setFillColor(...color);
          doc.roundedRect(x, yPos, cellSize, cellSize, 1, 1, 'F');

          const dayNumber = new Date(energy.date).getDate();
          doc.setTextColor(255, 255, 255);
          doc.setFontSize(7);
          doc.text(String(dayNumber), x + cellSize / 2, yPos + cellSize / 2 + 1, { align: 'center' });
        }
      });
      yPos += cellSize + cellGap;
    });

    // Legend
    yPos += 5;
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.textLight);

    const legendWidth = 80;
    const legendStartX = margin + (contentWidth - legendWidth) / 2;

    doc.text(translations.lowEnergy, legendStartX - 2, yPos + 3, { align: 'right' });

    ENERGY_COLORS.forEach((color, i) => {
      doc.setFillColor(...color);
      doc.roundedRect(legendStartX + i * 10, yPos, 8, 8, 1, 1, 'F');
    });

    doc.text(translations.highEnergy, legendStartX + 62, yPos + 3);
  }

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.textLight);
  const footerText = `${translations.generatedOn} ${new Date().toLocaleDateString(locale)}`;
  doc.text(footerText, pageWidth / 2, pageHeight - 10, { align: 'center' });

  // Save PDF
  const fileName = pdfFileName(locale.slice(0, 2), 'monthlyOutlook', outlook.month_start);
  doc.save(fileName);
}
