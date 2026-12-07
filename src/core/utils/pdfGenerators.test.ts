import { describe, it, expect } from 'vitest';

/**
 * The PDF generators are loaded with a dynamic import at the moment the user clicks "download",
 * so jsPDF (130 KB gz) and html2canvas (46 KB gz) stay out of every page's initial payload.
 *
 * The cost of that is a failure mode with no compile-time signal: a wrong module path or a
 * renamed export inside `await (await import("...")).generateX(...)` still type-checks and still
 * builds — it only blows up when someone actually clicks download, in production. These asserts
 * resolve every one of those imports up front.
 */
const GENERATORS: Array<[string, string, () => Promise<Record<string, unknown>>]> = [
  ['pdfGenerator', 'generateTarotPdf', () => import('@core/utils/pdfGenerator')],
  ['annualReadingPdfGenerator', 'generateAnnualReadingPdf', () => import('@core/utils/annualReadingPdfGenerator')],
  ['astroChartPdfGenerator', 'generateAstroChartPdf', () => import('@core/utils/astroChartPdfGenerator')],
  ['compatibilityPdfGenerator', 'generateCompatibilityPdf', () => import('@core/utils/compatibilityPdfGenerator')],
  ['dailyFusionPdfGenerator', 'generateDailyFusionPdf', () => import('@core/utils/dailyFusionPdfGenerator')],
  ['dailyHoroscopePdfGenerator', 'generateDailyHoroscopePdf', () => import('@core/utils/dailyHoroscopePdfGenerator')],
  ['lifeAreaHoroscopePdfGenerator', 'generateLifeAreaHoroscopePdf', () => import('@core/utils/lifeAreaHoroscopePdfGenerator')],
  ['monthlyMessagePdfGenerator', 'generateMonthlyMessagePdf', () => import('@core/utils/monthlyMessagePdfGenerator')],
  ['monthlyOutlookPdfGenerator', 'generateMonthlyOutlookPdf', () => import('@core/utils/monthlyOutlookPdfGenerator')],
  ['morningImpulsePdfGenerator', 'generateMorningImpulsePdf', () => import('@core/utils/morningImpulsePdfGenerator')],
  ['personalSummaryPdfGenerator', 'generatePersonalSummaryPdf', () => import('@core/utils/personalSummaryPdfGenerator')],
  ['variantReportPdfGenerator', 'generateVariantReportPdf', () => import('@core/utils/variantReportPdfGenerator')],
  ['weeklyEnergyPdfGenerator', 'generateWeeklyEnergyPdf', () => import('@core/utils/weeklyEnergyPdfGenerator')],
  ['weeklyHoroscopePdfGenerator', 'generateWeeklyHoroscopePdf', () => import('@core/utils/weeklyHoroscopePdfGenerator')],
  ['weeklyImpulsePdfGenerator', 'generateWeeklyImpulsePdf', () => import('@core/utils/weeklyImpulsePdfGenerator')],
];

describe('lazily imported PDF generators', () => {
  it.each(GENERATORS)('%s exports %s', async (_module, exportName, load) => {
    const mod = await load();
    expect(typeof mod[exportName]).toBe('function');
  });
});
