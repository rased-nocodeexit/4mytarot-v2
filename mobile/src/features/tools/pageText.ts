/** Texts of the tool pages that depend on the year shown (pure; tested in m5.test.ts). */
import type { ToolsBundle } from '@/api/astroTypes';
import { fillTemplate, yearCardFacts } from '@/lib/tarotNumbers';

/** The year-card FAQ for `year` (its answers name the worked example and the year's cards). */
export function yearCardFaq(tools: ToolsBundle, year: number, lang: string): { question: string; answer: string }[] {
  const facts = yearCardFacts(year, tools.names, lang);
  return (tools.yearCard.faq?.items ?? []).map((f) => ({ question: fillTemplate(f.question, facts), answer: fillTemplate(f.answer, facts) }));
}
