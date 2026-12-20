import type { ReadingResult } from '@/api/readingTypes';
import { shareMessage } from '@/features/share/share';
import { boardLayout, boardWidth, hasLockedSections, newYearDraw, planSections, rauhnaechteInSeason, readingShareLine } from '@/features/reading/logic';
import { siteUrl } from '@/i18n/links';
import { canAdvance, flowReducer, initialFlow, isComplete, progress, questionValid, resultBody, ritualParams, signsFrom, stepsOf, type FlowState } from '@/lib/readingFlow';

const content = require('../../assets/content/de.json') as {
  spreads: { id: string; cardCount: number; diagram: { width: number; height: number; card: number; slots: { x: number; y: number; rotation: 0 | 90; optional: boolean; labelDx: number; labelDy: number }[] }; positions: { id: string }[] }[];
  newYearSpread: { diagram: { width: number; height: number; card: number; slots: { x: number; y: number; rotation: 0 | 90; optional: boolean; labelDx: number; labelDy: number }[] } };
};

const run = (state: FlowState, ...actions: Parameters<typeof flowReducer>[1][]) => actions.reduce(flowReducer, state);

describe('reading flow state machine', () => {
  it('walks topic → subtopic → question → signs → perspective → spread, and back', () => {
    let s = initialFlow();
    expect(s.step).toBe('topic');
    expect(canAdvance(s)).toBe(false);
    s = run(s, { type: 'next' });
    expect(s.step).toBe('topic'); // nothing chosen yet
    s = run(s, { type: 'topic', id: 'love', suggested: 'loveCross', suggestedAllowed: false }, { type: 'next' });
    expect(s.step).toBe('subtopic');
    s = run(s, { type: 'next' });
    expect(s.step).toBe('subtopic');
    s = run(s, { type: 'subtopic', id: 'existing' }, { type: 'next' });
    expect(s.step).toBe('question');
    s = run(s, { type: 'question', text: 'too short' }, { type: 'next' });
    expect(s.step).toBe('question');
    s = run(s, { type: 'question', text: 'Wie geht es mit uns weiter?' }, { type: 'next' }, { type: 'next' }, { type: 'perspective', id: 'nextWeeks' }, { type: 'next' });
    expect(s.step).toBe('spread');
    expect(progress(s)).toEqual({ current: 6, total: 6 });
    expect(isComplete(s)).toBe(false);
    s = run(s, { type: 'spread', id: 'basic' });
    expect(isComplete(s)).toBe(true);
    expect(run(s, { type: 'back' }).step).toBe('perspective');
    expect(run(initialFlow(), { type: 'back' }).step).toBe('topic');
  });

  it('preselects the topic\'s suggested spread only when the member may use it', () => {
    expect(run(initialFlow(), { type: 'topic', id: 'love', suggested: 'loveCross', suggestedAllowed: true }).spread).toBe('loveCross');
    expect(run(initialFlow(), { type: 'topic', id: 'love', suggested: 'loveCross', suggestedAllowed: false }).spread).toBeNull();
    // A new topic clears the subtopic.
    const s = run(initialFlow(), { type: 'topic', id: 'love', suggested: null, suggestedAllowed: false }, { type: 'subtopic', id: 'existing' }, { type: 'topic', id: 'career', suggested: null, suggestedAllowed: false });
    expect(s.subtopic).toBeNull();
  });

  it('skips the spread step when the spread came with the link and keeps it fixed', () => {
    const s = initialFlow({ spread: 'celticCross' });
    expect(stepsOf(s)).toEqual(['topic', 'subtopic', 'question', 'signs', 'perspective']);
    const t = run(s, { type: 'topic', id: 'love', suggested: 'loveCross', suggestedAllowed: true }, { type: 'spread', id: 'basic' });
    expect(t.spread).toBe('celticCross');
    expect(progress(t)).toEqual({ current: 1, total: 5 });
  });

  it('checks the question length with the website rules (10–500, trimmed)', () => {
    expect(questionValid('   123456789   ')).toBe(false);
    expect(questionValid('1234567890')).toBe(true);
    expect(questionValid('x'.repeat(501))).toBe(false);
    expect(questionValid('short', { minQuestionLength: 3, maxQuestionLength: 10 })).toBe(true);
  });

  it('builds the ritual params and the result body in position order', () => {
    const s = run(
      initialFlow({ sun: 'leo', moon: 'pisces', birthDate: '1990-06-15' }),
      { type: 'topic', id: 'love', suggested: null, suggestedAllowed: false },
      { type: 'subtopic', id: 'existing' },
      { type: 'question', text: '  Wie geht es mit uns weiter?  ' },
      { type: 'spread', id: 'basic' },
    );
    const params = ritualParams(s)!;
    expect(params).toEqual({ spread: 'basic', topic: 'love', subtopic: 'existing', question: 'Wie geht es mit uns weiter?', perspective: 'current', sun: 'leo', moon: 'pisces', birthDate: '1990-06-15' });
    const body = resultBody({ key: 'k'.repeat(20), seed: 42, lang: 'de', params, cards: [{ id: 1, reversed: false }, { id: 2, reversed: true }, { id: 3, reversed: false }], positions: ['past', 'present', 'future'] });
    expect(body.cards).toEqual([
      { id: 1, reversed: false, position: 'past' },
      { id: 2, reversed: true, position: 'present' },
      { id: 3, reversed: false, position: 'future' },
    ]);
    expect(body).toMatchObject({ layout: 'basic', subtopic: 'existing', sun: 'leo', moon: 'pisces', birthDate: '1990-06-15', perspective: 'current', seed: 42 });
    // Unknown signs and dates are dropped, not sent.
    const bad = resultBody({ key: 'k'.repeat(20), seed: 1, lang: 'de', params: { ...params, sun: 'sun', birthDate: '15.6.1990', subtopic: '' }, cards: [], positions: [] });
    expect(bad).toMatchObject({ sun: null, birthDate: null, subtopic: null });
  });

  it('takes the profile signs, else calculates them from the birth date like the website', () => {
    expect(signsFrom({ sun: 'aries', moon: 'pisces' }, '1990-06-15')).toEqual({ sun: 'aries', moon: 'pisces' });
    const calc = signsFrom({}, '1990-06-15');
    expect(calc.sun).toBe('gemini');
    expect(calc.moon).not.toBeNull();
    expect(signsFrom({}, null)).toEqual({ sun: null, moon: null });
  });
});

const base = {
  layout: 'loveCross',
  locked: [] as ReadingResult['locked'],
  zodiacContext: null,
  astroSynergy: null,
  chineseZodiac: null,
  summary: null,
  decisionMirror: null,
  suitDistribution: null,
  timePerspective: null,
  actionSteps: null,
  moonImpulse: null,
  closingImpulse: null,
} satisfies Parameters<typeof planSections>[0];

const keys = (plan: ReturnType<typeof planSections>) => plan.map((p) => `${p.key}:${p.mode}`);

describe('result section gating', () => {
  it('shows every section the server sent, in the website order', () => {
    const open = {
      ...base,
      zodiacContext: {} as never,
      astroSynergy: {} as never,
      chineseZodiac: {} as never,
      summary: {} as never,
      suitDistribution: {} as never,
      timePerspective: {} as never,
      actionSteps: {} as never,
      moonImpulse: {} as never,
      closingImpulse: {} as never,
    };
    expect(keys(planSections(open))).toEqual([
      'question:show',
      'zodiacContext:show',
      'astroSynergy:show',
      'chineseZodiac:show',
      'cards:show',
      'personal:show',
      'summary:show',
      'suitDistribution:show',
      'timePerspective:show',
      'actionSteps:show',
      'moonImpulse:show',
      'closingImpulse:show',
      'disclaimer:show',
    ]);
    expect(hasLockedSections(open)).toBe(false);
  });

  it('locks the paid sections of an anonymous premium reading; astro analysis stays hidden (website)', () => {
    const anon = { ...base, locked: ['astroSynergy', 'chineseZodiac', 'elementHarmony', 'summary', 'suitDistribution', 'timePerspective', 'actionSteps', 'moonImpulse', 'closingImpulse'] as ReadingResult['locked'] };
    expect(keys(planSections(anon))).toEqual([
      'question:show',
      'cards:show',
      'personal:show',
      'summary:locked',
      'suitDistribution:locked',
      'premiumTeaser:locked',
      'moonImpulse:locked',
      'closingImpulse:locked',
      'disclaimer:show',
    ]);
    expect(hasLockedSections(anon)).toBe(true);
    expect(hasLockedSections({ locked: ['astroSynergy', 'elementHarmony'] })).toBe(false);
  });

  it('uses the Decision Mirror instead of the summary for that layout, and leaves out what a layout does not have', () => {
    const mirror = { ...base, layout: 'decisionMirror', locked: ['decisionMirror'] as ReadingResult['locked'] };
    expect(keys(planSections(mirror))).toContain('decisionMirror:locked');
    expect(keys(planSections(mirror))).not.toContain('summary:locked');
    // A free layout without 3-month perspective: no teaser at all.
    const free = { ...base, layout: 'basic', summary: {} as never };
    expect(keys(planSections(free)).some((k) => k.startsWith('premiumTeaser') || k.startsWith('timePerspective'))).toBe(false);
  });
});

describe('spread board geometry', () => {
  it('scales the diagram to the width and keeps cards 2:3, centred on their slot', () => {
    const celtic = content.spreads.find((s) => s.id === 'celticCross')!;
    const layout = boardLayout(celtic.diagram, 300);
    expect(layout.width).toBe(300);
    expect(layout.height).toBeCloseTo(252);
    expect(layout.cardWidth).toBeCloseTo(48);
    expect(layout.cardHeight).toBeCloseTo(72);
    const [first, crossing] = layout.slots;
    expect(first.left + first.width / 2).toBeCloseTo(168);
    expect(first.top + first.height / 2).toBeCloseTo(126);
    // The crossing card lies across the first one, with its badge to the right.
    expect(crossing.rotation).toBe(90);
    expect(crossing.left).toBeCloseTo(first.left);
    expect(crossing.badgeX).toBeGreaterThan(first.badgeX);
    expect(first.badgeY).toBeLessThan(first.top + first.height / 2);
  });

  it('keeps every card of every spread inside its board', () => {
    for (const diagram of [...content.spreads.map((s) => s.diagram), content.newYearSpread.diagram]) {
      const layout = boardLayout(diagram, 400);
      for (const slot of layout.slots) {
        const w = slot.rotation === 90 ? slot.height : slot.width;
        const h = slot.rotation === 90 ? slot.width : slot.height;
        const cx = slot.left + slot.width / 2;
        const cy = slot.top + slot.height / 2;
        expect(cx - w / 2).toBeGreaterThanOrEqual(-0.5);
        expect(cx + w / 2).toBeLessThanOrEqual(layout.width + 0.5);
        expect(cy - h / 2).toBeGreaterThanOrEqual(-0.5);
        expect(cy + h / 2).toBeLessThanOrEqual(layout.height + 0.5);
      }
    }
  });

  it('chooses a board width for phones and tablets', () => {
    expect(boardWidth(390, false)).toBe(350);
    expect(boardWidth(1024, true)).toBe(640);
    expect(boardWidth(1024, false)).toBe(520);
  });
});

describe('sharing a reading', () => {
  it('shares the spread, the question and the card names with the website link', () => {
    const url = siteUrl('de', 'reading');
    expect(url).toMatch(/^https?:\/\/.+\/de\/legung\/$/);
    const message = shareMessage(readingShareLine('de', { spread: 'Liebeskreuz', question: ' Wie geht es weiter? ', cards: ['Der Narr', 'Die Sonne'] }), url);
    expect(message).toBe(`Liebeskreuz\n„Wie geht es weiter?“\nDer Narr · Die Sonne\n${url}`);
    expect(readingShareLine('en', { spread: 'Love Cross', question: 'What next?', cards: [] })).toBe('Love Cross\n“What next?”');
    expect(readingShareLine('fr', { spread: 'Croix', question: 'Et après ?', cards: [] })).toBe('Croix\n«\u00a0Et après ?\u00a0»');
    expect(shareMessage('', url)).toBe(url);
    expect(siteUrl('tr', 'reading')).toMatch(/\/tr\/yorum\/$/);
  });
});

describe('New Year spread and the season', () => {
  it('draws 13 distinct cards (12 months + motto)', () => {
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const cards = newYearDraw(random);
    expect(cards).toHaveLength(13);
    expect(new Set(cards).size).toBe(13);
    expect(cards.every((id) => id >= 0 && id < 78)).toBe(true);
  });

  it('shows the Rauhnächte only in German, 18 December to 6 January', () => {
    expect(rauhnaechteInSeason('de', new Date(2026, 11, 18))).toBe(true);
    expect(rauhnaechteInSeason('de', new Date(2027, 0, 6))).toBe(true);
    expect(rauhnaechteInSeason('de', new Date(2027, 0, 7))).toBe(false);
    expect(rauhnaechteInSeason('de', new Date(2026, 11, 17))).toBe(false);
    expect(rauhnaechteInSeason('en', new Date(2026, 11, 24))).toBe(false);
  });
});
