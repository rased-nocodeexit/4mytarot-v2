import type { ReactNode } from 'react';
import { View } from 'react-native';

import type { ReadingResult, ResultCardDto } from '@/api/readingTypes';
import { Locked } from '@/features/premium/Locked';
import { useContent } from '@/state/content';
import { useT } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Icon, type IconName } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { ScoreBar } from '@/ui/Score';
import { Skeleton } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

import { planSections, type SectionKey } from './logic';

const SUIT_COLOR: Record<string, 'fire' | 'water' | 'air' | 'earth' | 'spirit'> = { wands: 'fire', cups: 'water', swords: 'air', pentacles: 'earth', major: 'spirit' };

/**
 * Every section of the website's result view, in its order (src/features/reading/ReadingResult.tsx):
 * question, zodiac context, astro synergy, Chinese zodiac, the cards, the personal
 * interpretation (`personal`), summary or Decision Mirror, suit distribution, 3-month
 * perspective, action steps, moon impulse, closing impulse and the disclaimer. Paid sections
 * the server left out are shown as elegant locks with the website's teaser texts.
 */
export function ResultView({ result, personal, personalByPosition }: { result: ReadingResult; personal: ReactNode; personalByPosition?: (position: string) => ReactNode }) {
  const plan = planSections(result);
  return (
    <View style={{ gap: space.lg }}>
      {plan.map((section, i) => (
        <Appear key={section.key} index={i}>
          <Section k={section.key} mode={section.mode} result={result} personal={personal} personalByPosition={personalByPosition} />
        </Appear>
      ))}
    </View>
  );
}

function Section({
  k,
  mode,
  result,
  personal,
  personalByPosition,
}: {
  k: SectionKey;
  mode: 'show' | 'locked';
  result: ReadingResult;
  personal: ReactNode;
  personalByPosition?: (position: string) => ReactNode;
}) {
  const styles = useStyles();
  const t = useT();
  const { colors } = useTheme();
  if (mode === 'locked') {
    if (k === 'premiumTeaser') return <Locked title={result.teaser.title} text={result.teaser.description} features={result.teaser.features} cta={result.teaser.cta} />;
    return <LockedPreview title={lockedTitle(k, t)} text={result.teaser.lockedReason} />;
  }
  switch (k) {
    case 'question':
      return (
        <Panel tone="sunken" style={styles.question}>
          <AppText style={styles.quoteMark} importantForAccessibility="no">
            “
          </AppText>
          <AppText variant="eyebrow">{result.question.title}</AppText>
          <AppText variant="heading">{result.question.quoted}</AppText>
        </Panel>
      );
    case 'zodiacContext': {
      const z = result.zodiacContext!;
      return (
        <Panel>
          <Head icon="sunny-outline" title={z.title} subtitle={z.subtitle} />
          <Tile label={z.topic.label} text={z.topic.text} />
          <Tile label={z.decision.label} text={z.decision.text} />
        </Panel>
      );
    }
    case 'astroSynergy': {
      const a = result.astroSynergy!;
      return (
        <Panel tone="feature">
          <Head icon="planet-outline" title={a.title} subtitle={a.subtitle} />
          <View style={styles.pair}>
            <SignPill label={a.sun.label} name={a.sun.name} />
            <Icon name="add" size={16} color={colors.inkMuted} />
            <SignPill label={a.moon.label} name={a.moon.name} />
          </View>
          <View style={styles.tile}>
            <AppText variant="eyebrow">{a.dynamic.label}</AppText>
            <AppText variant="subheading">{a.dynamic.name}</AppText>
            <AppText variant="small">{a.dynamic.text}</AppText>
          </View>
          {a.elements.map((e) => (
            <Tile key={e.key} label={e.name} text={e.text} />
          ))}
          <Tile label={a.tarotInfluence.label} text={a.tarotInfluence.text} accent />
        </Panel>
      );
    }
    case 'chineseZodiac': {
      const c = result.chineseZodiac!;
      return (
        <Panel>
          <Head icon="earth-outline" title={c.title} subtitle={c.subtitle} />
          <View style={styles.chinese}>
            <AppText style={styles.emoji} importantForAccessibility="no">
              {c.sign.emoji}
            </AppText>
            <View style={styles.flex}>
              <AppText variant="caption">{c.sign.label}</AppText>
              <AppText variant="subheading">{c.sign.name}</AppText>
              <View style={styles.badges}>
                <Badge label={`${c.element.label}: ${c.element.name}`} tone="neutral" />
                <Badge label={c.yinYang.name} tone="neutral" />
              </View>
            </View>
          </View>
          <Tile label={c.impulse.label} text={c.impulse.text} accent />
          {c.eastWest ? (
            <View style={styles.tile}>
              <AppText variant="eyebrow">{c.eastWest.title}</AppText>
              <AppText variant="bodyStrong">
                {c.eastWest.western.symbol} {c.eastWest.western.name} {c.eastWest.symbol} {c.eastWest.chinese.emoji} {c.eastWest.chinese.name} · {c.eastWest.typeName}
              </AppText>
              <AppText variant="small">{c.eastWest.text}</AppText>
            </View>
          ) : null}
          {c.elementSynergy ? (
            <View style={styles.tile}>
              <AppText variant="eyebrow">{c.elementSynergy.title}</AppText>
              <AppText variant="bodyStrong">
                {c.elementSynergy.user.name} {c.elementSynergy.symbol} {c.elementSynergy.dominant.name}
              </AppText>
              <AppText variant="small">{c.elementSynergy.text}</AppText>
            </View>
          ) : null}
        </Panel>
      );
    }
    case 'cards':
      return (
        <View style={styles.cards}>
          {result.cards.map((card) => (
            <CardSection key={card.position} card={card} personal={personalByPosition?.(card.position)} />
          ))}
        </View>
      );
    case 'personal':
      return <>{personal}</>;
    case 'summary': {
      const s = result.summary!;
      return (
        <Panel tone="feature">
          <Head icon="document-text-outline" title={s.title} />
          <AppText>{s.text}</AppText>
          <AppText italic muted>
            {s.conclusion}
          </AppText>
        </Panel>
      );
    }
    case 'decisionMirror': {
      const d = result.decisionMirror!;
      return (
        <Panel tone="feature">
          <Head icon="git-compare-outline" title={d.title} />
          <AppText>{d.intro}</AppText>
          <AppText>{d.conclusion}</AppText>
          <Tile label={d.reflectionTitle} text={d.reflectionQuestion} accent />
        </Panel>
      );
    }
    case 'suitDistribution': {
      const s = result.suitDistribution!;
      return (
        <Panel>
          <Head icon="pie-chart-outline" title={s.title} />
          {s.items.map((item) => (
            <ScoreBar key={item.suit} label={`${item.icon} ${item.name} · ${item.count}`} value={item.percent} color={colors.chart[SUIT_COLOR[item.suit] ?? 'spirit']} />
          ))}
          <AppText variant="caption">{s.hint}</AppText>
        </Panel>
      );
    }
    case 'timePerspective': {
      const tp = result.timePerspective!;
      return (
        <Panel>
          <Head icon="calendar-outline" title={tp.title} subtitle={tp.intro} />
          <View style={styles.timeline}>
            {tp.months.map((m, i) => (
              <View key={i} style={styles.month}>
                <View style={styles.monthDot}>
                  <AppText variant="smallStrong" style={styles.monthNumber}>
                    {i + 1}
                  </AppText>
                </View>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{m.label}</AppText>
                  <AppText variant="small">{m.text}</AppText>
                </View>
              </View>
            ))}
          </View>
        </Panel>
      );
    }
    case 'actionSteps': {
      const a = result.actionSteps!;
      return (
        <Panel>
          <Head icon="footsteps-outline" title={a.title} subtitle={a.intro} />
          {a.decisionStyle ? (
            <View style={styles.tile}>
              <AppText variant="eyebrow">{a.decisionStyle.label}</AppText>
              <AppText variant="bodyStrong">{a.decisionStyle.zodiacName}</AppText>
              <AppText variant="small">{a.decisionStyle.decisionStyle}</AppText>
              <AppText variant="small" muted>
                {a.decisionStyle.applicationTip}
              </AppText>
            </View>
          ) : null}
          {a.items.map((item, i) => (
            <View key={i} style={styles.step}>
              <AppText variant="smallStrong" accent>
                {String(i + 1).padStart(2, '0')}
              </AppText>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{item.title}</AppText>
                <AppText variant="small">{item.text}</AppText>
              </View>
            </View>
          ))}
        </Panel>
      );
    }
    case 'moonImpulse': {
      const m = result.moonImpulse!;
      return (
        <Panel tone="accent">
          <Head icon="moon-outline" title={m.title} />
          <AppText>{m.text}</AppText>
        </Panel>
      );
    }
    case 'closingImpulse': {
      const c = result.closingImpulse!;
      return (
        <Panel tone="feature" style={styles.closing}>
          <AppText variant="eyebrow" center>
            {c.title}
          </AppText>
          <AppText variant="heading" italic center>
            {c.impulse}
          </AppText>
          <Tile label={c.energy.title} text={c.energy.text} />
          {c.suitEnergy ? <Tile label={`${c.suitEnergy.emoji} ${c.suitEnergy.title}`} text={c.suitEnergy.text} /> : null}
          {c.zodiac ? <Tile label={c.zodiac.title} text={c.zodiac.text} /> : null}
          <AppText variant="small" muted center>
            {c.reminder}
          </AppText>
        </Panel>
      );
    }
    case 'disclaimer':
      return (
        <View style={styles.disclaimer}>
          <AppText variant="smallStrong">{result.disclaimer.title}</AppText>
          <AppText variant="caption">{result.disclaimer.text}</AppText>
        </View>
      );
    default:
      return null;
  }
}

function lockedTitle(k: SectionKey, t: ReturnType<typeof useT>): string {
  const map: Partial<Record<SectionKey, string>> = {
    summary: t('readingFlow.locked.summary'),
    decisionMirror: t('readingFlow.locked.decisionMirror'),
    suitDistribution: t('readingFlow.locked.suitDistribution'),
    moonImpulse: t('readingFlow.locked.moonImpulse'),
    closingImpulse: t('readingFlow.locked.closingImpulse'),
    astroSynergy: t('readingFlow.locked.astro'),
    chineseZodiac: t('readingFlow.locked.astro'),
  };
  return map[k] ?? t('ui.premium.title');
}

/** A locked section: blurred-looking skeleton lines under the lock. */
function LockedPreview({ title, text }: { title: string; text: string }) {
  const styles = useStyles();
  return (
    <View style={styles.lockedWrap}>
      <View style={styles.lockedLines} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Skeleton width="70%" height={12} />
        <Skeleton height={10} />
        <Skeleton width="85%" height={10} />
      </View>
      <Locked title={title} text={text} compact />
    </View>
  );
}

function CardSection({ card, personal }: { card: ResultCardDto; personal?: ReactNode }) {
  const styles = useStyles();
  const t = useT();
  const { card: contentCard } = useContent();
  const { tablet } = useLayout();
  const key = contentCard(card.cardId)?.key ?? null;
  return (
    <Panel>
      <View style={[styles.cardHead, tablet && styles.cardHeadWide]}>
        <CardImage cardKey={key} reversed={card.reversed} width={tablet ? 120 : 88} label={`${card.name}${card.reversed ? `, ${t('common.reversed')}` : ''}`} />
        <View style={styles.flex}>
          <AppText variant="eyebrow">
            {String(card.index).padStart(2, '0')} · {card.label}
          </AppText>
          <AppText variant="caption">{card.description}</AppText>
          <AppText variant="heading">{card.name}</AppText>
          <View style={styles.badges}>
            {card.reversed ? <Badge label={t('common.reversed')} tone="neutral" icon="sync-outline" /> : null}
            <Badge label={`${card.suitName} · ${card.element}`} tone="neutral" />
            {card.harmony ? <Badge label={`${card.harmony.label} ${card.harmony.percentage} %`} tone="success" /> : null}
          </View>
        </View>
      </View>
      <View style={styles.keywords}>
        {card.keywords.map((k) => (
          <View key={k} style={styles.keyword}>
            <AppText variant="caption" accent>
              {k}
            </AppText>
          </View>
        ))}
      </View>
      {personal}
      <AppText>{card.meaning}</AppText>
      <Tile label={card.topic.label} text={card.topic.text} />
      {card.frame ? <AppText variant="small" italic style={styles.frame}>{card.frame}</AppText> : null}
      <View style={styles.impulse}>
        <Icon name="bulb-outline" size={18} />
        <AppText variant="small" style={styles.flex}>
          <AppText variant="smallStrong" accent>
            {card.impulse.label}:
          </AppText>{' '}
          {card.impulse.text}
        </AppText>
      </View>
      {card.harmony ? <AppText variant="caption">{card.harmony.description}</AppText> : null}
    </Panel>
  );
}

function Head({ icon, title, subtitle }: { icon: IconName; title: string; subtitle?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.head}>
      <View style={styles.headIcon}>
        <Icon name={icon} size={18} />
      </View>
      <View style={styles.flex}>
        <AppText variant="subheading">{title}</AppText>
        {subtitle ? (
          <AppText variant="small" muted>
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

function Tile({ label, text, accent }: { label: string; text: string; accent?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.tile, accent && styles.tileAccent]}>
      <AppText variant="eyebrow">{label}</AppText>
      <AppText variant="small">{text}</AppText>
    </View>
  );
}

function SignPill({ label, name }: { label: string; name: string }) {
  const styles = useStyles();
  return (
    <View style={styles.pill}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="bodyStrong">{name}</AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1 },
  question: { paddingTop: space.xl },
  quoteMark: { position: 'absolute', right: space.lg, top: -space.md, fontSize: 96, lineHeight: 110, color: c.accentSoft, fontFamily: 'InstrumentSerif_400Regular' },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  headIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  tile: { gap: space.xs, padding: space.md, borderRadius: radius.control, backgroundColor: c.surfaceSunken },
  tileAccent: { backgroundColor: c.accentSoft },
  pair: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  pill: { flex: 1, padding: space.md, borderRadius: radius.control, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, gap: 2 },
  chinese: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  emoji: { fontSize: 44, lineHeight: 52 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs + 2, marginTop: space.xs },
  cards: { gap: space.lg },
  cardHead: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  cardHeadWide: { gap: space.xl },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs + 2 },
  keyword: { paddingHorizontal: space.sm + 2, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: c.accentSoft },
  frame: { padding: space.md, borderRadius: radius.control, backgroundColor: c.successSoft, color: c.success },
  impulse: { flexDirection: 'row', gap: space.sm, padding: space.md, borderRadius: radius.control, backgroundColor: c.accentSoft },
  timeline: { gap: space.md },
  month: { flexDirection: 'row', gap: space.md },
  monthDot: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  monthNumber: { color: c.accent },
  step: { flexDirection: 'row', gap: space.md, paddingVertical: space.xs },
  closing: { gap: space.md, paddingVertical: space.xl },
  disclaimer: { gap: space.xs, paddingHorizontal: space.xs },
  lockedWrap: { gap: space.sm },
  lockedLines: { gap: space.sm, paddingHorizontal: space.lg, opacity: 0.6 },
}));
